const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Project = require('../models/Project');
const User = require('../models/User');
const CodeGenerator = require('../services/CodeGenerator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const logger = require('../utils/logger');
const { aiEditSchema, aiProjectSchema } = require('../validation/schemas');
const {
    todayKey,
    formatQuota,
    buildProjectContext,
    parseProjectAiResponse
} = require('../utils/aiHelpers');

let genAI = null;

const getModel = (modelOptions = {}) => {
    if (!genAI) {
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }
    return genAI.getGenerativeModel({ model: 'gemini-2.5-flash', ...modelOptions });
};

const isOwner = (project, userId) =>
    Boolean(project.owner) && project.owner.toString() === userId;

const checkAndReserveQuota = async (userId) => {
    const user = await User.findById(userId).select('aiUsage');
    if (!user) return { allowed: false, usage: formatQuota(null) };

    const quota = formatQuota(user.aiUsage);
    if (quota.remaining <= 0) {
        return { allowed: false, usage: quota };
    }

    return { allowed: true, user, usage: quota };
};

const recordQuotaUse = async (user) => {
    const today = todayKey();
    const nextCount = user.aiUsage?.date === today ? Number(user.aiUsage.count || 0) + 1 : 1;
    user.aiUsage = { date: today, count: nextCount };
    await user.save();
    return formatQuota(user.aiUsage);
};

router.get('/usage', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('aiUsage');
        res.json(formatQuota(user?.aiUsage));
    } catch (err) {
        logger.error({ err }, 'Failed to load AI usage');
        res.status(500).json({ msg: 'Could not load AI usage' });
    }
});

router.post('/edit', auth, validate(aiEditSchema), async (req, res) => {
    try {
        const { currentCode, userInstruction, fileContext, language } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            return res.status(503).json({ msg: 'AI editing is not configured on this server' });
        }

        const quotaCheck = await checkAndReserveQuota(req.user.id);
        if (!quotaCheck.allowed) {
            return res.status(429).json({
                msg: 'Daily AI request quota reached. Try again tomorrow.',
                usage: quotaCheck.usage
            });
        }

        const model = getModel();

        const prompt = `
        You are an expert coding assistant specializing in ${language || 'software development'}.
        Your task is to modify the provided code according to the user's instruction.

        CONTEXT:
        File: ${fileContext || 'Unknown File'}
        Language: ${language || 'Unknown'}

        USER INSTRUCTION:
        "${userInstruction}"

        CURRENT CODE:
        \`\`\`
        ${currentCode}
        \`\`\`

        RESPONSE GUIDELINES:
        1. Return ONLY the updated code.
        2. Do NOT include markdown backticks (e.g. \`\`\`javascript).
        3. Do NOT include any conversational text, explanations, or comments before/after the code.
        4. If the instruction is impossible or unclear, return the original code with a comment explaining why at the top.
        5. Preserve the original indentation and style as much as possible.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();

        text = text.replace(/^```[a-z]*\n/i, '').replace(/\n```$/, '');

        const usage = await recordQuotaUse(quotaCheck.user);
        res.json({ updatedCode: text, usage });
    } catch (err) {
        logger.error({ err }, 'AI edit failed');
        res.status(500).json({ msg: 'Server Error' });
    }
});

router.post('/project', auth, validate(aiProjectSchema), async (req, res) => {
    try {
        const { projectId, instruction, files: clientFiles } = req.body;

        const project = await Project.findById(projectId).select('-versions');
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        if (!isOwner(project, req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(503).json({ msg: 'AI editing is not configured on this server' });
        }

        const quotaCheck = await checkAndReserveQuota(req.user.id);
        if (!quotaCheck.allowed) {
            return res.status(429).json({
                msg: 'Daily AI request quota reached. Try again tomorrow.',
                usage: quotaCheck.usage
            });
        }

        const sourceFiles = Array.isArray(clientFiles) && clientFiles.length > 0
            ? clientFiles
            : await new CodeGenerator(project).generate();

        const context = buildProjectContext(project, sourceFiles);
        const model = getModel({
            generationConfig: { responseMimeType: 'application/json' }
        });

        const prompt = `
You are a senior backend architect iterating on an entire generated repository.
Apply the user's requested feature or refactor coherently across all affected files.

PROJECT MANIFEST:
${context.manifest}

ALL FILE PATHS:
${context.fileList}

FILE CONTENTS:
${context.snippets}

USER INSTRUCTION:
"${instruction}"

Return STRICT JSON matching this schema and nothing else:
{
  "summary": "One concise sentence describing the changes made",
  "changes": [
    {
      "path": "relative/path/to/file.ext",
      "action": "create" | "update" | "delete",
      "reason": "Short reason for this file change",
      "content": "Complete file contents (required for create and update; omit for delete)"
    }
  ]
}

RULES:
1. Only include files that actually need to be created, updated, or deleted.
2. For "update" and "create", provide the COMPLETE file content (never diffs or placeholders like "// rest unchanged").
3. Keep relative paths clean (no leading slash, no "..", never write ".env" secrets; ".env.example" is fine).
4. Keep existing dependencies, style, and framework conventions consistent.
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const parsed = parseProjectAiResponse(response.text());

        if (parsed.changes.length === 0) {
            return res.status(422).json({
                msg: 'AI did not return any applicable file changes. Try rephrasing your instruction.'
            });
        }

        const usage = await recordQuotaUse(quotaCheck.user);
        res.json({
            summary: parsed.summary,
            changes: parsed.changes,
            usage
        });
    } catch (err) {
        logger.error({ err }, 'Project AI iteration failed');
        res.status(500).json({ msg: 'Could not apply project-level AI changes' });
    }
});

module.exports = router;
