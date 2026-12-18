const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const SESSION_COOKIE = 'rkgn_session';
const DEFAULT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const parseDuration = (value) => {
    const match = /^(\d+)([smhd])$/.exec(String(value || ''));
    if (!match) return DEFAULT_TTL_MS;

    const unitMs = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
    return Number(match[1]) * unitMs[match[2]];
};

const sessionTtlMs = parseDuration(process.env.JWT_EXPIRES_IN);

const cookieOptions = () => ({
    httpOnly: true,
    sameSite: 'lax',
    // Secure by default in production; override for plain-HTTP Docker setups.
    secure: process.env.COOKIE_SECURE !== undefined
        ? process.env.COOKIE_SECURE === 'true'
        : process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: sessionTtlMs
});

const setSessionCookie = (res, token) => res.cookie(SESSION_COOKIE, token, cookieOptions());

const clearSessionCookie = (res) => {
    const { maxAge, ...options } = cookieOptions();
    res.clearCookie(SESSION_COOKIE, options);
};

const signToken = (userId, { expiresIn = process.env.JWT_EXPIRES_IN || '7d', purpose } = {}) =>
    new Promise((resolve, reject) => {
        const payload = { user: { id: userId } };
        if (purpose) payload.purpose = purpose;

        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn }, (err, token) => {
            if (err) reject(err);
            else resolve(token);
        });
    });

const generateVerificationCode = () => crypto.randomInt(100000, 1000000).toString();

// HMAC with the server secret means a database leak alone cannot reveal codes.
const hashVerificationCode = (code) =>
    crypto.createHmac('sha256', process.env.JWT_SECRET).update(String(code)).digest('hex');

const safeCompare = (a, b) => {
    const bufferA = Buffer.from(String(a));
    const bufferB = Buffer.from(String(b));
    return bufferA.length === bufferB.length && crypto.timingSafeEqual(bufferA, bufferB);
};

module.exports = {
    SESSION_COOKIE,
    signToken,
    setSessionCookie,
    clearSessionCookie,
    generateVerificationCode,
    hashVerificationCode,
    safeCompare
};
