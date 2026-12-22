const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
    projectName: { type: String, required: true },
    projectSlug: { type: String, required: true },
    description: String,
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    language: { type: String, default: 'javascript', enum: ['javascript', 'python', 'java', 'typescript', 'php', 'csharp', 'rust'] },
    framework: { type: String, default: 'express', enum: ['express', 'django', 'fastapi', 'spring_boot', 'nest', 'laravel', 'aspnet', 'axum'] },
    useDRF: { type: Boolean, default: false },
    includeAuth: { type: Boolean, default: false },
    database: {
        type: { type: String, enum: ['mongodb', 'postgresql', 'mysql'], default: 'mongodb' },
        config: { type: Object, default: {} }
    },
    models: [{
        name: String,
        crud: { type: Boolean, default: false },
        fields: [{
            name: String,
            type: { type: String },
            required: Boolean,
            unique: Boolean,
            default: mongoose.Schema.Types.Mixed
        }]
    }],
    modules: [{
        name: String,
        config: Object
    }],
    // Blueprint snapshots, capped in the routes. Generated files are not stored;
    // they can always be regenerated from a snapshot.
    versions: [{
        label: { type: String, default: 'Snapshot' },
        note: { type: String, default: '' },
        config: { type: Object, required: true },
        createdAt: { type: Date, default: Date.now }
    }],
    githubRepo: {
        owner: String,
        repo: String,
        fullName: String,
        url: String,
        branch: { type: String, default: 'main' },
        lastCommitSha: String,
        lastPushedAt: Date
    },
    downloads: { type: Number, default: 0 }
}, { timestamps: true });

// Matches the dashboard query: newest projects for one owner.
ProjectSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('Project', ProjectSchema);
