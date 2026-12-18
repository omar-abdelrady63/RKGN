const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String
    },
    googleId: {
        type: String
    },
    githubId: {
        type: String
    },
    // Encrypted personal access token with `repo` scope, used only for exports.
    githubToken: {
        type: String
    },
    githubLogin: {
        type: String
    },
    githubConnectedAt: {
        type: Date
    },
    avatar: {
        type: String
    },
    verificationCode: {
        type: String
    },
    verificationCodeExpires: {
        type: Date
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    aiUsage: {
        date: { type: String, default: '' },
        count: { type: Number, default: 0 }
    }
}, { timestamps: true });

// Never serialize credentials or single-use tokens to API responses.
UserSchema.set('toJSON', {
    transform: (doc, ret) => {
        delete ret.password;
        delete ret.verificationCode;
        delete ret.verificationCodeExpires;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpire;
        delete ret.githubToken;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model('User', UserSchema);
