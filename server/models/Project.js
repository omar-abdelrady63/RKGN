const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
    projectName: { type: String, required: true },
    projectSlug: { type: String, required: true },
    description: String,
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    language: { type: String, default: 'javascript', enum: ['javascript', 'python', 'java', 'typescript', 'php', 'csharp'] },
    framework: { type: String, default: 'express', enum: ['express', 'django', 'spring_boot', 'nest', 'laravel', 'aspnet'] },
    useDRF: { type: Boolean, default: false },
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
    generatedFiles: [{
        path: String,
        content: String
    }],
    downloads: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
