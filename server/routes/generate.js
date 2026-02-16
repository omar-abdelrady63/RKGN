const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const CodeGenerator = require('../services/CodeGenerator');
const ZipService = require('../services/ZipService');

router.get('/:id/download', async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        const generator = new CodeGenerator(project);
        const files = await generator.generate();

        const zipService = new ZipService();
        const zipBuffer = await zipService.createZip(files);

        res.set('Content-Type', 'application/zip');
        const filename = (project.projectSlug || 'project').replace(/[^a-z0-9-_]/gi, '_');
        res.set('Content-Type', 'application/zip');
        res.set('Content-Disposition', `attachment; filename="${filename}.zip"`);
        res.send(zipBuffer);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id/preview', async (req, res) => {
    try {
        console.log('[Preview] Request received for project ID:', req.params.id);

        if (!req.params.id || !req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            console.error('[Preview] Invalid project ID format:', req.params.id);
            return res.status(400).json({ message: 'Invalid project ID format' });
        }

        const project = await Project.findById(req.params.id);
        if (!project) {
            console.error('[Preview] Project not found:', req.params.id);
            return res.status(404).json({ message: 'Project not found' });
        }

        console.log('[Preview] Project found:', project.projectName);
        console.log('[Preview] Models count:', project.models?.length || 0);

        const generator = new CodeGenerator(project);
        const files = await generator.generate();

        console.log('[Preview] Successfully generated', files.length, 'files');
        res.json(files);
    } catch (err) {
        console.error('[Preview] Error occurred:');
        console.error('Error message:', err.message);
        console.error('Error stack:', err.stack);
        res.status(500).json({
            message: 'Failed to generate project preview',
            error: err.message,
            details: process.env.NODE_ENV === 'development' ? err.stack : undefined
        });
    }
});

module.exports = router;
