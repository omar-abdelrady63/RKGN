// Fields that describe a project blueprint. Generated output is deterministic
// from these, so a snapshot of them is enough to reproduce a version later.
const PROJECT_FIELDS = [
    'projectName',
    'projectSlug',
    'description',
    'language',
    'framework',
    'useDRF',
    'includeAuth',
    'database',
    'models',
    'modules'
];

const MAX_VERSIONS = 25;

const buildProjectPayload = (body = {}) => {
    const payload = {};

    for (const field of PROJECT_FIELDS) {
        if (body[field] !== undefined) {
            payload[field] = body[field];
        }
    }

    // The slug is always derived server-side so it cannot be used to inject
    // unexpected characters into generated file paths.
    const slugSource = body.projectSlug || body.projectName;
    if (slugSource !== undefined) {
        payload.projectSlug = slugify(slugSource) || 'project';
    }

    return payload;
};

const slugify = (value) => String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

const projectConfig = (project) => {
    if (!project) return {};

    const source = typeof project.toObject === 'function' ? project.toObject() : project;
    return buildProjectPayload(source);
};

module.exports = { PROJECT_FIELDS, MAX_VERSIONS, slugify, buildProjectPayload, projectConfig };
