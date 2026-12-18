const crypto = require('crypto');

// AES-256-GCM so a database dump does not expose a user's GitHub token.
const getKey = () =>
    crypto
        .createHash('sha256')
        .update(process.env.TOKEN_ENCRYPTION_KEY || process.env.JWT_SECRET || 'rkgn-development-key')
        .digest();

const encrypt = (plainText) => {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
    const encrypted = Buffer.concat([cipher.update(String(plainText), 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();

    return [iv, tag, encrypted].map((part) => part.toString('base64url')).join('.');
};

const decrypt = (payload) => {
    if (!payload) return null;

    const [ivB64, tagB64, dataB64] = String(payload).split('.');
    if (!ivB64 || !tagB64 || !dataB64) return null;

    try {
        const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), Buffer.from(ivB64, 'base64url'));
        decipher.setAuthTag(Buffer.from(tagB64, 'base64url'));
        const decrypted = Buffer.concat([
            decipher.update(Buffer.from(dataB64, 'base64url')),
            decipher.final()
        ]);
        return decrypted.toString('utf8');
    } catch {
        return null;
    }
};

module.exports = { encrypt, decrypt };
