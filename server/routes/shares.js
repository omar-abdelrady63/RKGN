const express = require('express');
const crypto = require('crypto');
const Project = require('../models/Project');
const ProjectShare = require('../models/ProjectShare');
const CodeGenerator = require('../services/CodeGenerator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const logger = require('../utils/logger');
const { shareCreateSchema } = require('../validation/schemas');
const { projectConfig } = require('../utils/projectConfig');

const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);
const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');
const MAX_SHARES_PER_PROJECT = 20;

const isOwner = (project, userId) =>
    Boolean(project.owner) && project.owner.toString() === userId;

const projectShareRoutes = express.Router({ mergeParams: true });
projectShareRoutes.use(auth);

projectShareRoutes.get('/', async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }

        const project = await Project.findById(req.params.id).select('owner');
        if (!project) return res.status(404).json({ message: 'Project not found' });
        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const shares = await ProjectShare.find({
            project: project._id,
            expiresAt: { $gt: new Date() }
        }).sort({ createdAt: -1 });

        res.json({
            shares: shares.map((share) => ({
                id: share.id,
                createdAt: share.createdAt,
                expiresAt: share.expiresAt,
                lastAccessedAt: share.lastAccessedAt
            }))
        });
    } catch (err) {
        logger.error({ err }, 'Failed to list share links');
        res.status(500).json({ message: 'Could not load share links' });
    }
});

projectShareRoutes.post('/', validate(shareCreateSchema), async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }

        const project = await Project.findById(req.params.id).select('owner');
        if (!project) return res.status(404).json({ message: 'Project not found' });
        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const activeCount = await ProjectShare.countDocuments({
            project: project._id,
            expiresAt: { $gt: new Date() }
        });
        if (activeCount >= MAX_SHARES_PER_PROJECT) {
            return res.status(429).json({
                message: 'Too many active share links. Revoke one before creating another.'
            });
        }

        const token = crypto.randomBytes(32).toString('base64url');
        const hours = req.body.expiresInHours || 24;
        const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);

        const share = await ProjectShare.create({
            project: project._id,
            owner: req.user.id,
            tokenHash: hashToken(token),
            expiresAt
        });

        const baseUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');

        res.status(201).json({
            share: {
                id: share.id,
                createdAt: share.createdAt,
                expiresAt: share.expiresAt
            },
            token,
            url: `${baseUrl}/share/${token}`
        });
    } catch (err) {
        logger.error({ err }, 'Failed to create share link');
        res.status(500).json({ message: 'Could not create share link' });
    }
});

const shareRoutes = express.Router();
shareRoutes.use(auth);

shareRoutes.delete('/:shareId', async (req, res) => {
    try {
        if (!isValidId(req.params.shareId)) {
            return res.status(400).json({ message: 'Invalid share ID' });
        }

        const share = await ProjectShare.findById(req.params.shareId);
        if (!share) return res.status(404).json({ message: 'Share link not found' });
        if (share.owner.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await share.deleteOne();
        res.json({ message: 'Share link revoked' });
    } catch (err) {
        logger.error({ err }, 'Failed to revoke share link');
        res.status(500).json({ message: 'Could not revoke share link' });
    }
});

// Public: read-only project + generated files. No session required.
const publicShareRoutes = express.Router();

publicShareRoutes.get('/:token', async (req, res) => {
    try {
        const { token } = req.params;
        if (!/^[A-Za-z0-9_-]{32,128}$/.test(token)) {
            return res.status(404).json({ message: 'Share link not found or expired' });
        }

        const share = await ProjectShare.findOne({
            tokenHash: hashToken(token),
            expiresAt: { $gt: new Date() }
        });
        if (!share) {
            return res.status(404).json({ message: 'Share link not found or expired' });
        }

        const project = await Project.findById(share.project).select('-versions');
        if (!project) {
            return res.status(404).json({ message: 'Share link not found or expired' });
        }

        const files = await new CodeGenerator(project).generate();

        // Fire-and-forget analytics; never blocks the response.
        ProjectShare.updateOne({ _id: share._id }, { lastAccessedAt: new Date() })
            .catch((err) => logger.error({ err }, 'Failed to update share access time'));

        res.json({
            project: {
                id: project.id,
                ...projectConfig(project),
                createdAt: project.createdAt,
                updatedAt: project.updatedAt
            },
            files,
            expiresAt: share.expiresAt
        });
    } catch (err) {
        logger.error({ err }, 'Failed to load shared project');
        res.status(500).json({ message: 'Could not load shared project' });
    }
});

module.exports = { projectShareRoutes, shareRoutes, publicShareRoutes };
