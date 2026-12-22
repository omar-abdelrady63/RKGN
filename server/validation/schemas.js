const { z } = require('zod');

const email = z.string().trim().toLowerCase().pipe(z.email());

const password = z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters');

const registerSchema = z.object({
    username: z.string().trim().min(3, 'Username must be at least 3 characters').max(30, 'Username must be at most 30 characters'),
    email,
    password
});

const loginSchema = z.object({
    email,
    password: z.string().min(1, 'Password is required').max(72)
});

const verifyEmailSchema = z.object({
    email,
    code: z.coerce.string().regex(/^\d{6}$/, 'Verification code must be 6 digits')
});

const emailOnlySchema = z.object({ email });

const resetPasswordSchema = z.object({ password });

const oauthExchangeSchema = z.object({
    token: z.string().min(1, 'Token is required')
});

const fieldSchema = z.object({
    name: z.string().min(1).max(50),
    type: z.string().min(1).max(50),
    required: z.boolean().optional(),
    unique: z.boolean().optional(),
    default: z.any().optional()
});

const modelSchema = z.object({
    name: z.string().min(1).max(50),
    crud: z.boolean().optional(),
    fields: z.array(fieldSchema).max(100).optional()
});

const databaseSchema = z.object({
    type: z.enum(['mongodb', 'postgresql', 'mysql']),
    config: z.record(z.string(), z.any()).optional()
});

const baseProjectSchema = z.object({
    projectName: z.string().trim().min(1, 'Project name is required').max(100),
    projectSlug: z.string().max(100).optional(),
    description: z.string().max(5000).optional(),
    language: z.enum(['javascript', 'python', 'java', 'typescript', 'php', 'csharp', 'rust']).optional(),
    framework: z.enum(['express', 'django', 'fastapi', 'spring_boot', 'nest', 'laravel', 'aspnet', 'axum']).optional(),
    useDRF: z.boolean().optional(),
    includeAuth: z.boolean().optional(),
    database: databaseSchema.optional(),
    models: z.array(modelSchema).max(50).optional(),
    modules: z.array(z.object({
        name: z.string().min(1).max(50),
        config: z.any().optional()
    })).max(50).optional()
});

const projectCreateSchema = baseProjectSchema;
const projectUpdateSchema = baseProjectSchema.partial();

const aiEditSchema = z.object({
    currentCode: z.string().min(1, 'Code is required').max(100000, 'Code exceeds the 100000 character limit'),
    userInstruction: z.string().trim().min(1, 'Instruction is required').max(2000, 'Instruction exceeds the 2000 character limit'),
    fileContext: z.string().max(500).optional(),
    language: z.string().max(50).optional()
});

const aiProjectFileSchema = z.object({
    path: z.string().trim().min(1).max(300),
    content: z.string().max(200000)
});

const aiProjectSchema = z.object({
    projectId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid project ID'),
    instruction: z.string().trim().min(3, 'Instruction is required').max(2000),
    files: z.array(aiProjectFileSchema).max(200).optional()
});

const shareCreateSchema = z.object({
    expiresInHours: z.coerce.number().int().min(1).max(720).optional()
});

const versionCreateSchema = z.object({
    label: z.string().trim().max(80).optional(),
    note: z.string().trim().max(500).optional()
});

const githubTokenSchema = z.object({
    token: z.string().trim().min(20, 'That does not look like a GitHub token').max(255)
});

const githubExportSchema = z.object({
    projectId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid project ID'),
    repoName: z.string()
        .trim()
        .min(1, 'Repository name is required')
        .max(100)
        .regex(/^[A-Za-z0-9._-]+$/, 'Use letters, numbers, dots, dashes or underscores'),
    description: z.string().trim().max(350).optional(),
    private: z.boolean().optional(),
    files: z.array(aiProjectFileSchema).max(200).optional()
});

const githubSyncSchema = z.object({
    projectId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid project ID'),
    repoName: z.string()
        .trim()
        .min(1, 'Repository name is required')
        .max(201)
        .regex(/^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)?$/, 'Enter a repository name or owner/repo')
        .refine(
            (val) => val.split('/').every((part) => part !== '.' && part !== '..'),
            'Invalid repository name'
        )
        .optional(),
    commitMessage: z.string().trim().min(1, 'Commit message is required').max(200).optional(),
    branch: z.string().trim().min(1).max(100).regex(/^[A-Za-z0-9._/-]+$/, 'Invalid branch name').optional(),
    files: z.array(aiProjectFileSchema).max(200).optional()
});

module.exports = {
    registerSchema,
    loginSchema,
    verifyEmailSchema,
    emailOnlySchema,
    resetPasswordSchema,
    oauthExchangeSchema,
    projectCreateSchema,
    projectUpdateSchema,
    aiEditSchema,
    aiProjectSchema,
    shareCreateSchema,
    versionCreateSchema,
    githubTokenSchema,
    githubExportSchema,
    githubSyncSchema
};
