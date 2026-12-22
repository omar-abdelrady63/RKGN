const ejs = require('ejs');
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const FRAMEWORK_TEMPLATE_DIRS = {
    express: 'javascript/express',
    nest: 'typescript/nest',
    django: 'python/django',
    fastapi: 'python/fastapi',
    spring_boot: 'java/spring_boot',
    laravel: 'php/laravel',
    aspnet: 'csharp/aspnet',
    axum: 'rust/axum'
};

const SUPPORTED_FIELD_TYPES = new Set([
    'String',
    'Number',
    'Boolean',
    'Date',
    'Array',
    'Object',
    'Buffer',
    'ObjectId'
]);

const sanitizeIdentifier = (name, fallback = 'Item') => {
    const cleaned = String(name || '')
        .trim()
        .replace(/[-\s]+/g, '_')
        .replace(/[^a-zA-Z0-9_]/g, '')
        .replace(/^_+|_+$/g, '');

    if (!cleaned) return fallback;
    return /^[0-9]/.test(cleaned) ? `_${cleaned}` : cleaned;
};

const splitWords = (value) => {
    const cleaned = sanitizeIdentifier(value, 'item');
    return cleaned
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
        .replace(/[_\s-]+/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part.toLowerCase());
};

const capitalize = (str) => {
    const value = String(str || '');
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : '';
};

const toPascalCase = (value) => splitWords(value).map(capitalize).join('') || 'Item';

const toCamelCase = (value) => {
    const pascal = toPascalCase(value);
    return pascal ? pascal.charAt(0).toLowerCase() + pascal.slice(1) : 'item';
};

const toSnakeCase = (value) => splitWords(value).join('_') || 'item';

const toKebabCase = (value) => splitWords(value).join('-') || 'item';

const toScreamingSnakeCase = (value) => toSnakeCase(value).toUpperCase();

const pluralizeWord = (word) => {
    const lower = String(word || '').toLowerCase();
    if (!lower) return 'items';
    if (/(s|x|z|ch|sh)$/.test(lower)) return `${lower}es`;
    if (/[^aeiou]y$/.test(lower)) return `${lower.slice(0, -1)}ies`;
    return `${lower}s`;
};

const pluralizeWords = (value) => {
    const words = splitWords(value);
    if (words.length === 0) return ['items'];
    const copy = [...words];
    copy[copy.length - 1] = pluralizeWord(copy[copy.length - 1]);
    return copy;
};

const hasDefault = (field) =>
    field.default !== undefined && field.default !== null && String(field.default) !== '';

const parseFiniteNumber = (val) => {
    const num = Number(val);
    return Number.isFinite(num) ? num : null;
};

const parseJsonOfType = (val, kind) => {
    try {
        const parsed = typeof val === 'string' ? JSON.parse(val) : val;
        if (kind === 'array' && Array.isArray(parsed)) return JSON.stringify(parsed);
        if (kind === 'object' && parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            return JSON.stringify(parsed);
        }
    } catch {
        // Fall through to empty literal below.
    }
    return kind === 'array' ? '[]' : '{}';
};

const formatJsDefault = (field) => {
    if (!hasDefault(field)) return null;
    switch (field.type) {
        case 'Boolean':
            return String(field.default).toLowerCase() === 'true' ? 'true' : 'false';
        case 'Number': {
            const num = parseFiniteNumber(field.default);
            return num === null ? null : String(num);
        }
        case 'String':
        case 'ObjectId':
            return JSON.stringify(String(field.default));
        case 'Array':
            return parseJsonOfType(field.default, 'array');
        case 'Object':
            return parseJsonOfType(field.default, 'object');
        default:
            return null;
    }
};

const formatPythonDefault = (field) => {
    if (!hasDefault(field)) return null;
    switch (field.type) {
        case 'Boolean':
            return String(field.default).toLowerCase() === 'true' ? 'True' : 'False';
        case 'Number': {
            const num = parseFiniteNumber(field.default);
            return num === null ? null : String(Math.trunc(num));
        }
        case 'String':
        case 'ObjectId':
            return JSON.stringify(String(field.default));
        case 'Array':
            return 'list';
        case 'Object':
            return 'dict';
        default:
            return null;
    }
};

const escapePhpSingleQuoted = (str) =>
    String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

const formatPhpDefault = (field) => {
    if (!hasDefault(field)) return null;
    switch (field.type) {
        case 'Boolean':
            return String(field.default).toLowerCase() === 'true' ? 'true' : 'false';
        case 'Number': {
            const num = parseFiniteNumber(field.default);
            return num === null ? null : String(Math.trunc(num));
        }
        case 'String':
        case 'ObjectId':
            return `'${escapePhpSingleQuoted(field.default)}'`;
        default:
            return null;
    }
};

const formatJavaDefault = (field) => {
    if (!hasDefault(field)) return null;
    switch (field.type) {
        case 'Boolean':
            return String(field.default).toLowerCase() === 'true' ? 'true' : 'false';
        case 'Number': {
            const num = parseFiniteNumber(field.default);
            return num === null ? null : String(Math.trunc(num));
        }
        case 'String':
        case 'ObjectId':
            return JSON.stringify(String(field.default));
        default:
            return null;
    }
};

const formatCSharpDefault = (field) => formatJavaDefault(field);

const normalizeField = (field) => {
    const rawName = String(field?.name || '').trim();
    if (!rawName) return null;

    const identifier = sanitizeIdentifier(rawName, '');
    if (!identifier) return null;

    const type = SUPPORTED_FIELD_TYPES.has(field.type) ? field.type : 'String';

    return {
        rawName,
        name: identifier,
        camelName: toCamelCase(identifier),
        snakeName: toSnakeCase(identifier),
        pascalName: toPascalCase(identifier),
        type,
        required: Boolean(field.required),
        unique: Boolean(field.unique),
        default: field.default
    };
};

const normalizeModels = (rawModels) => {
    if (!Array.isArray(rawModels)) return [];

    return rawModels
        .filter((model) => model && String(model.name || '').trim().length > 0)
        .map((model) => {
            const rawName = String(model.name).trim();
            const pascalName = toPascalCase(rawName);
            const camelName = toCamelCase(rawName);
            const snakeName = toSnakeCase(rawName);
            const kebabName = toKebabCase(rawName);
            const pluralWords = pluralizeWords(rawName);
            const fields = Array.isArray(model.fields)
                ? model.fields.map(normalizeField).filter(Boolean)
                : [];

            return {
                rawName,
                name: pascalName,
                pascalName,
                camelName,
                snakeName,
                kebabName,
                screamingName: toScreamingSnakeCase(rawName),
                plural: pluralWords.join(''),
                pluralKebab: pluralWords.join('-'),
                pluralSnake: pluralWords.join('_'),
                pluralPascal: pluralWords.map(capitalize).join(''),
                pluralCamel: (() => {
                    const p = pluralWords.map(capitalize).join('');
                    return p ? p.charAt(0).toLowerCase() + p.slice(1) : 'items';
                })(),
                crud: Boolean(model.crud),
                explicitCrud: model.crud,
                fields
            };
        });
};

const getMongooseType = (type) => {
    switch (type) {
        case 'String': return 'String';
        case 'Number': return 'Number';
        case 'Boolean': return 'Boolean';
        case 'Date': return 'Date';
        case 'Array': return '[mongoose.Schema.Types.Mixed]';
        case 'Object': return 'mongoose.Schema.Types.Mixed';
        case 'Buffer': return 'Buffer';
        case 'ObjectId': return 'mongoose.Schema.Types.ObjectId';
        default: return 'String';
    }
};

const getSequelizeType = (type, dbType) => {
    switch (type) {
        case 'String': return 'DataTypes.STRING';
        case 'Number': return 'DataTypes.INTEGER';
        case 'Boolean': return 'DataTypes.BOOLEAN';
        case 'Date': return 'DataTypes.DATE';
        case 'Array':
        case 'Object':
            return dbType === 'postgresql' ? 'DataTypes.JSONB' : 'DataTypes.JSON';
        case 'Buffer': return 'DataTypes.BLOB';
        case 'ObjectId': return 'DataTypes.STRING';
        default: return 'DataTypes.STRING';
    }
};

const getNestJSType = (type) => {
    switch (type) {
        case 'String': return 'string';
        case 'Number': return 'number';
        case 'Boolean': return 'boolean';
        case 'Date': return 'Date';
        case 'Array': return 'unknown[]';
        case 'Object': return 'Record<string, unknown>';
        case 'Buffer': return 'Buffer';
        case 'ObjectId': return 'string';
        default: return 'string';
    }
};

const getTypeOrmColumnType = (type, dbType) => {
    switch (type) {
        case 'String': return 'varchar';
        case 'Number': return 'int';
        case 'Boolean': return 'boolean';
        case 'Date': return 'timestamp';
        case 'Array':
        case 'Object':
            return dbType === 'postgresql' ? 'jsonb' : 'json';
        case 'Buffer':
            return dbType === 'postgresql' ? 'bytea' : 'blob';
        case 'ObjectId': return 'varchar';
        default: return 'varchar';
    }
};

const buildDjangoField = (field) => {
    const args = [];
    const pyDefault = formatPythonDefault(field);

    let fieldClass = 'models.CharField';
    switch (field.type) {
        case 'String':
            args.push('max_length=255');
            break;
        case 'Number':
            fieldClass = 'models.IntegerField';
            break;
        case 'Boolean':
            fieldClass = 'models.BooleanField';
            break;
        case 'Date':
            fieldClass = 'models.DateTimeField';
            break;
        case 'Array':
            fieldClass = 'models.JSONField';
            args.push(`default=${pyDefault || 'list'}`);
            break;
        case 'Object':
            fieldClass = 'models.JSONField';
            args.push(`default=${pyDefault || 'dict'}`);
            break;
        case 'Buffer':
            fieldClass = 'models.BinaryField';
            break;
        case 'ObjectId':
            args.push('max_length=24');
            break;
        default:
            args.push('max_length=255');
    }

    if (field.type === 'Boolean') {
        if (pyDefault !== null) {
            args.push(`default=${pyDefault}`);
        } else if (!field.required) {
            args.push('null=True', 'blank=True');
        } else {
            args.push('default=False');
        }
    } else if (field.type === 'Array' || field.type === 'Object') {
        if (!field.required) {
            args.push('blank=True');
        }
    } else {
        if (pyDefault !== null) {
            args.push(`default=${pyDefault}`);
        }
        if (!field.required) {
            if (field.type === 'String' || field.type === 'ObjectId') {
                args.push('blank=True');
                if (field.unique) {
                    args.push('null=True');
                } else {
                    args.push('null=True');
                }
            } else {
                args.push('blank=True', 'null=True');
            }
        }
    }

    if (field.unique) {
        args.push('unique=True');
    }

    return `${fieldClass}(${args.join(', ')})`;
};

const getJavaType = (type) => {
    switch (type) {
        case 'String': return 'String';
        case 'Number': return 'Integer';
        case 'Boolean': return 'Boolean';
        case 'Date': return 'Instant';
        case 'Array': return 'List<Object>';
        case 'Object': return 'Map<String, Object>';
        case 'Buffer': return 'byte[]';
        case 'ObjectId': return 'String';
        default: return 'String';
    }
};

const getLaravelFieldType = (type) => {
    switch (type) {
        case 'String': return 'string';
        case 'Number': return 'integer';
        case 'Boolean': return 'boolean';
        case 'Date': return 'timestamp';
        case 'Array':
        case 'Object': return 'json';
        case 'Buffer': return 'binary';
        case 'ObjectId': return 'string';
        default: return 'string';
    }
};

const getLaravelValidationType = (type) => {
    switch (type) {
        case 'String':
        case 'ObjectId': return 'string';
        case 'Number': return 'integer';
        case 'Boolean': return 'boolean';
        case 'Date': return 'date';
        case 'Array':
        case 'Object': return 'array';
        case 'Buffer': return 'string';
        default: return 'string';
    }
};

const getLaravelCastType = (type) => {
    switch (type) {
        case 'Number': return 'integer';
        case 'Boolean': return 'boolean';
        case 'Date': return 'datetime';
        case 'Array':
        case 'Object': return 'array';
        default: return null;
    }
};

const getCSharpType = (type) => {
    switch (type) {
        case 'String': return 'string';
        case 'Number': return 'int';
        case 'Boolean': return 'bool';
        case 'Date': return 'DateTime';
        case 'Array': return 'List<object>';
        case 'Object': return 'Dictionary<string, object>';
        case 'Buffer': return 'byte[]';
        case 'ObjectId': return 'string';
        default: return 'string';
    }
};

const getPydanticType = (type) => {
    switch (type) {
        case 'String': return 'str';
        case 'Number': return 'int';
        case 'Boolean': return 'bool';
        case 'Date': return 'datetime';
        case 'Array': return 'list[Any]';
        case 'Object': return 'dict[str, Any]';
        case 'Buffer': return 'str';
        case 'ObjectId': return 'str';
        default: return 'str';
    }
};

const getSqlAlchemyType = (type) => {
    switch (type) {
        case 'String': return 'String(255)';
        case 'Number': return 'Integer';
        case 'Boolean': return 'Boolean';
        case 'Date': return 'DateTime(timezone=True)';
        case 'Array':
        case 'Object': return 'JSON';
        case 'Buffer': return 'LargeBinary';
        case 'ObjectId': return 'String(24)';
        default: return 'String(255)';
    }
};

const getRustType = (type) => {
    switch (type) {
        case 'String': return 'String';
        case 'Number': return 'i32';
        case 'Boolean': return 'bool';
        case 'Date': return 'DateTime<Utc>';
        case 'Array':
        case 'Object': return 'serde_json::Value';
        case 'Buffer': return 'Vec<u8>';
        case 'ObjectId': return 'String';
        default: return 'String';
    }
};

const getSqlColumnType = (type, dbType) => {
    if (dbType === 'mysql') {
        switch (type) {
            case 'String': return 'VARCHAR(255)';
            case 'Number': return 'INT';
            case 'Boolean': return 'BOOLEAN';
            case 'Date': return 'DATETIME';
            case 'Array':
            case 'Object': return 'JSON';
            case 'Buffer': return 'BLOB';
            case 'ObjectId': return 'VARCHAR(24)';
            default: return 'VARCHAR(255)';
        }
    }
    switch (type) {
        case 'String': return 'VARCHAR(255)';
        case 'Number': return 'INTEGER';
        case 'Boolean': return 'BOOLEAN';
        case 'Date': return 'TIMESTAMPTZ';
        case 'Array':
        case 'Object': return 'JSONB';
        case 'Buffer': return 'BYTEA';
        case 'ObjectId': return 'VARCHAR(24)';
        default: return 'VARCHAR(255)';
    }
};

class CodeGenerator {
    constructor(project) {
        this.project = project || {};
        this.language = this.project.language || 'javascript';
        this.framework = this.project.framework || 'express';
        this.useDRF = Boolean(this.project.useDRF);
        this.includeAuth = Boolean(this.project.includeAuth);
        this.dbType = (this.project.database && this.project.database.type) ? this.project.database.type : 'mongodb';
        this.dbConfig = (this.project.database && this.project.database.config) ? this.project.database.config : {};
        this.projectSlug = String(this.project.projectSlug || 'project')
            .toLowerCase()
            .replace(/[^a-z0-9-_]/g, '-')
            .replace(/^-+|-+$/g, '') || 'project';
        this.projectName = String(this.project.projectName || this.projectSlug).trim() || this.projectSlug;
        this.description = String(this.project.description || `${this.projectName} API generated by RKGN.`).trim();
        this.models = normalizeModels(this.project.models);

        const templateDir = FRAMEWORK_TEMPLATE_DIRS[this.framework] || FRAMEWORK_TEMPLATE_DIRS.express;
        this.baseTemplatePath = path.join(__dirname, '..', 'templates', templateDir);

        logger.debug(`[CodeGen] Initialized for: ${this.language}/${this.framework} (${this.dbType})`);
        logger.debug(`[CodeGen] Template path: ${this.baseTemplatePath}`);
    }

    async render(templateName, context) {
        const templatePath = path.join(this.baseTemplatePath, templateName);
        return ejs.renderFile(templatePath, context);
    }

    sanitizeFileName(name) {
        return sanitizeIdentifier(name);
    }

    capitalize(str) {
        return capitalize(str);
    }

    getJavaType(type) {
        return getJavaType(type);
    }

    getDjangoFieldType(fieldOrType) {
        if (fieldOrType && typeof fieldOrType === 'object') {
            return buildDjangoField(fieldOrType);
        }
        return buildDjangoField({ type: fieldOrType, required: false, unique: false });
    }

    getNestJSType(type) {
        return getNestJSType(type);
    }

    getMongooseType(type) {
        return getMongooseType(type);
    }

    getLaravelFieldType(type) {
        return getLaravelFieldType(type);
    }

    getCSharpType(type) {
        return getCSharpType(type);
    }

    baseContext() {
        return {
            project: {
                ...this.project,
                projectName: this.projectName,
                projectSlug: this.projectSlug,
                description: this.description,
                database: { type: this.dbType, config: this.dbConfig },
                models: this.models
            },
            projectName: this.projectName,
            projectSlug: this.projectSlug,
            description: this.description,
            dbType: this.dbType,
            dbConfig: this.dbConfig,
            includeAuth: this.includeAuth,
            models: this.models,
            capitalize,
            formatJsDefault,
            formatPythonDefault,
            formatPhpDefault,
            formatJavaDefault,
            formatCSharpDefault
        };
    }

    async generate() {
        const files = [];

        try {
            switch (this.framework) {
                case 'django':
                    return await this.generateDjango(files);
                case 'fastapi':
                    return await this.generateFastAPI(files);
                case 'spring_boot':
                    return await this.generateSpringBoot(files);
                case 'nest':
                    return await this.generateNestJS(files);
                case 'laravel':
                    return await this.generateLaravel(files);
                case 'aspnet':
                    return await this.generateAspNetCore(files);
                case 'axum':
                    return await this.generateAxum(files);
                case 'express':
                default:
                    return await this.generateExpress(files);
            }
        } catch (err) {
            logger.error({ err }, '[CodeGen] Fatal error during code generation');
            throw err;
        }
    }

    async generateExpress(files) {
        const context = {
            ...this.baseContext(),
            getMongooseType,
            getSequelizeType: (type) => getSequelizeType(type, this.dbType)
        };

        files.push({ path: 'package.json', content: await this.render('package.json.ejs', context) });
        files.push({ path: '.prettierrc', content: await this.render('.prettierrc.ejs', context) });
        files.push({ path: '.env.example', content: await this.render('.env.example.ejs', context) });
        files.push({ path: '.gitignore', content: await this.render('.gitignore.ejs', context) });
        files.push({ path: 'README.md', content: await this.render('README.md.ejs', context) });
        files.push({ path: 'src/config/database.js', content: await this.render('src/config/database.js.ejs', context) });
        files.push({ path: 'src/app.js', content: await this.render('src/app.js.ejs', context) });
        files.push({ path: 'src/server.js', content: await this.render('src/server.js.ejs', context) });

        if (this.includeAuth) {
            files.push({ path: 'src/models/AuthAccount.js', content: await this.render('src/models/authAccount.js.ejs', context) });
            files.push({ path: 'src/middleware/auth.js', content: await this.render('src/middleware/auth.js.ejs', context) });
            files.push({ path: 'src/controllers/authController.js', content: await this.render('src/controllers/authController.js.ejs', context) });
            files.push({ path: 'src/routes/authRoutes.js', content: await this.render('src/routes/authRoutes.js.ejs', context) });
        }

        for (const model of this.models) {
            const modelContext = { ...context, model };
            files.push({
                path: `src/models/${model.pascalName}.js`,
                content: await this.render('src/models/model.js.ejs', modelContext)
            });

            if (model.crud) {
                files.push({
                    path: `src/controllers/${model.camelName}Controller.js`,
                    content: await this.render('src/controllers/controller.js.ejs', modelContext)
                });
                files.push({
                    path: `src/routes/${model.camelName}Routes.js`,
                    content: await this.render('src/routes/route.js.ejs', modelContext)
                });
            }
        }

        return files;
    }

    async generateNestJS(files) {
        const context = {
            ...this.baseContext(),
            getNestJSType,
            getMongooseType,
            getTypeOrmColumnType: (type) => getTypeOrmColumnType(type, this.dbType)
        };

        files.push({ path: 'package.json', content: await this.render('package.json.ejs', context) });
        files.push({ path: 'tsconfig.json', content: await this.render('tsconfig.json.ejs', context) });
        files.push({ path: 'tsconfig.build.json', content: await this.render('tsconfig.build.json.ejs', context) });
        files.push({ path: 'nest-cli.json', content: await this.render('nest-cli.json.ejs', context) });
        files.push({ path: '.prettierrc', content: await this.render('.prettierrc.ejs', context) });
        files.push({ path: '.env.example', content: await this.render('.env.example.ejs', context) });
        files.push({ path: '.gitignore', content: await this.render('.gitignore.ejs', context) });
        files.push({ path: 'README.md', content: await this.render('README.md.ejs', context) });

        files.push({ path: 'src/main.ts', content: await this.render('src/main.ts.ejs', context) });
        files.push({ path: 'src/app.module.ts', content: await this.render('src/app.module.ts.ejs', context) });
        files.push({ path: 'src/app.controller.ts', content: await this.render('src/app.controller.ts.ejs', context) });
        files.push({ path: 'src/app.service.ts', content: await this.render('src/app.service.ts.ejs', context) });

        if (this.includeAuth) {
            files.push({ path: 'src/auth/auth.module.ts', content: await this.render('src/auth/auth.module.ts.ejs', context) });
            files.push({ path: 'src/auth/auth.controller.ts', content: await this.render('src/auth/auth.controller.ts.ejs', context) });
            files.push({ path: 'src/auth/auth.service.ts', content: await this.render('src/auth/auth.service.ts.ejs', context) });
            files.push({ path: 'src/auth/guards/jwt-auth.guard.ts', content: await this.render('src/auth/guards/jwt-auth.guard.ts.ejs', context) });
            files.push({ path: 'src/auth/dto/register.dto.ts', content: await this.render('src/auth/dto/register.dto.ts.ejs', context) });
            files.push({ path: 'src/auth/dto/login.dto.ts', content: await this.render('src/auth/dto/login.dto.ts.ejs', context) });
            if (this.dbType === 'mongodb') {
                files.push({ path: 'src/auth/schemas/auth-account.schema.ts', content: await this.render('src/auth/schemas/auth-account.schema.ts.ejs', context) });
            } else {
                files.push({ path: 'src/auth/entities/auth-account.entity.ts', content: await this.render('src/auth/entities/auth-account.entity.ts.ejs', context) });
            }
        }

        for (const model of this.models) {
            const modelContext = { ...context, model };
            const modulePath = `src/modules/${model.kebabName}`;

            files.push({
                path: `${modulePath}/${model.kebabName}.module.ts`,
                content: await this.render('src/modules/module.module.ts.ejs', modelContext)
            });
            files.push({
                path: `${modulePath}/${model.kebabName}.service.ts`,
                content: await this.render('src/modules/service.service.ts.ejs', modelContext)
            });

            if (model.crud) {
                files.push({
                    path: `${modulePath}/${model.kebabName}.controller.ts`,
                    content: await this.render('src/modules/controller.controller.ts.ejs', modelContext)
                });
            }

            files.push({
                path: `${modulePath}/dto/create-${model.kebabName}.dto.ts`,
                content: await this.render('src/modules/dto/create.dto.ts.ejs', modelContext)
            });
            files.push({
                path: `${modulePath}/dto/update-${model.kebabName}.dto.ts`,
                content: await this.render('src/modules/dto/update.dto.ts.ejs', modelContext)
            });

            if (this.dbType === 'mongodb') {
                files.push({
                    path: `${modulePath}/schemas/${model.kebabName}.schema.ts`,
                    content: await this.render('src/modules/schemas/schema.schema.ts.ejs', modelContext)
                });
            } else {
                files.push({
                    path: `${modulePath}/entities/${model.kebabName}.entity.ts`,
                    content: await this.render('src/modules/entities/entity.entity.ts.ejs', modelContext)
                });
            }
        }

        return files;
    }

    async generateDjango(files) {
        const pyProjectName = sanitizeIdentifier(this.projectSlug.replace(/-/g, '_'), 'project').toLowerCase();
        const djangoModels = this.models.map((model) => ({
            ...model,
            crud: model.explicitCrud !== false
        }));

        const context = {
            ...this.baseContext(),
            projectName: pyProjectName,
            dbName: `${pyProjectName}_db`,
            useDRF: this.useDRF,
            models: djangoModels,
            crudModels: djangoModels.filter((m) => m.crud),
            buildDjangoField
        };

        files.push({ path: 'manage.py', content: await this.render('manage.py.ejs', context) });
        files.push({ path: 'requirements.txt', content: await this.render('requirements.txt.ejs', context) });
        files.push({ path: '.env.example', content: await this.render('.env.example.ejs', context) });
        files.push({ path: '.gitignore', content: await this.render('.gitignore.ejs', context) });
        files.push({ path: 'README.md', content: await this.render('README.md.ejs', context) });

        files.push({ path: `${pyProjectName}/__init__.py`, content: '' });
        files.push({ path: `${pyProjectName}/settings.py`, content: await this.render('project/settings.py.ejs', context) });
        files.push({ path: `${pyProjectName}/urls.py`, content: await this.render('project/urls.py.ejs', context) });
        files.push({ path: `${pyProjectName}/wsgi.py`, content: await this.render('project/wsgi.py.ejs', context) });
        files.push({ path: `${pyProjectName}/asgi.py`, content: await this.render('project/asgi.py.ejs', context) });

        if (this.dbType === 'mongodb') {
            files.push({ path: `${pyProjectName}/apps.py`, content: await this.render('project/apps.py.ejs', context) });
        }

        const appName = 'core';
        files.push({ path: `${appName}/__init__.py`, content: '' });
        files.push({ path: `${appName}/apps.py`, content: await this.render('app/apps.py.ejs', context) });
        files.push({ path: `${appName}/migrations/__init__.py`, content: '' });
        files.push({ path: `${appName}/models.py`, content: await this.render('app/models.py.ejs', context) });
        files.push({ path: `${appName}/admin.py`, content: await this.render('app/admin.py.ejs', context) });
        files.push({ path: `${appName}/views.py`, content: await this.render('app/views.py.ejs', context) });
        files.push({ path: `${appName}/urls.py`, content: await this.render('app/urls.py.ejs', context) });

        if (this.includeAuth) {
            files.push({ path: `${appName}/auth.py`, content: await this.render('app/auth.py.ejs', context) });
        }

        if (this.useDRF) {
            files.push({ path: `${appName}/serializers.py`, content: await this.render('app/serializers.py.ejs', context) });
        }

        return files;
    }

    async generateFastAPI(files) {
        const dbName = this.projectSlug.replace(/-/g, '_');
        const context = {
            ...this.baseContext(),
            dbName,
            crudModels: this.models.filter((m) => m.crud),
            getPydanticType,
            getSqlAlchemyType
        };

        files.push({ path: 'requirements.txt', content: await this.render('requirements.txt.ejs', context) });
        files.push({ path: '.env.example', content: await this.render('.env.example.ejs', context) });
        files.push({ path: '.gitignore', content: await this.render('.gitignore.ejs', context) });
        files.push({ path: 'README.md', content: await this.render('README.md.ejs', context) });

        files.push({ path: 'app/__init__.py', content: '' });
        files.push({ path: 'app/config.py', content: await this.render('app/config.py.ejs', context) });
        files.push({ path: 'app/database.py', content: await this.render('app/database.py.ejs', context) });
        files.push({ path: 'app/models.py', content: await this.render('app/models.py.ejs', context) });
        files.push({ path: 'app/schemas.py', content: await this.render('app/schemas.py.ejs', context) });
        files.push({ path: 'app/routers/__init__.py', content: '' });
        files.push({ path: 'app/main.py', content: await this.render('app/main.py.ejs', context) });

        if (this.includeAuth) {
            files.push({ path: 'app/auth.py', content: await this.render('app/auth.py.ejs', context) });
            files.push({ path: 'app/routers/auth.py', content: await this.render('app/routers/auth.py.ejs', context) });
        }

        for (const model of context.crudModels) {
            files.push({
                path: `app/routers/${model.snakeName}.py`,
                content: await this.render('app/routers/router.py.ejs', { ...context, model })
            });
        }

        return files;
    }

    async generateSpringBoot(files) {
        const packageName = this.projectSlug.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'app';
        const safePackage = /^[0-9]/.test(packageName) ? `app${packageName}` : packageName;
        const appClassName = `${toPascalCase(this.projectSlug)}Application`;
        const dbName = this.projectSlug.replace(/-/g, '_');

        const context = {
            ...this.baseContext(),
            projectName: this.projectSlug,
            packageName: safePackage,
            className: appClassName,
            dbName,
            getJavaType
        };

        files.push({ path: 'pom.xml', content: await this.render('pom.xml.ejs', context) });
        files.push({ path: 'src/main/resources/application.properties', content: await this.render('application.properties.ejs', context) });
        files.push({ path: '.env.example', content: await this.render('.env.example.ejs', context) });
        files.push({ path: '.gitignore', content: await this.render('.gitignore.ejs', context) });
        files.push({ path: 'README.md', content: await this.render('README.md.ejs', context) });

        const packagePath = `src/main/java/com/example/${safePackage}`;
        files.push({ path: `${packagePath}/${appClassName}.java`, content: await this.render('MainApplication.java.ejs', context) });
        files.push({ path: `${packagePath}/exception/ResourceNotFoundException.java`, content: await this.render('ResourceNotFoundException.java.ejs', context) });
        files.push({ path: `${packagePath}/exception/GlobalExceptionHandler.java`, content: await this.render('GlobalExceptionHandler.java.ejs', context) });

        if (this.includeAuth) {
            files.push({ path: `${packagePath}/model/AuthAccount.java`, content: await this.render('AuthAccount.java.ejs', context) });
            files.push({ path: `${packagePath}/repository/AuthAccountRepository.java`, content: await this.render('AuthAccountRepository.java.ejs', context) });
            files.push({ path: `${packagePath}/security/JwtService.java`, content: await this.render('JwtService.java.ejs', context) });
            files.push({ path: `${packagePath}/security/JwtAuthenticationFilter.java`, content: await this.render('JwtAuthenticationFilter.java.ejs', context) });
            files.push({ path: `${packagePath}/security/SecurityConfig.java`, content: await this.render('SecurityConfig.java.ejs', context) });
            files.push({ path: `${packagePath}/controller/AuthController.java`, content: await this.render('AuthController.java.ejs', context) });
        }

        for (const model of this.models) {
            const modelContext = { ...context, model };
            files.push({
                path: `${packagePath}/model/${model.pascalName}.java`,
                content: await this.render('model.java.ejs', modelContext)
            });
            files.push({
                path: `${packagePath}/repository/${model.pascalName}Repository.java`,
                content: await this.render('repository.java.ejs', modelContext)
            });
            files.push({
                path: `${packagePath}/service/${model.pascalName}Service.java`,
                content: await this.render('service.java.ejs', modelContext)
            });
            if (model.crud) {
                files.push({
                    path: `${packagePath}/controller/${model.pascalName}Controller.java`,
                    content: await this.render('controller.java.ejs', modelContext)
                });
            }
        }

        return files;
    }

    async generateLaravel(files) {
        const dbName = this.projectSlug.replace(/-/g, '_');
        const context = {
            ...this.baseContext(),
            dbName,
            getLaravelFieldType,
            getLaravelValidationType,
            getLaravelCastType
        };

        files.push({ path: 'composer.json', content: await this.render('composer.json.ejs', context) });
        files.push({ path: '.env.example', content: await this.render('.env.example.ejs', context) });
        files.push({ path: '.gitignore', content: await this.render('.gitignore.ejs', context) });
        files.push({ path: 'README.md', content: await this.render('README.md.ejs', context) });
        files.push({ path: 'artisan', content: await this.render('artisan', context) });
        files.push({ path: 'public/index.php', content: await this.render('public/index.php', context) });
        files.push({ path: 'bootstrap/app.php', content: await this.render('bootstrap/app.php', context) });
        files.push({ path: 'config/database.php', content: await this.render('config/database.php.ejs', context) });
        files.push({ path: 'routes/api.php', content: await this.render('routes/api.php.ejs', context) });
        files.push({ path: 'routes/web.php', content: await this.render('routes/web.php.ejs', context) });
        files.push({ path: 'routes/console.php', content: await this.render('routes/console.php', context) });
        files.push({ path: 'app/Http/Controllers/Controller.php', content: await this.render('app/Http/Controllers/Controller.php.ejs', context) });

        if (this.includeAuth) {
            files.push({ path: 'app/Models/AuthAccount.php', content: await this.render('app/Models/AuthAccount.php.ejs', context) });
            files.push({ path: 'app/Http/Middleware/JwtAuthenticate.php', content: await this.render('app/Http/Middleware/JwtAuthenticate.php.ejs', context) });
            files.push({ path: 'app/Http/Controllers/AuthController.php', content: await this.render('app/Http/Controllers/AuthController.php.ejs', context) });
            if (this.dbType !== 'mongodb') {
                files.push({ path: 'database/migrations/2026_01_01_000000_create_auth_accounts_table.php', content: await this.render('database/migrations/auth_accounts_migration.php.ejs', context) });
            }
        }

        this.models.forEach((model, idx) => {
            model._migrationSeq = String(idx + 1).padStart(6, '0');
        });

        for (const model of this.models) {
            const modelContext = { ...context, model };
            files.push({
                path: `app/Models/${model.pascalName}.php`,
                content: await this.render('app/Models/Model.php.ejs', modelContext)
            });

            if (model.crud) {
                files.push({
                    path: `app/Http/Controllers/${model.pascalName}Controller.php`,
                    content: await this.render('app/Http/Controllers/ModelController.php.ejs', modelContext)
                });
            }

            if (this.dbType !== 'mongodb') {
                files.push({
                    path: `database/migrations/2026_01_01_${model._migrationSeq}_create_${model.pluralSnake}_table.php`,
                    content: await this.render('database/migrations/migration.php.ejs', modelContext)
                });
            }
        }

        return files;
    }

    async generateAspNetCore(files) {
        const rawNamespace = toPascalCase(this.projectSlug);
        const namespace = /^[0-9]/.test(rawNamespace) ? `App${rawNamespace}` : rawNamespace;
        const dbName = this.projectSlug.replace(/-/g, '_');

        const context = {
            ...this.baseContext(),
            projectName: this.projectSlug,
            namespace,
            dbName,
            getCSharpType
        };

        files.push({ path: `${this.projectSlug}.csproj`, content: await this.render('csproj.ejs', context) });
        files.push({ path: 'Program.cs', content: await this.render('Program.cs.ejs', context) });
        files.push({ path: 'appsettings.json', content: await this.render('appsettings.json.ejs', context) });
        files.push({ path: 'appsettings.Development.json', content: await this.render('appsettings.Development.json.ejs', context) });
        files.push({ path: '.gitignore', content: await this.render('.gitignore.ejs', context) });
        files.push({ path: 'README.md', content: await this.render('README.md.ejs', context) });

        if (this.dbType !== 'mongodb') {
            files.push({
                path: 'Data/ApplicationDbContext.cs',
                content: await this.render('Data/ApplicationDbContext.cs.ejs', context)
            });
        }

        if (this.includeAuth) {
            files.push({ path: 'Models/AuthAccount.cs', content: await this.render('Models/AuthAccount.cs.ejs', context) });
            files.push({ path: 'Services/JwtTokenService.cs', content: await this.render('Services/JwtTokenService.cs.ejs', context) });
            files.push({ path: 'Controllers/AuthController.cs', content: await this.render('Controllers/AuthController.cs.ejs', context) });
        }

        for (const model of this.models) {
            const modelContext = { ...context, model };
            files.push({
                path: `Models/${model.pascalName}.cs`,
                content: await this.render('Models/Model.cs.ejs', modelContext)
            });

            if (model.crud) {
                files.push({
                    path: `Controllers/${model.pascalName}Controller.cs`,
                    content: await this.render('Controllers/Controller.cs.ejs', modelContext)
                });
            }
        }

        return files;
    }

    async generateAxum(files) {
        const crateName = sanitizeIdentifier(this.projectSlug.replace(/-/g, '_'), 'app').toLowerCase();
        const dbName = crateName;
        const crudModels = this.models.filter((m) => m.crud);

        const context = {
            ...this.baseContext(),
            crateName,
            dbName,
            crudModels,
            getRustType,
            getSqlColumnType: (type) => getSqlColumnType(type, this.dbType)
        };

        files.push({ path: 'Cargo.toml', content: await this.render('Cargo.toml.ejs', context) });
        files.push({ path: '.env.example', content: await this.render('.env.example.ejs', context) });
        files.push({ path: '.gitignore', content: await this.render('.gitignore.ejs', context) });
        files.push({ path: 'README.md', content: await this.render('README.md.ejs', context) });

        if (this.dbType !== 'mongodb') {
            files.push({ path: 'migrations/0001_init.sql', content: await this.render('migrations/0001_init.sql.ejs', context) });
        }

        files.push({ path: 'src/config.rs', content: await this.render('src/config.rs.ejs', context) });
        files.push({ path: 'src/error.rs', content: await this.render('src/error.rs.ejs', context) });
        files.push({ path: 'src/state.rs', content: await this.render('src/state.rs.ejs', context) });
        files.push({ path: 'src/models/mod.rs', content: await this.render('src/models/mod.rs.ejs', context) });
        files.push({ path: 'src/handlers/mod.rs', content: await this.render('src/handlers/mod.rs.ejs', context) });
        files.push({ path: 'src/main.rs', content: await this.render('src/main.rs.ejs', context) });

        if (this.includeAuth) {
            files.push({ path: 'src/auth.rs', content: await this.render('src/auth.rs.ejs', context) });
        }

        for (const model of this.models) {
            files.push({
                path: `src/models/${model.snakeName}.rs`,
                content: await this.render('src/models/model.rs.ejs', { ...context, model })
            });
        }

        for (const model of crudModels) {
            files.push({
                path: `src/handlers/${model.snakeName}.rs`,
                content: await this.render('src/handlers/handler.rs.ejs', { ...context, model })
            });
        }

        return files;
    }
}

module.exports = CodeGenerator;
