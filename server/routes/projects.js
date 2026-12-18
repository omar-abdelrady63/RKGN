const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const ProjectShare = require('../models/ProjectShare');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { projectCreateSchema, projectUpdateSchema, versionCreateSchema } = require('../validation/schemas');
const { buildProjectPayload, projectConfig, slugify, MAX_VERSIONS } = require('../utils/projectConfig');

const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// Never send the full snapshot history with ordinary project responses.
const serializeProject = (project) => {
    const obj = typeof project.toObject === 'function' ? project.toObject() : { ...project };
    delete obj.versions;
    return obj;
};

const pushVersion = (project, { label, note } = {}) => {
    project.versions.push({
        label: label || `Snapshot ${project.versions.length + 1}`,
        note: note || '',
        config: projectConfig(project),
        createdAt: new Date()
    });

    while (project.versions.length > MAX_VERSIONS) {
        project.versions.shift();
    }
};

const isOwner = (project, userId) =>
    Boolean(project.owner) && project.owner.toString() === userId;

const MAX_PAGE_SIZE = 100;
const DEFAULT_PAGE_SIZE = 20;

router.get('/', auth, async (req, res) => {
    try {
        const parsedPage = Number.parseInt(req.query.page, 10);
        const parsedLimit = Number.parseInt(req.query.limit, 10);
        const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
        const limit = Number.isFinite(parsedLimit) && parsedLimit > 0
            ? Math.min(parsedLimit, MAX_PAGE_SIZE)
            : DEFAULT_PAGE_SIZE;

        const filter = { owner: req.user.id };

        const [projects, total] = await Promise.all([
            Project.find(filter)
                .select('-versions')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Project.countDocuments(filter)
        ]);

        res.json({
            projects,
            page,
            limit,
            total,
            pages: Math.ceil(total / limit) || 0
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id/versions', auth, async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }

        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });
        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        res.json({
            current: projectConfig(project),
            versions: [...project.versions].reverse()
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/:id/versions', auth, validate(versionCreateSchema), async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }

        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });
        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        pushVersion(project, {
            label: req.body.label,
            note: req.body.note
        });
        await project.save();

        res.status(201).json({
            current: projectConfig(project),
            versions: [...project.versions].reverse()
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.post('/:id/versions/:versionId/restore', auth, async (req, res) => {
    try {
        if (!isValidId(req.params.id) || !isValidId(req.params.versionId)) {
            return res.status(400).json({ message: 'Invalid project or version ID' });
        }

        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });
        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const version = project.versions.id(req.params.versionId);
        if (!version) return res.status(404).json({ message: 'Version not found' });

        // Keep the pre-restore state so a restore can itself be undone.
        pushVersion(project, {
            label: 'Before restore',
            note: `Restored to "${version.label}"`
        });

        Object.assign(project, buildProjectPayload(version.config));
        await project.save();

        res.json(serializeProject(project));
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.get('/:id', auth, async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }

        const project = await Project.findById(req.params.id).select('-versions');
        if (!project) return res.status(404).json({ message: 'Project not found' });

        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        res.json(project);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', auth, validate(projectCreateSchema), async (req, res) => {
    const payload = buildProjectPayload(req.body);
    const project = new Project({
        ...payload,
        projectSlug: payload.projectSlug || slugify(payload.projectName) || 'project',
        owner: req.user.id
    });

    try {
        pushVersion(project, { label: 'Initial version' });
        const newProject = await project.save();
        res.status(201).json(serializeProject(newProject));
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.put('/:id', auth, validate(projectUpdateSchema), async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }

        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Snapshot the previous blueprint before applying the edit.
        pushVersion(project, { label: 'Before edit' });
        Object.assign(project, buildProjectPayload(req.body));
        await project.save();

        res.json(serializeProject(project));
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid project ID' });
        }

        let project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await Promise.all([
            Project.findByIdAndDelete(req.params.id),
            ProjectShare.deleteMany({ project: req.params.id })
        ]);
        res.json({ message: 'Project deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
