jest.mock('../services/emailService', () => ({
    sendVerificationEmail: jest.fn().mockResolvedValue(true),
    sendPasswordResetEmail: jest.fn().mockResolvedValue(true)
}));

const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../app');
const User = require('../models/User');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../services/emailService');
const { signToken } = require('../utils/tokens');
const { connectTestDB, disconnectTestDB, clearDatabase } = require('./helpers');

beforeAll(connectTestDB);
afterAll(disconnectTestDB);

beforeEach(async () => {
    await clearDatabase();
    jest.clearAllMocks();
});

describe('Authentication API', () => {
    test('registers, stores a hashed code, verifies the email, then logs in', async () => {
        const email = 'New.User@Example.com';

        const register = await request(app)
            .post('/api/auth/register')
            .send({ username: 'newuser', email, password: 'Password123' });

        expect(register.status).toBe(200);
        expect(sendVerificationEmail).toHaveBeenCalledTimes(1);

        const [sentTo, code] = sendVerificationEmail.mock.calls[0];
        expect(sentTo).toBe('new.user@example.com');

        const stored = await User.findOne({ email: 'new.user@example.com' });
        expect(stored).toBeTruthy();
        expect(stored.verificationCode).not.toBe(code);
        expect(stored.verificationCode).toHaveLength(64);

        const beforeVerify = await request(app)
            .post('/api/auth/login')
            .send({ email, password: 'Password123' });
        expect(beforeVerify.status).toBe(400);

        const verify = await request(app)
            .post('/api/auth/verify')
            .send({ email, code });
        expect(verify.status).toBe(200);
        expect(verify.body.token).toBeTruthy();

        const login = await request(app)
            .post('/api/auth/login')
            .send({ email: 'new.user@example.com', password: 'Password123' });
        expect(login.status).toBe(200);
        expect(login.body.token).toBeTruthy();
    });

    test('rejects weak passwords before creating a user', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ username: 'weakuser', email: 'weak@example.com', password: 'short' });

        expect(res.status).toBe(400);
        expect(sendVerificationEmail).not.toHaveBeenCalled();
        expect(await User.countDocuments()).toBe(0);
    });

    test('answers duplicate registrations without revealing the account exists', async () => {
        await User.create({
            username: 'existing',
            email: 'existing@example.com',
            isVerified: true
        });

        const res = await request(app)
            .post('/api/auth/register')
            .send({ username: 'existing2', email: 'existing@example.com', password: 'Password123' });

        expect(res.status).toBe(200);
        expect(res.body.msg).toMatch(/If the address is available/i);
        expect(sendVerificationEmail).not.toHaveBeenCalled();
        expect(await User.countDocuments()).toBe(1);
    });

    test('answers unknown resend requests without revealing the account exists', async () => {
        const res = await request(app)
            .post('/api/auth/resend-verification')
            .send({ email: 'nobody@example.com' });

        expect(res.status).toBe(200);
        expect(res.body.msg).toMatch(/If an unverified account/i);
        expect(sendVerificationEmail).not.toHaveBeenCalled();
    });

    test('forgot-password responds generically for unknown accounts', async () => {
        const res = await request(app)
            .post('/api/auth/forgot-password')
            .send({ email: 'nobody@example.com' });

        expect(res.status).toBe(200);
        expect(res.body.data).toMatch(/If an account/i);
        expect(sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    test('resets the password through an emailed token', async () => {
        await User.create({
            username: 'resetuser',
            email: 'reset@example.com',
            password: await bcrypt.hash('OldPassword1', 10),
            isVerified: true
        });

        const requestReset = await request(app)
            .post('/api/auth/forgot-password')
            .send({ email: 'reset@example.com' });
        expect(requestReset.status).toBe(200);
        expect(sendPasswordResetEmail).toHaveBeenCalledTimes(1);

        const [, resetUrl] = sendPasswordResetEmail.mock.calls[0];
        const token = resetUrl.split('/reset-password/')[1];
        expect(token).toBeTruthy();

        const reset = await request(app)
            .put(`/api/auth/reset-password/${token}`)
            .send({ password: 'NewPassword1' });
        expect(reset.status).toBe(200);

        const login = await request(app)
            .post('/api/auth/login')
            .send({ email: 'reset@example.com', password: 'NewPassword1' });
        expect(login.status).toBe(200);
    });

    test('sets an httpOnly session cookie and clears it on logout', async () => {
        await User.create({
            username: 'cookieuser',
            email: 'cookie@example.com',
            password: await bcrypt.hash('Password123', 10),
            isVerified: true
        });

        const agent = request.agent(app);

        const login = await agent
            .post('/api/auth/login')
            .send({ email: 'cookie@example.com', password: 'Password123' });

        expect(login.status).toBe(200);

        const setCookie = (login.headers['set-cookie'] || []).join(';');
        expect(setCookie).toMatch(/rkgn_session=/);
        expect(setCookie).toMatch(/HttpOnly/i);
        expect(setCookie).toMatch(/SameSite=Lax/i);

        const me = await agent.get('/api/auth/user');
        expect(me.status).toBe(200);
        expect(me.body.email).toBe('cookie@example.com');

        const logout = await agent.post('/api/auth/logout');
        expect(logout.status).toBe(200);

        const afterLogout = await agent.get('/api/auth/user');
        expect(afterLogout.status).toBe(401);
    });

    test('exchanges a short-lived OAuth token for a session token', async () => {
        const user = await User.create({
            username: 'oauthuser',
            email: 'oauth@example.com',
            isVerified: true
        });

        const oauthToken = await signToken(user.id, { expiresIn: '2m', purpose: 'oauth' });

        const exchange = await request(app)
            .post('/api/auth/exchange')
            .send({ token: oauthToken });
        expect(exchange.status).toBe(200);

        const me = await request(app)
            .get('/api/auth/user')
            .set('x-auth-token', exchange.body.token);

        expect(me.status).toBe(200);
        expect(me.body.email).toBe('oauth@example.com');
        expect(me.body.password).toBeUndefined();
        expect(me.body.verificationCode).toBeUndefined();
        expect(me.body.resetPasswordToken).toBeUndefined();
    });

    test('does not reveal registration or verification state without the password', async () => {
        await User.create({
            username: 'unverified',
            email: 'unverified@example.com',
            password: await bcrypt.hash('CorrectPassword1', 10),
            isVerified: false
        });

        const wrongPassword = await request(app)
            .post('/api/auth/login')
            .send({ email: 'unverified@example.com', password: 'WrongPassword1' });
        expect(wrongPassword.status).toBe(400);
        expect(wrongPassword.body.msg).toBe('Invalid Credentials');

        const unknownUser = await request(app)
            .post('/api/auth/login')
            .send({ email: 'ghost@example.com', password: 'WrongPassword1' });
        expect(unknownUser.status).toBe(400);
        expect(unknownUser.body.msg).toBe('Invalid Credentials');
    });

    test('does not crash password login for OAuth-only accounts', async () => {
        await User.create({
            username: 'googleonly',
            email: 'google@example.com',
            googleId: 'google-123',
            isVerified: true
        });

        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: 'google@example.com', password: 'anything123' });

        expect(res.status).toBe(400);
        expect(res.body.msg).toBe('Invalid Credentials');
    });

    test('does not exchange a normal session token', async () => {
        const user = await User.create({
            username: 'sessionuser',
            email: 'session@example.com',
            isVerified: true
        });

        const sessionToken = await signToken(user.id);

        const exchange = await request(app)
            .post('/api/auth/exchange')
            .send({ token: sessionToken });

        expect(exchange.status).toBe(401);
    });
});
