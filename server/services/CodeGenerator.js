const ejs = require('ejs');
const fs = require('fs');
const path = require('path');

class CodeGenerator {
    constructor(project) {
        this.project = project;
        this.language = project.language || 'javascript';
        this.framework = project.framework || 'express';
        this.useDRF = project.useDRF || false;
        const dbType = (project.database && project.database.type) ? project.database.type : 'mongodb';

        if (this.framework === 'nest' || this.framework === 'laravel' || this.framework === 'aspnet') {
            this.baseTemplatePath = path.join(__dirname, `../templates/${this.language}/${this.framework}`);
        } else {
            this.baseTemplatePath = path.join(__dirname, `../templates/${this.language}/${this.framework}/${dbType}`);
        }

        console.log(`[CodeGen] Initialized for: ${this.language}/${this.framework} (${dbType})`);
        console.log(`[CodeGen] DRF Enabled: ${this.useDRF}`);
        console.log(`[CodeGen] Template path: ${this.baseTemplatePath}`);
    }

    sanitizeFileName(name) {
        return name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
    }

    async renderTemplateWithFallback(templateName, outputPath, context) {
        let templatePath = path.join(this.baseTemplatePath, templateName);
        if (!fs.existsSync(templatePath)) {
            templatePath = path.join(this.baseTemplatePath, '..', templateName);
        }

        if (fs.existsSync(templatePath)) {
            try {
                const content = await ejs.renderFile(templatePath, context);
                return { path: outputPath, content };
            } catch (err) {
                console.error(`[CodeGen] Error rendering ${templateName}:`, err);
            }
        }
        return null;
    }

    getLaravelFieldType(type, name) {
        // console.log(`getLaravelFieldType called with: type=${type}, name=${name}`);
        if (name === 'id') return 'id';
        switch (type) {
            case 'String': return 'string';
            case 'Number': return 'integer';
            case 'Boolean': return 'boolean';
            case 'Date': return 'dateTime';
            case 'Buffer': return 'binary';
            case 'ObjectId': return 'string';
            default: return 'string';
        }
    }

    async generate() {
        const files = [];

        try {
            if (this.language === 'python' && this.framework === 'django') {
                return await this.generateDjango(files);
            } else if (this.language === 'java' && this.framework === 'spring_boot') {
                return await this.generateSpringBoot(files);
            } else if (this.language === 'typescript' && this.framework === 'nest') {
                return await this.generateNestJS(files);
            } else if (this.language === 'php' && this.framework === 'laravel') {
                return await this.generateLaravel(files);
            } else if (this.language === 'csharp' && this.framework === 'aspnet') {
                return await this.generateAspNetCore(files);
            } else {
                return await this.generateExpress(files);
            }
        } catch (err) {
            console.error('[CodeGen] Fatal error during code generation:');
            console.error('Error:', err.message);
            console.error('Stack:', err.stack);
            throw err;
        }
    }

    getJavaType(type) {
        switch (type) {
            case 'String': return 'String';
            case 'Number': return 'Integer';
            case 'Boolean': return 'Boolean';
            case 'Date': return 'java.util.Date';
            case 'Buffer': return 'byte[]';
            case 'ObjectId': return 'String';
            default: return 'String';
        }
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    async generateSpringBoot(files) {
        console.log('[CodeGen] Generating Spring Boot project...');
        const projectName = this.project.projectSlug;
        const packageName = this.project.projectSlug.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const className = this.capitalize(packageName) + 'Application';

        const context = {
            project: this.project,
            projectName,
            packageName,
            className,
            dbConfig: this.project.database.config || {},
            getJavaType: this.getJavaType,
            capitalize: this.capitalize
        };

        files.push({ path: 'pom.xml', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'pom.xml.ejs'), context) });
        files.push({ path: 'src/main/resources/application.properties', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'application.properties.ejs'), context) });

        const packagePath = `src/main/java/com/example/${packageName}`;
        files.push({ path: `${packagePath}/${className}.java`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'MainApplication.java.ejs'), context) });

        if (this.project.models && Array.isArray(this.project.models)) {
            for (const model of this.project.models) {
                const sanitizedName = this.capitalize(this.sanitizeFileName(model.name));
                const modelContext = { ...context, model, sanitizedName };

                files.push({ path: `${packagePath}/model/${sanitizedName}.java`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'model.java.ejs'), modelContext) });

                files.push({ path: `${packagePath}/repository/${sanitizedName}Repository.java`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'repository.java.ejs'), modelContext) });

                files.push({ path: `${packagePath}/service/${sanitizedName}Service.java`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'service.java.ejs'), modelContext) });

                if (model.crud) {
                    files.push({ path: `${packagePath}/controller/${sanitizedName}Controller.java`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'controller.java.ejs'), modelContext) });
                }
            }
        }

        const readmeFile = await this.renderTemplateWithFallback('README.md.ejs', 'README.md', context);
        if (readmeFile) files.push(readmeFile);

        return files;
    }

    getDjangoFieldType(type) {
        switch (type) {
            case 'String': return 'models.CharField(max_length=255';
            case 'Number': return 'models.IntegerField(';
            case 'Boolean': return 'models.BooleanField(default=False';
            case 'Date': return 'models.DateTimeField(auto_now_add=True';
            case 'Buffer': return 'models.BinaryField(';
            case 'ObjectId': return 'models.AutoField(primary_key=True';
            default: return 'models.CharField(max_length=255';
        }
    }

    async generateDjango(files) {
        console.log('[CodeGen] Generating Django project...');
        const projectName = this.project.projectSlug.replace(/-/g, '_');
        const context = {
            project: this.project,
            projectName,
            useDRF: this.useDRF,
            getDjangoFieldType: this.getDjangoFieldType
        };

        files.push({ path: 'manage.py', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'manage.py.ejs'), context) });
        files.push({ path: 'requirements.txt', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'requirements.txt.ejs'), context) });

        const projectDir = projectName;
        files.push({ path: `${projectDir}/__init__.py`, content: '' });
        files.push({ path: `${projectDir}/settings.py`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'project/settings.py.ejs'), context) });
        files.push({ path: `${projectDir}/urls.py`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'project/urls.py.ejs'), context) });
        files.push({ path: `${projectDir}/wsgi.py`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'project/wsgi.py.ejs'), context) });
        files.push({ path: `${projectDir}/asgi.py`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'project/asgi.py.ejs'), context) });

        const appName = 'core';
        files.push({ path: `${appName}/__init__.py`, content: '' });
        files.push({ path: `${appName}/apps.py`, content: `from django.apps import AppConfig\n\nclass CoreConfig(AppConfig):\n    default_auto_field = 'django.db.models.BigAutoField'\n    name = '${appName}'` });
        if (this.project.models && Array.isArray(this.project.models)) {
            const modelsContent = await ejs.renderFile(path.join(this.baseTemplatePath, 'app/models.py.ejs'), context);
            files.push({ path: `${appName}/models.py`, content: modelsContent });

            const adminContent = await ejs.renderFile(path.join(this.baseTemplatePath, 'app/admin.py.ejs'), context);
            files.push({ path: `${appName}/admin.py`, content: adminContent });

            const viewsContent = await ejs.renderFile(path.join(this.baseTemplatePath, 'app/views.py.ejs'), context);
            files.push({ path: `${appName}/views.py`, content: viewsContent });

            const urlsContent = await ejs.renderFile(path.join(this.baseTemplatePath, 'app/urls.py.ejs'), context);
            files.push({ path: `${appName}/urls.py`, content: urlsContent });

            if (this.useDRF) {
                const serializersContent = await ejs.renderFile(path.join(this.baseTemplatePath, 'app/serializers.py.ejs'), context);
                files.push({ path: `${appName}/serializers.py`, content: serializersContent });
            }
        } else {
            files.push({ path: `${appName}/models.py`, content: 'from django.db import models\n# Create your models here.\n' });
            files.push({ path: `${appName}/views.py`, content: 'from django.shortcuts import render\n# Create your views here.\n' });
        }

        const readmeFile = await this.renderTemplateWithFallback('README.md.ejs', 'README.md', context);
        if (readmeFile) files.push(readmeFile);

        const envFile = await this.renderTemplateWithFallback('.env.ejs', '.env', context);
        if (envFile) files.push(envFile);

        return files;
    }

    async generateExpress(files) {
        console.log('[CodeGen] Rendering app.js...');
        const appContent = await ejs.renderFile(path.join(this.baseTemplatePath, 'app.js.ejs'), { project: this.project });
        files.push({ path: 'app.js', content: appContent });
        console.log('[CodeGen] Rendering package.json...');
        const packageContent = await ejs.renderFile(path.join(this.baseTemplatePath, 'package.json.ejs'), { project: this.project });
        files.push({ path: 'package.json', content: packageContent });

        const dbConfigTemplatePath = path.join(this.baseTemplatePath, 'config/database.js.ejs');
        if (fs.existsSync(dbConfigTemplatePath)) {
            console.log('[CodeGen] Generating database config...');
            const dbConfigContent = await ejs.renderFile(dbConfigTemplatePath, { project: this.project });
            files.push({ path: 'config/database.js', content: dbConfigContent });
        }

        if (this.project.models && Array.isArray(this.project.models)) {
            console.log(`[CodeGen] Processing ${this.project.models.length} models...`);

            for (const model of this.project.models) {
                try {
                    const sanitizedName = this.sanitizeFileName(model.name);
                    console.log(`[CodeGen] Processing model: ${model.name} (sanitized: ${sanitizedName})`);

                    console.log(`[CodeGen] Rendering model file for ${model.name}...`);
                    const modelContent = await ejs.renderFile(
                        path.join(this.baseTemplatePath, 'models/model.js.ejs'),
                        { model, sanitizedName }
                    );
                    files.push({ path: `models/${sanitizedName}.js`, content: modelContent });

                    if (model.crud) {
                        console.log(`[CodeGen] CRUD enabled for ${model.name}, generating route and controller...`);

                        const routeContent = await ejs.renderFile(
                            path.join(this.baseTemplatePath, 'routes/route.js.ejs'),
                            { model, sanitizedName }
                        );
                        files.push({ path: `routes/${sanitizedName}.js`, content: routeContent });

                        const controllerContent = await ejs.renderFile(
                            path.join(this.baseTemplatePath, 'controllers/controller.js.ejs'),
                            { model, sanitizedName }
                        );
                        files.push({ path: `controllers/${sanitizedName}Controller.js`, content: controllerContent });
                    }
                } catch (modelErr) {
                    console.error(`[CodeGen] Error processing model ${model.name}:`, modelErr.message);
                    console.error('[CodeGen] Model data:', JSON.stringify(model, null, 2));
                    throw new Error(`Failed to generate files for model "${model.name}": ${modelErr.message}`);
                }
            }
        } else {
            console.log('[CodeGen] No models to process');
        }

        const readmeFile = await this.renderTemplateWithFallback('README.md.ejs', 'README.md', { project: this.project });
        if (readmeFile) files.push(readmeFile);


        const envFile = await this.renderTemplateWithFallback('.env.ejs', '.env', { project: this.project });
        if (envFile) files.push(envFile);

        console.log(`[CodeGen] Successfully generated ${files.length} files`);
        return files;
    }
    getNestJSType(type) {
        switch (type) {
            case 'String': return 'string';
            case 'Number': return 'number';
            case 'Boolean': return 'boolean';
            case 'Date': return 'Date';
            case 'Buffer': return 'Buffer';
            case 'ObjectId': return 'string';
            default: return 'any';
        }
    }

    getMongooseType(type) {
        switch (type) {
            case 'String': return 'String';
            case 'Number': return 'Number';
            case 'Boolean': return 'Boolean';
            case 'Date': return 'Date';
            case 'Buffer': return 'Buffer';
            case 'ObjectId': return 'mongoose.Schema.Types.ObjectId';
            default: return 'mongoose.Schema.Types.Mixed';
        }
    }

    async generateNestJS(files) {
        console.log('[CodeGen] Generating Nest.js project...');
        const projectName = this.project.projectSlug;

        const context = {
            project: this.project,
            projectName,
            dbType: this.project.database.type || 'mongodb',
            dbConfig: this.project.database.config || {},
            getNestJSType: this.getNestJSType,
            getMongooseType: this.getMongooseType,
            capitalize: this.capitalize
        };

        files.push({ path: 'package.json', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'package.json.ejs'), context) });
        files.push({ path: 'tsconfig.json', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'tsconfig.json.ejs'), context) });

        files.push({ path: 'src/main.ts', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/main.ts.ejs'), context) });
        files.push({ path: 'src/app.module.ts', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/app.module.ts.ejs'), context) });
        files.push({ path: 'src/app.controller.ts', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/app.controller.ts.ejs'), context) });
        files.push({ path: 'src/app.service.ts', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/app.service.ts.ejs'), context) });
        files.push({ path: 'src/database/database.module.ts', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/database/database.module.ts.ejs'), context) });
        files.push({ path: 'src/database/database.providers.ts', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/database/database.providers.ts.ejs'), context) });

        if (this.project.models && Array.isArray(this.project.models)) {
            for (const model of this.project.models) {
                const modelName = model.name.toLowerCase();
                const modelContext = { ...context, model };
                const modulePath = `src/modules/${modelName}`;

                files.push({ path: `${modulePath}/${modelName}.module.ts`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/modules/module.module.ts.ejs'), modelContext) });
                if (model.crud) {
                    files.push({ path: `${modulePath}/${modelName}.controller.ts`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/modules/controller.controller.ts.ejs'), modelContext) });
                }
                files.push({ path: `${modulePath}/${modelName}.service.ts`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/modules/service.service.ts.ejs'), modelContext) });
                files.push({ path: `${modulePath}/${modelName}.providers.ts`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/modules/providers.providers.ts.ejs'), modelContext) });

                files.push({ path: `${modulePath}/dto/create-${modelName}.dto.ts`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/modules/dto/create.dto.ts.ejs'), modelContext) });
                files.push({ path: `${modulePath}/dto/update-${modelName}.dto.ts`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/modules/dto/update.dto.ts.ejs'), modelContext) });

                if (context.dbType === 'mongodb') {
                    files.push({ path: `${modulePath}/schemas/${modelName}.schema.ts`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/modules/schemas/schema.schema.ts.ejs'), modelContext) });
                    files.push({ path: `${modulePath}/interfaces/${modelName}.interface.ts`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/modules/interfaces/interface.interface.ts.ejs'), modelContext) });
                } else {
                    files.push({ path: `${modulePath}/entities/${modelName}.entity.ts`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'src/modules/entities/entity.entity.ts.ejs'), modelContext) });
                }
            }
        }

        const readmeContent = await ejs.renderFile(path.join(this.baseTemplatePath, 'README.md.ejs'), context);
        files.push({ path: 'README.md', content: readmeContent });

        const envTemplatePath = path.join(this.baseTemplatePath, '.env.ejs');
        if (fs.existsSync(envTemplatePath)) {
            const envContent = await ejs.renderFile(envTemplatePath, context);
            files.push({ path: '.env', content: envContent });
        }

        return files;
    }

    async generateLaravel(files) {
        console.log('[CodeGen] Generating Laravel project...');
        const projectName = this.project.projectSlug;

        const context = {
            project: this.project,
            projectName,
            dbType: this.project.database.type || 'mysql',
            dbConfig: this.project.database.config || {},
            getLaravelFieldType: this.getLaravelFieldType,
            capitalize: this.capitalize
        };
        files.push({ path: 'composer.json', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'composer.json.ejs'), context) });
        files.push({ path: '.env', content: await ejs.renderFile(path.join(this.baseTemplatePath, '.env.ejs'), context) });
        files.push({ path: '.env.example', content: await ejs.renderFile(path.join(this.baseTemplatePath, '.env.ejs'), context) });
        files.push({ path: 'artisan', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'artisan'), context) });
        files.push({ path: 'public/index.php', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'public/index.php'), context) });
        files.push({ path: 'bootstrap/app.php', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'bootstrap/app.php'), context) });

        files.push({ path: 'config/database.php', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'config/database.php.ejs'), context) });

        files.push({ path: 'routes/api.php', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'routes/api.php.ejs'), context) });
        files.push({ path: 'routes/web.php', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'routes/web.php.ejs'), context) });
        files.push({ path: 'routes/console.php', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'routes/console.php'), context) });

        files.push({ path: 'app/Http/Controllers/Controller.php', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'app/Http/Controllers/Controller.php.ejs'), context) });

        if (this.project.models && Array.isArray(this.project.models)) {
            for (const model of this.project.models) {
                const modelContext = { ...context, model };

                files.push({ path: `app/Models/${this.capitalize(model.name)}.php`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'app/Models/Model.php.ejs'), modelContext) });

                if (model.crud) {
                    files.push({ path: `app/Http/Controllers/${this.capitalize(model.name)}Controller.php`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'app/Http/Controllers/ModelController.php.ejs'), modelContext) });
                }

                if (context.dbType !== 'mongodb') {
                    const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
                    const uniqueSuffix = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
                    const migrationName = `create_${model.name.toLowerCase()}s_table`;
                    files.push({ path: `database/migrations/${timestamp}${uniqueSuffix}_${migrationName}.php`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'database/migrations/migration.php.ejs'), modelContext) });
                }
            }
        }

        const readmeContent = await ejs.renderFile(path.join(this.baseTemplatePath, 'README.md.ejs'), context);
        files.push({ path: 'README.md', content: readmeContent });

        return files;
    }

    getCSharpType(type) {
        switch (type) {
            case 'String': return 'string';
            case 'Number': return 'int';
            case 'Boolean': return 'bool';
            case 'Date': return 'DateTime';
            case 'Buffer': return 'byte[]';
            case 'ObjectId': return 'string';
            default: return 'string';
        }
    }

    async generateAspNetCore(files) {
        console.log('[CodeGen] Generating ASP.NET Core project...');
        const projectName = this.project.projectSlug;
        const namespace = this.project.projectSlug.replace(/[^a-zA-Z0-9]/g, '');

        const context = {
            project: this.project,
            projectName,
            namespace,
            dbType: this.project.database.type || 'mssql',
            dbConfig: this.project.database.config || {},
            getCSharpType: this.getCSharpType,
            capitalize: this.capitalize
        };

        files.push({ path: `${projectName}.csproj`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'csproj.ejs'), context) });

        files.push({ path: 'Program.cs', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'Program.cs.ejs'), context) });

        files.push({ path: 'appsettings.json', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'appsettings.json.ejs'), context) });
        files.push({ path: 'appsettings.Development.json', content: await ejs.renderFile(path.join(this.baseTemplatePath, 'appsettings.json.ejs'), { ...context, isDev: true }) });

        if (this.project.models && Array.isArray(this.project.models)) {
            for (const model of this.project.models) {
                const modelContext = { ...context, model };

                files.push({ path: `Models/${this.capitalize(model.name)}.cs`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'Models/Model.cs.ejs'), modelContext) });

                if (model.crud) {
                    files.push({ path: `Controllers/${this.capitalize(model.name)}Controller.cs`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'Controllers/Controller.cs.ejs'), modelContext) });
                }
            }

            files.push({ path: `Data/ApplicationDbContext.cs`, content: await ejs.renderFile(path.join(this.baseTemplatePath, 'Data/ApplicationDbContext.cs.ejs'), context) });
        }

        const readmeContent = await ejs.renderFile(path.join(this.baseTemplatePath, 'README.md.ejs'), context);
        files.push({ path: 'README.md', content: readmeContent });

        return files;
    }
}

module.exports = CodeGenerator;
