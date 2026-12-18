const mongoose = require('mongoose');

const ProjectShareSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true,
        index: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // Only a hash is stored, so a database leak cannot reveal live links.
    tokenHash: {
        type: String,
        required: true,
        unique: true
    },
    expiresAt: {
        type: Date,
        required: true
    },
    lastAccessedAt: Date
}, { timestamps: true });

// Expired links are cleaned up automatically by MongoDB.
ProjectShareSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
ProjectShareSchema.index({ project: 1, createdAt: -1 });

module.exports = mongoose.model('ProjectShare', ProjectShareSchema);
