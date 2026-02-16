const mongoose = require('mongoose');

const TemplateSchema = new mongoose.Schema({
    name: { type: String, required: true },
    language: String,
    framework: String,
    database: String,
    category: String,
    filePath: String,
    content: String,
    variables: [String]
}, { timestamps: true });

module.exports = mongoose.model('Template', TemplateSchema);
