const request = require('supertest');
const Project = require('../models/Project');
const ProjectShare = require('../models/ProjectShare');
const User = require('../models/User');
const { parseProjectAiResponse, todayKey } = require('../utils/aiHelpers');
const { connectTestDB, disconnectTestDB, clearDatabase, createUser, tokenFor } = require('./helpers');

// Mock Gemini SDK so we can exercise /api/ai/project and quota accounting deterministically.
const mockGenerateContent = jest.fn();
jest.mock('@google/generative-ai', () => ({
    GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
        getGenerativeModel: jest.fn().mockReturnValue({
            generateContent: mockGenerateContent
        })
    }))
}));

const app = require('../app');

beforeAll(connectTestDB);
afterAll(disconnectTestDB);

describe('P4 product features API', () => {
    let owner;
    let other;
    let ownerToken;
    let otherToken;
    let project;

    beforeEach(async () => {
        await clearDatabase();
        mockGenerateContent.mockReset();

        owner = await createUser();
        other = await createUser();
        ownerToken = tokenFor(owner);
        otherToken = tokenFor(other);

        const created = await request(app)
            .post('/api/projects')
            .set('x-auth-token', ownerToken)
            .send({
                projectName: 'Billing API',
                description: 'Initial description',
                language: 'javascript',
                framework: 'express',
                database: { type: 'mongodb' },
                models: [
                    {
                        name: 'Invoice',
                        crud: true,
                        fields: [{ name: 'amount', type: 'Number', required: true }]
                    }
                ]
            });

        project = created.body;
    });

    describe('Version history', () => {
        test('records snapshots on create, update, manual save, and restore', async () => {
            expect(project.versions).toBeUndefined();

            const updated = await request(app)
                .put(`/api/projects/${project._id}`)
                .set('x-auth-token', ownerToken)
                .send({ description: 'Updated description', database: { type: 'postgresql' } });
            expect(updated.status).toBe(200);
            expect(updated.body.description).toBe('Updated description');

            const manual = await request(app)
                .post(`/api/projects/${project._id}/versions`)
                .set('x-auth-token', ownerToken)
                .send({ label: 'Before billing v2', note: 'Checkpoint before refactor' });
            expect(manual.status).toBe(201);
            expect(manual.body.versions).toHaveLength(3);
            expect(manual.body.versions[0].label).toBe('Before billing v2');
            expect(manual.body.current.database.type).toBe('postgresql');

            const initialVersion = manual.body.versions.find((v) => v.label === 'Initial version');
            expect(initialVersion).toBeTruthy();

            const restored = await request(app)
                .post(`/api/projects/${project._id}/versions/${initialVersion._id}/restore`)
                .set('x-auth-token', ownerToken);
            expect(restored.status).toBe(200);
            expect(restored.body.description).toBe('Initial description');
            expect(restored.body.database.type).toBe('mongodb');

            const history = await request(app)
                .get(`/api/projects/${project._id}/versions`)
                .set('x-auth-token', ownerToken);
            expect(history.status).toBe(200);
            expect(history.body.versions[0].label).toBe('Before restore');
            expect(history.body.versions).toHaveLength(4);
        });

        test('blocks non-owners from viewing or restoring versions', async () => {
            const list = await request(app)
                .get(`/api/projects/${project._id}/versions`)
                .set('x-auth-token', otherToken);
            expect(list.status).toBe(403);

            const save = await request(app)
                .post(`/api/projects/${project._id}/versions`)
                .set('x-auth-token', otherToken)
                .send({ label: 'Intruder' });
            expect(save.status).toBe(403);
        });
    });

    describe('Shareable read-only previews', () => {
        test('creates, serves publicly without auth, lists, and revokes share links', async () => {
            const created = await request(app)
                .post(`/api/projects/${project._id}/shares`)
                .set('x-auth-token', ownerToken)
                .send({ expiresInHours: 12 });

            expect(created.status).toBe(201);
            expect(created.body.token).toBeTruthy();
            expect(created.body.url).toContain(`/share/${created.body.token}`);

            const listed = await request(app)
                .get(`/api/projects/${project._id}/shares`)
                .set('x-auth-token', ownerToken);
            expect(listed.status).toBe(200);
            expect(listed.body.shares).toHaveLength(1);
            expect(listed.body.shares[0].token).toBeUndefined();
            expect(listed.body.shares[0].tokenHash).toBeUndefined();

            const pub = await request(app).get(`/api/share/${created.body.token}`);
            expect(pub.status).toBe(200);
            expect(pub.body.project.projectName).toBe('Billing API');
            expect(Array.isArray(pub.body.files)).toBe(true);
            expect(pub.body.files.length).toBeGreaterThan(0);

            const forbidden = await request(app)
                .delete(`/api/shares/${created.body.share.id}`)
                .set('x-auth-token', otherToken);
            expect(forbidden.status).toBe(403);

            const revoked = await request(app)
                .delete(`/api/shares/${created.body.share.id}`)
                .set('x-auth-token', ownerToken);
            expect(revoked.status).toBe(200);

            const afterRevoke = await request(app).get(`/api/share/${created.body.token}`);
            expect(afterRevoke.status).toBe(404);
        });

        test('removes share links when the project is deleted', async () => {
            await request(app)
                .post(`/api/projects/${project._id}/shares`)
                .set('x-auth-token', ownerToken)
                .send({ expiresInHours: 24 });

            expect(await ProjectShare.countDocuments({ project: project._id })).toBe(1);

            const del = await request(app)
                .delete(`/api/projects/${project._id}`)
                .set('x-auth-token', ownerToken);
            expect(del.status).toBe(200);
            expect(await ProjectShare.countDocuments({ project: project._id })).toBe(0);
        });
    });

    describe('Template catalog', () => {
        test('lists and filters templates publicly and returns single templates', async () => {
            const all = await request(app).get('/api/templates');
            expect(all.status).toBe(200);
            expect(all.body.templates.length).toBeGreaterThanOrEqual(5);
            expect(all.body.filters.frameworks.length).toBeGreaterThan(0);
            expect(all.body.filters.databases.length).toBeGreaterThan(0);

            const filtered = await request(app).get('/api/templates?framework=django&database=postgresql');
            expect(filtered.status).toBe(200);
            expect(filtered.body.templates.length).toBeGreaterThan(0);
            expect(filtered.body.templates.every((t) => t.framework === 'django' && t.database.type === 'postgresql')).toBe(true);

            const searched = await request(app).get('/api/templates?q=stripe');
            expect(searched.status).toBe(200);
            expect(searched.body.templates.some((t) => t.id === 'saas-api')).toBe(true);

            const single = await request(app).get('/api/templates/saas-api');
            expect(single.status).toBe(200);
            expect(single.body.template.id).toBe('saas-api');

            const missing = await request(app).get('/api/templates/does-not-exist');
            expect(missing.status).toBe(404);
        });
    });

    describe('GitHub integration and export', () => {
        const originalFetch = global.fetch;

        afterEach(() => {
            global.fetch = originalFetch;
        });

        test('connects encrypted token, exports project skipping secrets, and disconnects', async () => {
            const mockFetch = jest.fn(async (url, opts = {}) => {
                const method = opts.method || 'GET';
                const makeRes = (status, body) => ({
                    ok: status >= 200 && status < 300,
                    status,
                    text: async () => JSON.stringify(body)
                });

                if (url.endsWith('/user') && method === 'GET') {
                    return makeRes(200, { login: 'octodev' });
                }
                if (url.endsWith('/user/repos') && method === 'POST') {
                    const body = JSON.parse(opts.body);
                    expect(body.auto_init).toBe(true);
                    return makeRes(201, {
                        name: body.name,
                        default_branch: 'main',
                        html_url: `https://github.com/octodev/${body.name}`
                    });
                }
                if (url.includes('/git/blobs') && method === 'POST') {
                    return makeRes(201, { sha: 'blobsha123' });
                }
                if (url.includes('/git/trees') && method === 'POST') {
                    return makeRes(201, { sha: 'treesha123' });
                }
                if (url.includes('/git/commits') && method === 'POST') {
                    const body = JSON.parse(opts.body);
                    if (body.parents?.length > 0) {
                        expect(body.parents).toEqual(['commitsha1234567']);
                        expect(body.message).toBe('Add health check endpoint');
                        return makeRes(201, { sha: 'commitsha_update' });
                    }
                    return makeRes(201, { sha: 'commitsha1234567' });
                }
                if (url.endsWith('/git/ref/heads/main') && method === 'GET') {
                    return makeRes(200, { object: { sha: 'commitsha1234567' } });
                }
                if (url.endsWith('/git/refs/heads/main') && method === 'PATCH') {
                    const body = JSON.parse(opts.body);
                    if (body.sha === 'commitsha1234567') {
                        expect(body.force).toBe(true);
                    } else {
                        expect(body.force).toBe(false);
                        expect(body.sha).toBe('commitsha_update');
                    }
                    return makeRes(200, { ref: 'refs/heads/main' });
                }
                if (url.includes('/git/refs') && method === 'POST') {
                    return makeRes(201, { ref: 'refs/heads/main' });
                }
                if (url.endsWith('/repos/octodev/billing-export') && method === 'PATCH') {
                    return makeRes(200, { default_branch: 'main' });
                }
                return makeRes(404, { message: 'Not Found' });
            });
            global.fetch = mockFetch;

            const initialStatus = await request(app)
                .get('/api/github/status')
                .set('x-auth-token', ownerToken);
            expect(initialStatus.status).toBe(200);
            expect(initialStatus.body.connected).toBe(false);

            const noToken = await request(app)
                .post('/api/github/export')
                .set('x-auth-token', ownerToken)
                .send({ projectId: project._id, repoName: 'billing-export' });
            expect(noToken.status).toBe(400);

            const rawPat = 'ghp_1234567890abcdefghijklmnop';
            const connect = await request(app)
                .post('/api/github/token')
                .set('x-auth-token', ownerToken)
                .send({ token: rawPat });
            expect(connect.status).toBe(200);
            expect(connect.body).toEqual({ connected: true, login: 'octodev' });

            const dbUser = await User.findById(owner._id);
            expect(dbUser.githubToken).toBeTruthy();
            expect(dbUser.githubToken).not.toBe(rawPat);

            const me = await request(app).get('/api/auth/user').set('x-auth-token', ownerToken);
            expect(me.body.githubToken).toBeUndefined();

            const syncBeforeExport = await request(app)
                .post('/api/github/sync')
                .set('x-auth-token', ownerToken)
                .send({ projectId: project._id, commitMessage: 'Too early' });
            expect(syncBeforeExport.status).toBe(400);

            const exported = await request(app)
                .post('/api/github/export')
                .set('x-auth-token', ownerToken)
                .send({
                    projectId: project._id,
                    repoName: 'billing-export',
                    private: true,
                    files: [
                        { path: 'README.md', content: '# Billing' },
                        { path: '.env', content: 'SECRET=should_not_be_pushed' },
                        { path: '.env.example', content: 'SECRET=' }
                    ]
                });
            expect(exported.status).toBe(201);
            expect(exported.body.fullName).toBe('octodev/billing-export');
            expect(exported.body.files).toBe(2);
            expect(exported.body.githubRepo.fullName).toBe('octodev/billing-export');
            expect(exported.body.githubRepo.lastCommitSha).toBe('commitsha1234567');

            const storedAfterExport = await Project.findById(project._id);
            expect(storedAfterExport.githubRepo.fullName).toBe('octodev/billing-export');

            const synced = await request(app)
                .post('/api/github/sync')
                .set('x-auth-token', ownerToken)
                .send({
                    projectId: project._id,
                    commitMessage: 'Add health check endpoint',
                    files: [
                        { path: 'README.md', content: '# Billing v2' },
                        { path: '.env', content: 'SECRET=never' },
                        { path: 'src/health.js', content: 'module.exports = () => ({ ok: true });' }
                    ]
                });
            expect(synced.status).toBe(200);
            expect(synced.body.commitSha).toBe('commitsha_update');
            expect(synced.body.files).toBe(2);

            const storedAfterSync = await Project.findById(project._id);
            expect(storedAfterSync.githubRepo.lastCommitSha).toBe('commitsha_update');

            const forbidden = await request(app)
                .post('/api/github/export')
                .set('x-auth-token', otherToken)
                .send({ projectId: project._id, repoName: 'stolen-repo' });
            expect(forbidden.status).toBe(403);

            const disconnect = await request(app)
                .delete('/api/github/token')
                .set('x-auth-token', ownerToken);
            expect(disconnect.status).toBe(200);
            expect(disconnect.body.connected).toBe(false);
        });

        test('syncs an unlinked project to an existing repo by repoName and links it', async () => {
            const mockFetch = jest.fn(async (url, opts = {}) => {
                const method = opts.method || 'GET';
                const makeRes = (status, body) => ({
                    ok: status >= 200 && status < 300,
                    status,
                    text: async () => JSON.stringify(body)
                });

                if (url.endsWith('/user') && method === 'GET') {
                    return makeRes(200, { login: 'octodev' });
                }
                if (url.endsWith('/repos/octodev/existing-repo/git/ref/heads/main') && method === 'GET') {
                    return makeRes(200, { object: { sha: 'commitsha1234567' } });
                }
                if (url.endsWith('/repos/octodev/existing-repo/git/blobs') && method === 'POST') {
                    return makeRes(201, { sha: 'blobsha123' });
                }
                if (url.endsWith('/repos/octodev/existing-repo/git/trees') && method === 'POST') {
                    return makeRes(201, { sha: 'treesha123' });
                }
                if (url.endsWith('/repos/octodev/existing-repo/git/commits') && method === 'POST') {
                    const body = JSON.parse(opts.body);
                    expect(body.parents).toEqual(['commitsha1234567']);
                    expect(body.message).toBe('Sync existing repo');
                    return makeRes(201, { sha: 'commitsha_existing' });
                }
                if (url.endsWith('/repos/octodev/existing-repo/git/refs/heads/main') && method === 'PATCH') {
                    return makeRes(200, { ref: 'refs/heads/main' });
                }
                return makeRes(404, { message: 'Not Found' });
            });
            global.fetch = mockFetch;

            const connect = await request(app)
                .post('/api/github/token')
                .set('x-auth-token', ownerToken)
                .send({ token: 'ghp_1234567890abcdefghijklmnop' });
            expect(connect.status).toBe(200);

            const invalidRepo = await request(app)
                .post('/api/github/sync')
                .set('x-auth-token', ownerToken)
                .send({
                    projectId: project._id,
                    repoName: '../evil',
                    commitMessage: 'Bad'
                });
            expect(invalidRepo.status).toBe(400);

            const synced = await request(app)
                .post('/api/github/sync')
                .set('x-auth-token', ownerToken)
                .send({
                    projectId: project._id,
                    repoName: 'existing-repo',
                    commitMessage: 'Sync existing repo',
                    files: [{ path: 'README.md', content: '# Existing' }]
                });
            expect(synced.status).toBe(200);
            expect(synced.body.fullName).toBe('octodev/existing-repo');
            expect(synced.body.githubRepo.fullName).toBe('octodev/existing-repo');
            expect(synced.body.commitSha).toBe('commitsha_existing');

            const calledUrls = mockFetch.mock.calls.map(([url]) => url);
            expect(calledUrls.some((url) => url.includes('/repos/octodev/existing-repo/'))).toBe(true);

            const stored = await Project.findById(project._id);
            expect(stored.githubRepo.fullName).toBe('octodev/existing-repo');
            expect(stored.githubRepo.lastCommitSha).toBe('commitsha_existing');
        });
    });

    describe('Project-level AI iteration and daily quotas', () => {
        const prevGeminiKey = process.env.GEMINI_API_KEY;
        const prevLimit = process.env.AI_DAILY_LIMIT;

        afterEach(() => {
            if (prevGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
            else process.env.GEMINI_API_KEY = prevGeminiKey;

            if (prevLimit === undefined) delete process.env.AI_DAILY_LIMIT;
            else process.env.AI_DAILY_LIMIT = prevLimit;
        });

        test('sanitizes paths and parses structured AI project responses', () => {
            const raw = '```json\n' + JSON.stringify({
                summary: 'Added auth middleware',
                changes: [
                    { path: 'src/middleware/auth.js', action: 'create', reason: 'JWT verification', content: 'module.exports = () => {};' },
                    { path: '../../etc/passwd', action: 'create', reason: 'bad', content: 'evil' },
                    { path: '.env', action: 'create', reason: 'secret', content: 'KEY=1' },
                    { path: '.env.example', action: 'update', reason: 'add JWT_SECRET', content: 'JWT_SECRET=' },
                    { path: 'old.js', action: 'delete', reason: 'unused' }
                ]
            }) + '\n```';

            const parsed = parseProjectAiResponse(raw);
            expect(parsed.summary).toBe('Added auth middleware');
            expect(parsed.changes.map((c) => c.path)).toEqual([
                'src/middleware/auth.js',
                '.env.example',
                'old.js'
            ]);
        });

        test('reports AI usage, runs project iteration, and enforces daily quota', async () => {
            process.env.GEMINI_API_KEY = 'test-gemini-key';
            process.env.AI_DAILY_LIMIT = '2';

            const usageBefore = await request(app)
                .get('/api/ai/usage')
                .set('x-auth-token', ownerToken);
            expect(usageBefore.status).toBe(200);
            expect(usageBefore.body.used).toBe(0);
            expect(usageBefore.body.limit).toBe(2);
            expect(usageBefore.body.remaining).toBe(2);

            const forbidden = await request(app)
                .post('/api/ai/project')
                .set('x-auth-token', otherToken)
                .send({ projectId: project._id, instruction: 'Add auth middleware' });
            expect(forbidden.status).toBe(403);

            mockGenerateContent.mockResolvedValue({
                response: {
                    text: () => JSON.stringify({
                        summary: 'Added JWT auth and role guard',
                        changes: [
                            {
                                path: 'src/middleware/roles.js',
                                action: 'create',
                                reason: 'Role-based access control',
                                content: 'module.exports = (role) => (req, res, next) => next();'
                            }
                        ]
                    })
                }
            });

            const iter = await request(app)
                .post('/api/ai/project')
                .set('x-auth-token', ownerToken)
                .send({ projectId: project._id, instruction: 'Add JWT auth and roles' });
            expect(iter.status).toBe(200);
            expect(iter.body.summary).toBe('Added JWT auth and role guard');
            expect(iter.body.changes).toHaveLength(1);
            expect(iter.body.usage.used).toBe(1);
            expect(iter.body.usage.remaining).toBe(1);

            await User.findByIdAndUpdate(owner._id, {
                aiUsage: { date: todayKey(), count: 2 }
            });

            const blocked = await request(app)
                .post('/api/ai/project')
                .set('x-auth-token', ownerToken)
                .send({ projectId: project._id, instruction: 'Add another feature' });
            expect(blocked.status).toBe(429);
            expect(blocked.body.usage.remaining).toBe(0);
        });

        test('returns 503 when GEMINI_API_KEY is not configured', async () => {
            delete process.env.GEMINI_API_KEY;

            const res = await request(app)
                .post('/api/ai/project')
                .set('x-auth-token', ownerToken)
                .send({ projectId: project._id, instruction: 'Add logging' });
            expect(res.status).toBe(503);
        });
    });
});
