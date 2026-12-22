const request = require('supertest');
const app = require('../app');
const Project = require('../models/Project');
const { connectTestDB, disconnectTestDB, clearDatabase, createUser, tokenFor } = require('./helpers');

beforeAll(connectTestDB);
afterAll(disconnectTestDB);

describe('Projects and generation API', () => {
    let owner;
    let other;
    let ownerToken;
    let otherToken;
    let project;

    beforeEach(async () => {
        await clearDatabase();

        owner = await createUser();
        other = await createUser();
        ownerToken = tokenFor(owner);
        otherToken = tokenFor(other);

        project = await Project.create({
            projectName: 'Alpha',
            projectSlug: 'alpha',
            owner: owner._id,
            language: 'javascript',
            framework: 'express'
        });
    });

    test('requires authentication', async () => {
        const list = await request(app).get('/api/projects');
        expect(list.status).toBe(401);

        const preview = await request(app).get(`/api/generate/${project.id}/preview`);
        expect(preview.status).toBe(401);
    });

    test('returns a JSON 404 for unknown API routes', async () => {
        const res = await request(app).get('/api/definitely-not-a-route');

        expect(res.status).toBe(404);
        expect(res.body.msg).toMatch(/not found/i);
    });

    test('paginates the project list', async () => {
        await Project.create([
            { projectName: 'Beta', projectSlug: 'beta', owner: owner._id },
            { projectName: 'Gamma', projectSlug: 'gamma', owner: owner._id }
        ]);

        const firstPage = await request(app)
            .get('/api/projects?page=1&limit=2')
            .set('x-auth-token', ownerToken);

        expect(firstPage.status).toBe(200);
        expect(firstPage.body.projects).toHaveLength(2);
        expect(firstPage.body.total).toBe(3);
        expect(firstPage.body.pages).toBe(2);
        expect(firstPage.body.page).toBe(1);

        const secondPage = await request(app)
            .get('/api/projects?page=2&limit=2')
            .set('x-auth-token', ownerToken);

        expect(secondPage.status).toBe(200);
        expect(secondPage.body.projects).toHaveLength(1);
    });

    test('lets the owner read and preview their project', async () => {
        const read = await request(app)
            .get(`/api/projects/${project.id}`)
            .set('x-auth-token', ownerToken);
        expect(read.status).toBe(200);
        expect(read.body.projectSlug).toBe('alpha');

        const preview = await request(app)
            .get(`/api/generate/${project.id}/preview`)
            .set('x-auth-token', ownerToken);
        expect(preview.status).toBe(200);
        expect(Array.isArray(preview.body)).toBe(true);
        expect(preview.body.length).toBeGreaterThan(0);
    });

    test('blocks other users from reading, previewing and downloading', async () => {
        const read = await request(app)
            .get(`/api/projects/${project.id}`)
            .set('x-auth-token', otherToken);
        expect(read.status).toBe(403);

        const preview = await request(app)
            .get(`/api/generate/${project.id}/preview`)
            .set('x-auth-token', otherToken);
        expect(preview.status).toBe(403);

        const download = await request(app)
            .get(`/api/generate/${project.id}/download`)
            .set('x-auth-token', otherToken);
        expect(download.status).toBe(403);
    });

    test('ignores mass-assigned fields and sanitises the slug', async () => {
        const res = await request(app)
            .post('/api/projects')
            .set('x-auth-token', ownerToken)
            .send({
                projectName: 'Injected',
                projectSlug: '../../evil',
                owner: other.id,
                downloads: 999,
                generatedFiles: [{ path: 'x', content: 'x' }]
            });

        expect(res.status).toBe(201);
        expect(res.body.owner).toBe(owner.id);
        expect(res.body.projectSlug).toBe('evil');
        expect(res.body.downloads).toBe(0);
        expect(res.body.generatedFiles || []).toHaveLength(0);

        const update = await request(app)
            .put(`/api/projects/${res.body._id}`)
            .set('x-auth-token', ownerToken)
            .send({ owner: other.id, downloads: 123, description: 'updated' });

        expect(update.status).toBe(200);
        expect(update.body.owner).toBe(owner.id);
        expect(update.body.downloads).toBe(0);
        expect(update.body.description).toBe('updated');
    });

    test('validates project payloads', async () => {
        const res = await request(app)
            .post('/api/projects')
            .set('x-auth-token', ownerToken)
            .send({ projectName: 'Bad stack', language: 'cobol' });

        expect(res.status).toBe(400);
        expect(res.body.message).toBeTruthy();
    });

    test('supports fastapi, axum, and opt-in includeAuth defaulting to false', async () => {
        const fastapi = await request(app)
            .post('/api/projects')
            .set('x-auth-token', ownerToken)
            .send({ projectName: 'ML API', language: 'python', framework: 'fastapi', includeAuth: true });
        expect(fastapi.status).toBe(201);
        expect(fastapi.body.framework).toBe('fastapi');
        expect(fastapi.body.includeAuth).toBe(true);

        const axum = await request(app)
            .post('/api/projects')
            .set('x-auth-token', ownerToken)
            .send({ projectName: 'Edge API', language: 'rust', framework: 'axum' });
        expect(axum.status).toBe(201);
        expect(axum.body.framework).toBe('axum');
        expect(axum.body.includeAuth).toBe(false);
    });

    test('returns 400 for malformed project IDs', async () => {
        const res = await request(app)
            .get('/api/projects/not-an-id')
            .set('x-auth-token', ownerToken);
        expect(res.status).toBe(400);
    });

    test('downloads a zip for the owner', async () => {
        const res = await request(app)
            .get(`/api/generate/${project.id}/download`)
            .set('x-auth-token', ownerToken);

        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toContain('application/zip');
        expect(Number(res.headers['content-length'])).toBeGreaterThan(0);
    });

    test('requires auth and validates AI edit requests', async () => {
        const anonymous = await request(app)
            .post('/api/ai/edit')
            .send({ currentCode: 'x', userInstruction: 'y' });
        expect(anonymous.status).toBe(401);

        const invalid = await request(app)
            .post('/api/ai/edit')
            .set('x-auth-token', ownerToken)
            .send({ currentCode: '', userInstruction: 'y' });
        expect(invalid.status).toBe(400);
    });
});
