const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const passport = require('passport');
const User = require('../models/User');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const logger = require('../utils/logger');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/emailService');
const { signToken, setSessionCookie, clearSessionCookie, generateVerificationCode, hashVerificationCode, safeCompare } = require('../utils/tokens');
const {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    emailOnlySchema,
    resetPasswordSchema,
    oauthExchangeSchema
} = require('../validation/schemas');

const VERIFICATION_TTL_MS = 10 * 60 * 1000;
const RESET_TTL_MS = 10 * 60 * 1000;

const handleOAuthCallback = async (req, res) => {
    try {
        // Short-lived, purpose-scoped token. It is placed in the URL fragment so
        // it is never sent to servers in request lines or referrer headers.
        const token = await signToken(req.user.id, { expiresIn: '2m', purpose: 'oauth' });
        res.redirect(`${process.env.CLIENT_URL}/auth/success#token=${encodeURIComponent(token)}`);
    } catch (err) {
        logger.error({ err }, 'OAuth token signing failed');
        res.redirect(`${process.env.CLIENT_URL}/login?error=oauth`);
    }
};

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

router.get(
    '/callback/google',
    passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login`, session: false }),
    handleOAuthCallback
);

router.get('/github', passport.authenticate('github', { scope: ['user:email'], session: false }));

router.get(
    '/callback/github',
    passport.authenticate('github', { failureRedirect: `${process.env.CLIENT_URL}/login`, session: false }),
    handleOAuthCallback
);

router.post('/exchange', validate(oauthExchangeSchema), async (req, res) => {
    try {
        const decoded = jwt.verify(req.body.token, process.env.JWT_SECRET);

        if (decoded.purpose !== 'oauth' || !decoded.user || !decoded.user.id) {
            return res.status(401).json({ msg: 'Invalid or expired token' });
        }

        const user = await User.findById(decoded.user.id);
        if (!user) {
            return res.status(401).json({ msg: 'Invalid or expired token' });
        }

        const token = await signToken(user.id);
        setSessionCookie(res, token);
        res.json({ token });
    } catch (err) {
        res.status(401).json({ msg: 'Invalid or expired token' });
    }
});

router.post('/register', validate(registerSchema), async (req, res) => {
    const { username, email, password } = req.body;
    // Same response for new and existing addresses to avoid account enumeration.
    const genericMessage = 'If the address is available, a verification code is on its way.';

    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(200).json({ msg: genericMessage });
        }

        const verificationCode = generateVerificationCode();

        user = new User({
            username,
            email,
            password,
            verificationCode: hashVerificationCode(verificationCode),
            verificationCodeExpires: Date.now() + VERIFICATION_TTL_MS,
            isVerified: false
        });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);

        await user.save();

        try {
            await sendVerificationEmail(email, verificationCode);
        } catch (mailErr) {
            logger.error({ err: mailErr }, 'Verification email failed');
            return res.status(502).json({
                msg: 'Your account was created, but we could not send the verification email. Please use "Resend code" shortly.'
            });
        }

        res.status(200).json({ msg: genericMessage });
    } catch (err) {
        logger.error({ err }, 'Registration failed');
        res.status(500).send('Server Error');
    }
});

router.post('/login', validate(loginSchema), async (req, res) => {
    const { email, password } = req.body;

    try {
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        // Validate the password before revealing verification state, so the
        // endpoint cannot be used to discover which addresses are registered.
        if (!user.password) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        if (!user.googleId && !user.githubId && !user.isVerified) {
            return res.status(400).json({ msg: 'Please verify your email address before logging in' });
        }

        const token = await signToken(user.id);
        setSessionCookie(res, token);
        res.json({ token });
    } catch (err) {
        logger.error({ err }, 'Login failed');
        res.status(500).send('Server Error');
    }
});

router.get('/user', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        logger.error({ err }, 'Failed to load user');
        res.status(500).send('Server Error');
    }
});

router.post('/logout', (req, res) => {
    clearSessionCookie(res);
    res.status(200).json({ msg: 'Logged out' });
});

router.post('/verify', validate(verifyEmailSchema), async (req, res) => {
    const { email, code } = req.body;

    try {
        let user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ msg: 'Invalid or expired verification code' });
        }

        if (user.isVerified) {
            return res.status(400).json({ msg: 'Invalid or expired verification code' });
        }

        const hashedCode = hashVerificationCode(code);
        const codeMatches = Boolean(user.verificationCode) &&
            safeCompare(user.verificationCode, hashedCode);
        const codeExpired = !user.verificationCodeExpires ||
            new Date(user.verificationCodeExpires).getTime() < Date.now();

        if (!codeMatches || codeExpired) {
            return res.status(400).json({ msg: 'Invalid or expired verification code' });
        }

        user.isVerified = true;
        user.verificationCode = undefined;
        user.verificationCodeExpires = undefined;
        await user.save();

        const token = await signToken(user.id);
        setSessionCookie(res, token);
        res.json({ token, msg: 'Email verified successfully' });
    } catch (err) {
        logger.error({ err }, 'Email verification failed');
        res.status(500).send('Server Error');
    }
});

router.post('/resend-verification', validate(emailOnlySchema), async (req, res) => {
    const { email } = req.body;
    // Always answer the same way, whether or not an unverified account exists.
    const genericMessage = 'If an unverified account exists for that address, a new code has been sent.';

    try {
        const user = await User.findOne({ email });

        if (!user || user.isVerified) {
            return res.status(200).json({ msg: genericMessage });
        }

        const verificationCode = generateVerificationCode();
        user.verificationCode = hashVerificationCode(verificationCode);
        user.verificationCodeExpires = Date.now() + VERIFICATION_TTL_MS;
        await user.save();

        try {
            await sendVerificationEmail(email, verificationCode);
        } catch (mailErr) {
            logger.error({ err: mailErr }, 'Verification email failed');
            return res.status(502).json({ msg: 'Could not send the verification email. Please try again later.' });
        }

        res.status(200).json({ msg: genericMessage });
    } catch (err) {
        logger.error({ err }, 'Failed to resend verification code');
        res.status(500).send('Server Error');
    }
});

router.post('/forgot-password', validate(emailOnlySchema), async (req, res) => {
    const { email } = req.body;
    const genericMessage = 'If an account with that email exists, a reset link has been sent.';

    try {
        const user = await User.findOne({ email });

        // Always return the same response to avoid account enumeration.
        if (!user) {
            return res.status(200).json({ success: true, data: genericMessage });
        }

        const resetToken = crypto.randomBytes(20).toString('hex');

        user.resetPasswordToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        user.resetPasswordExpire = Date.now() + RESET_TTL_MS;

        await user.save();

        const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

        try {
            await sendPasswordResetEmail(user.email, resetUrl);
            res.status(200).json({ success: true, data: genericMessage });
        } catch (err) {
            logger.error({ err }, 'Password reset email failed');
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;

            await user.save();

            return res.status(500).json({ msg: 'Email could not be sent' });
        }
    } catch (err) {
        logger.error({ err }, 'Password reset request failed');
        res.status(500).send('Server Error');
    }
});

router.put('/reset-password/:resetToken', validate(resetPasswordSchema), async (req, res) => {
    const resetPasswordToken = crypto
        .createHash('sha256')
        .update(req.params.resetToken)
        .digest('hex');

    try {
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ msg: 'Invalid token' });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(req.body.password, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        res.status(200).json({ success: true, data: 'Password updated' });
    } catch (err) {
        logger.error({ err }, 'Password reset failed');
        res.status(500).send('Server Error');
    }
});

module.exports = router;
