const CodeGenerator = require('../services/CodeGenerator');
const path = require('path');

describe('Python/Django Code Generator', () => {

    const baseProject = {
        projectName: 'Test Project',
        projectSlug: 'test-project',
        description: 'A test project',
        language: 'python',
        framework: 'django',
        models: [
            {
                name: 'User',
                fields: [
                    { name: 'name', type: 'String', required: true },
                    { name: 'email', type: 'String', required: true, unique: true }
                ]
            }
        ]
    };

    test('should generate basic Django project with MongoDB', async () => {
        const project = { ...baseProject, database: { type: 'mongodb' } };
        const generator = new CodeGenerator(project);
        const files = await generator.generate();

        const managePy = files.find(f => f.path === 'manage.py');
        expect(managePy).toBeDefined();
        expect(managePy.content).toContain('django.core.management');

        const settingsPy = files.find(f => f.path.endsWith('settings.py'));
        expect(settingsPy).toBeDefined();
        expect(settingsPy.content).toContain('"ENGINE": "django_mongodb_backend"');

        const requirements = files.find(f => f.path === 'requirements.txt');
        expect(requirements.content).toContain('django-mongodb-backend');
    });

    test('should generate Django project with MySQL', async () => {
        const project = { ...baseProject, database: { type: 'mysql' } };
        const generator = new CodeGenerator(project);
        const files = await generator.generate();

        const settingsPy = files.find(f => f.path.endsWith('settings.py'));
        expect(settingsPy).toBeDefined();
        expect(settingsPy.content).toContain('"ENGINE": "django.db.backends.mysql"');

        const requirements = files.find(f => f.path === 'requirements.txt');
        expect(requirements.content).toContain('mysqlclient');
    });

    test('should generate Django project with PostgreSQL', async () => {
        const project = { ...baseProject, database: { type: 'postgresql' } };
        const generator = new CodeGenerator(project);
        const files = await generator.generate();

        const settingsPy = files.find(f => f.path.endsWith('settings.py'));
        expect(settingsPy).toBeDefined();
        expect(settingsPy.content).toContain('"ENGINE": "django.db.backends.postgresql"');

        const requirements = files.find(f => f.path === 'requirements.txt');
        expect(requirements.content).toContain('psycopg[binary]');
    });

    test('should include DRF when useDRF is true', async () => {
        const project = { ...baseProject, useDRF: true, database: { type: 'postgresql' } };
        const generator = new CodeGenerator(project);
        const files = await generator.generate();

        const requirements = files.find(f => f.path === 'requirements.txt');
        expect(requirements.content).toContain('djangorestframework');

        const settingsPy = files.find(f => f.path.endsWith('settings.py'));
        expect(settingsPy.content).toContain('"rest_framework"');

        const serializers = files.find(f => f.path.endsWith('serializers.py'));
        expect(serializers).toBeDefined();
        expect(serializers.content).toContain('class UserSerializer');
    });

    test('should NOT include DRF when useDRF is false', async () => {
        const project = { ...baseProject, useDRF: false, database: { type: 'postgresql' } };
        const generator = new CodeGenerator(project);
        const files = await generator.generate();

        const requirements = files.find(f => f.path === 'requirements.txt');
        expect(requirements.content).not.toContain('djangorestframework');

        const settingsPy = files.find(f => f.path.endsWith('settings.py'));
        expect(settingsPy.content).not.toContain("'rest_framework'");

        const serializers = files.find(f => f.path.endsWith('serializers.py'));
        expect(serializers).toBeUndefined();
    });
});
