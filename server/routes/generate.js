const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const auth = require('../middleware/auth');
const CodeGenerator = require('../services/CodeGenerator');
const ZipService = require('../services/ZipService');
const logger = require('../utils/logger');

router.use(auth);

const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

const isOwner = (project, userId) =>
    Boolean(project.owner) && project.owner.toString() === userId;

router.get('/:id/download', async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }

        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const generator = new CodeGenerator(project);
        const files = await generator.generate();

        const zipService = new ZipService();
        const zipBuffer = await zipService.createZip(files);

        Project.updateOne({ _id: project._id }, { $inc: { downloads: 1 } })
            .catch((err) => logger.error({ err }, 'Failed to increment downloads'));

        const filename = (project.projectSlug || 'project').replace(/[^a-z0-9-_]/gi, '_');
        res.set('Content-Type', 'application/zip');
        res.set('Content-Disposition', `attachment; filename="${filename}.zip"`);
        res.send(zipBuffer);
    } catch (err) {
        logger.error({ err }, 'Project download failed');
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id/preview', async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }

        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const generator = new CodeGenerator(project);
        const files = await generator.generate();

        res.json(files);
    } catch (err) {
        logger.error({ err }, 'Project preview failed');
        res.status(500).json({
            message: 'Failed to generate project preview',
            details: process.env.NODE_ENV === 'development' ? err.stack : undefined
        });
    }
});

module.exports = router;
