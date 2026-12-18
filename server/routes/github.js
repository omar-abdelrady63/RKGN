const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');
const CodeGenerator = require('../services/CodeGenerator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const logger = require('../utils/logger');
const { encrypt } = require('../utils/encryption');
const { githubTokenSchema, githubExportSchema } = require('../validation/schemas');
const { GitHubError, getUser, createRepoAndPush, tokenForUser } = require('../services/GitHubService');

router.use(auth);

router.get('/status', async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('githubLogin githubToken githubConnectedAt');
        res.json({
            connected: Boolean(user?.githubToken),
            login: user?.githubLogin || null,
            connectedAt: user?.githubConnectedAt || null
        });
    } catch (err) {
        logger.error({ err }, 'Failed to load GitHub connection');
        res.status(500).json({ message: 'Could not load GitHub connection' });
    }
});

router.post('/token', validate(githubTokenSchema), async (req, res) => {
    try {
        let githubUser;
        try {
            githubUser = await getUser(req.body.token);
        } catch (err) {
            if (err instanceof GitHubError) {
                return res.status(400).json({ message: err.message });
            }
            throw err;
        }

        await User.findByIdAndUpdate(req.user.id, {
            githubToken: encrypt(req.body.token),
            githubLogin: githubUser.login,
            githubConnectedAt: new Date()
        });

        res.json({ connected: true, login: githubUser.login });
    } catch (err) {
        logger.error({ err }, 'Failed to save GitHub token');
        res.status(500).json({ message: 'Could not save the GitHub token' });
    }
});

router.delete('/token', async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user.id, {
            $unset: { githubToken: 1, githubLogin: 1, githubConnectedAt: 1 }
        });
        res.json({ connected: false });
    } catch (err) {
        logger.error({ err }, 'Failed to disconnect GitHub');
        res.status(500).json({ message: 'Could not disconnect GitHub' });
    }
});

router.post('/export', validate(githubExportSchema), async (req, res) => {
    try {
        const [user, project] = await Promise.all([
            User.findById(req.user.id).select('githubToken'),
            Project.findById(req.body.projectId)
        ]);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        if (!project.owner || project.owner.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const token = tokenForUser(user);
        if (!token) {
            return res.status(400).json({
                message: 'Connect a GitHub personal access token with the "repo" scope first.'
            });
        }

        const files = Array.isArray(req.body.files) && req.body.files.length > 0
            ? req.body.files
            : await new CodeGenerator(project).generate();

        const result = await createRepoAndPush({
            token,
            repoName: req.body.repoName,
            description: req.body.description,
            privateRepo: req.body.private,
            files,
            projectName: project.projectName
        });

        res.status(201).json(result);
    } catch (err) {
        if (err instanceof GitHubError) {
            return res.status(err.status).json({ message: err.message });
        }

        logger.error({ err }, 'GitHub export failed');
        res.status(500).json({ message: 'Could not export the project to GitHub' });
    }
});

module.exports = router;
