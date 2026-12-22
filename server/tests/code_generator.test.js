const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const CodeGenerator = require('../services/CodeGenerator');
const { TEMPLATES } = require('../data/templates');

const STACKS = [
    { language: 'javascript', framework: 'express' },
    { language: 'typescript', framework: 'nest' },
    { language: 'python', framework: 'django' },
    { language: 'python', framework: 'fastapi' },
    { language: 'java', framework: 'spring_boot' },
    { language: 'php', framework: 'laravel' },
    { language: 'csharp', framework: 'aspnet' },
    { language: 'rust', framework: 'axum' }
];

const DATABASES = ['mongodb', 'postgresql', 'mysql'];

// Includes a model literally named "User" to verify opt-in AuthAccount never collides with user models.
const RICH_MODELS = [
    {
        name: 'User',
        crud: true,
        fields: [
            { name: 'email', type: 'String', required: true, unique: true, default: '' },
            { name: 'displayName', type: 'String', required: true, unique: false, default: '' }
        ]
    },
    {
        name: 'OrderItem',
        crud: true,
        fields: [
            { name: 'sku', type: 'String', required: true, unique: true, default: '' },
            { name: 'quantity', type: 'Number', required: true, unique: false, default: '0' },
            { name: 'isActive', type: 'Boolean', required: false, unique: false, default: 'true' },
            { name: 'orderedAt', type: 'Date', required: false, unique: false, default: '' },
            { name: 'tags', type: 'Array', required: false, unique: false, default: '' },
            { name: 'metadata', type: 'Object', required: false, unique: false, default: '' },
            { name: 'role', type: 'String', required: true, unique: false, default: 'member' }
        ]
    },
    {
        name: 'AuditLog',
        crud: false,
        fields: [
            { name: 'actorId', type: 'String', required: true, unique: false, default: '' },
            { name: 'action', type: 'String', required: true, unique: false, default: '' },
            { name: 'createdAt', type: 'Date', required: true, unique: false, default: '' }
        ]
    }
];

const checkTempFiles = (files, ext, checker) => {
    const matching = files.filter((f) => f.path.endsWith(ext));
    if (matching.length === 0) return;

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rkgn-gen-'));
    try {
        const written = [];
        for (const file of matching) {
            const fullPath = path.join(tmpDir, file.path);
            fs.mkdirSync(path.dirname(fullPath), { recursive: true });
            fs.writeFileSync(fullPath, file.content, 'utf8');
            written.push(fullPath);
        }
        checker(written);
    } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
    }
};

const validateCommonOutput = (files, stack) => {
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
        expect(file.content).not.toMatch(/<%|%>/);
        if (!file.path.endsWith('.xml') && !file.path.endsWith('.csproj')) {
            expect(file.content).not.toMatch(/&#34;|&#39;|&quot;|&amp;|&lt;|&gt;/);
        }
        if (file.path.endsWith('.json') || file.path === '.prettierrc') {
            expect(() => JSON.parse(file.content)).not.toThrow();
        }
        if (file.path === 'pom.xml') {
            expect(file.content).toContain('<artifactId>acme-store-api</artifactId>');
            expect(file.content).toContain('<java.version>21</java.version>');
            expect(file.content).toContain('</project>');
        }
        if (file.path.endsWith('.csproj')) {
            expect(file.content).toContain('<TargetFramework>net10.0</TargetFramework>');
            expect(file.content).toContain('</Project>');
        }
        if (file.path === 'Cargo.toml') {
            expect(file.content).toContain('[package]');
            expect(file.content).toContain('axum = "0.8"');
        }
    }

    if (stack.framework === 'express') {
        expect(files.some((f) => f.path === '.prettierrc')).toBe(true);
        checkTempFiles(files, '.js', (paths) => {
            for (const p of paths) {
                execFileSync(process.execPath, ['--check', p]);
            }
        });
    }

    if (stack.framework === 'nest') {
        expect(files.some((f) => f.path === '.prettierrc')).toBe(true);
    }

    if (stack.framework === 'django' || stack.framework === 'fastapi') {
        checkTempFiles(files, '.py', (paths) => {
            execFileSync('python', ['-m', 'py_compile', ...paths]);
        });
    }
};

const expectNoAuthArtifacts = (files, framework) => {
    const paths = files.map((f) => f.path);
    const joined = files.map((f) => f.content).join('\n');

    expect(paths.some((p) => /auth/i.test(p))).toBe(false);
    expect(joined).not.toContain('JWT_SECRET');
    expect(joined).not.toContain('/api/auth/register');

    if (framework === 'spring_boot') {
        expect(joined).not.toContain('spring-boot-starter-security');
    }
    if (framework === 'aspnet') {
        expect(joined).not.toContain('Authentication.JwtBearer');
    }
    if (framework === 'axum') {
        expect(joined).not.toContain('jsonwebtoken');
    }
};

const expectAuthArtifacts = (files, framework) => {
    const joined = files.map((f) => f.content).join('\n');

    switch (framework) {
        case 'express':
            expect(files.some((f) => f.path === 'src/routes/authRoutes.js')).toBe(true);
            expect(files.some((f) => f.path === 'src/middleware/auth.js')).toBe(true);
            expect(joined).toContain('requireAuth');
            expect(joined).toContain('/api/auth');
            break;
        case 'nest':
            expect(files.some((f) => f.path === 'src/auth/auth.module.ts')).toBe(true);
            expect(files.some((f) => f.path === 'src/auth/guards/jwt-auth.guard.ts')).toBe(true);
            expect(joined).toContain('@UseGuards(JwtAuthGuard)');
            break;
        case 'django':
            expect(files.some((f) => f.path === 'core/auth.py')).toBe(true);
            expect(joined).toContain('auth/register/');
            expect(joined).toContain('auth/login/');
            expect(joined).toContain('auth/me/');
            break;
        case 'fastapi':
            expect(files.some((f) => f.path === 'app/auth.py')).toBe(true);
            expect(files.some((f) => f.path === 'app/routers/auth.py')).toBe(true);
            expect(joined).toContain('get_current_user');
            expect(joined).toContain('pwdlib');
            break;
        case 'spring_boot':
            expect(files.some((f) => f.path.endsWith('SecurityConfig.java'))).toBe(true);
            expect(files.some((f) => f.path.endsWith('JwtService.java'))).toBe(true);
            expect(files.some((f) => f.path.endsWith('AuthController.java'))).toBe(true);
            expect(joined).toContain('spring-boot-starter-security');
            break;
        case 'laravel':
            expect(files.some((f) => f.path === 'app/Http/Controllers/AuthController.php')).toBe(true);
            expect(files.some((f) => f.path === 'app/Http/Middleware/JwtAuthenticate.php')).toBe(true);
            expect(joined).toContain('firebase/php-jwt');
            break;
        case 'aspnet':
            expect(files.some((f) => f.path === 'Controllers/AuthController.cs')).toBe(true);
            expect(files.some((f) => f.path === 'Services/JwtTokenService.cs')).toBe(true);
            expect(joined).toContain('[Authorize]');
            expect(joined).toContain('Authentication.JwtBearer');
            break;
        case 'axum':
            expect(files.some((f) => f.path === 'src/auth.rs')).toBe(true);
            expect(joined).toContain('jsonwebtoken');
            expect(joined).toContain('argon2');
            expect(joined).toContain('/api/auth/register');
            break;
    }
};

describe('CodeGenerator matrix', () => {
    for (const stack of STACKS) {
        for (const dbType of DATABASES) {
            test(`${stack.framework} / ${dbType} without auth (default) generates clean open API`, async () => {
                const files = await new CodeGenerator({
                    projectName: 'Acme Store API',
                    projectSlug: 'acme-store-api',
                    description: 'Modern API "starter" & blueprint',
                    language: stack.language,
                    framework: stack.framework,
                    useDRF: stack.framework === 'django',
                    includeAuth: false,
                    database: { type: dbType },
                    models: RICH_MODELS
                }).generate();

                validateCommonOutput(files, stack);
                expectNoAuthArtifacts(files, stack.framework);

                if (stack.framework === 'express') {
                    const appJs = files.find((f) => f.path === 'src/app.js').content;
                    expect(appJs).toContain('/api/order-items');
                    expect(appJs).not.toContain('auditLogRoutes');
                    expect(files.find((f) => f.path.includes('auditLogController'))).toBeUndefined();
                }

                if (stack.framework === 'nest') {
                    const auditModule = files.find((f) => f.path.endsWith('audit-log.module.ts')).content;
                    expect(auditModule).not.toContain('AuditLogController');
                    expect(files.find((f) => f.path.endsWith('audit-log.controller.ts'))).toBeUndefined();
                }

                if (stack.framework === 'django') {
                    const viewsPy = files.find((f) => f.path === 'core/views.py').content;
                    expect(viewsPy).toContain('OrderItemViewSet');
                    expect(viewsPy).not.toContain('AuditLogViewSet');
                }

                if (stack.framework === 'fastapi') {
                    expect(files.some((f) => f.path === 'app/routers/order_item.py')).toBe(true);
                    expect(files.some((f) => f.path === 'app/routers/audit_log.py')).toBe(false);
                }

                if (stack.framework === 'laravel') {
                    const apiRoutes = files.find((f) => f.path === 'routes/api.php').content;
                    expect(apiRoutes).toContain("Route::apiResource('order-items', OrderItemController::class);");
                    expect(apiRoutes).not.toContain('AuditLogController');
                    expect(apiRoutes).not.toContain('auth:sanctum');
                    const migrations = files.filter((f) => f.path.startsWith('database/migrations/'));
                    expect(migrations).toHaveLength(dbType === 'mongodb' ? 0 : 3);
                }

                if (stack.framework === 'aspnet') {
                    const dbContext = files.find((f) => f.path === 'Data/ApplicationDbContext.cs');
                    const controller = files.find((f) => f.path === 'Controllers/OrderItemController.cs').content;
                    expect(files.find((f) => f.path === 'Controllers/AuditLogController.cs')).toBeUndefined();
                    if (dbType === 'mongodb') {
                        expect(dbContext).toBeUndefined();
                        expect(controller).toContain('IMongoDatabase');
                        expect(controller).toContain('[HttpPut("{id}")]');
                        expect(controller).toContain('[HttpDelete("{id}")]');
                    } else {
                        expect(dbContext).toBeDefined();
                        expect(controller).toContain('AsNoTracking()');
                    }
                }

                if (stack.framework === 'axum') {
                    expect(files.some((f) => f.path === 'src/handlers/order_item.rs')).toBe(true);
                    expect(files.some((f) => f.path === 'src/handlers/audit_log.rs')).toBe(false);
                    expect(files.some((f) => f.path === 'migrations/0001_init.sql')).toBe(dbType !== 'mongodb');
                }
            });

            test(`${stack.framework} / ${dbType} with includeAuth: true generates JWT auth cleanly`, async () => {
                const files = await new CodeGenerator({
                    projectName: 'Acme Store API',
                    projectSlug: 'acme-store-api',
                    description: 'Authenticated API "starter" & blueprint',
                    language: stack.language,
                    framework: stack.framework,
                    useDRF: stack.framework === 'django',
                    includeAuth: true,
                    database: { type: dbType },
                    models: RICH_MODELS
                }).generate();

                validateCommonOutput(files, stack);
                expectAuthArtifacts(files, stack.framework);
            });

            test(`${stack.framework} / ${dbType} handles empty models cleanly`, async () => {
                const files = await new CodeGenerator({
                    projectName: 'Empty API',
                    projectSlug: 'empty-api',
                    language: stack.language,
                    framework: stack.framework,
                    database: { type: dbType },
                    models: []
                }).generate();

                expect(files.length).toBeGreaterThan(0);
                for (const file of files) {
                    expect(file.content).not.toMatch(/<%|%>/);
                }
            });
        }
    }

    test('all Django non-DRF views pass py_compile with and without auth', async () => {
        for (const dbType of DATABASES) {
            for (const includeAuth of [false, true]) {
                const files = await new CodeGenerator({
                    projectName: 'Vanilla Django',
                    projectSlug: 'vanilla-django',
                    language: 'python',
                    framework: 'django',
                    useDRF: false,
                    includeAuth,
                    database: { type: dbType },
                    models: RICH_MODELS
                }).generate();

                checkTempFiles(files, '.py', (paths) => {
                    execFileSync('python', ['-m', 'py_compile', ...paths]);
                });
            }
        }
    });

    test('every catalog blueprint in server/data/templates.js generates cleanly', async () => {
        for (const template of TEMPLATES) {
            const files = await new CodeGenerator({
                ...template,
                projectName: template.name,
                projectSlug: template.id
            }).generate();
            expect(files.length).toBeGreaterThan(0);
            for (const file of files) {
                expect(file.content).not.toMatch(/<%|%>/);
                if (!file.path.endsWith('.xml') && !file.path.endsWith('.csproj')) {
                    expect(file.content).not.toMatch(/&#34;|&#39;|&quot;|&amp;|&lt;|&gt;/);
                }
            }
        }
    });
});
