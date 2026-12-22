const MAX_CHANGES = 25;
const MAX_CHANGE_CONTENT = 200000;
const MAX_CONTEXT_CHARS = 160000;

const todayKey = (now = new Date()) => now.toISOString().slice(0, 10);

const nextResetIso = (now = new Date()) => {
    const next = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + 1,
        0, 0, 0, 0
    ));
    return next.toISOString();
};

const getDailyLimit = () => {
    const parsed = Number.parseInt(process.env.AI_DAILY_LIMIT || '50', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 50;
};

const formatQuota = (aiUsage, now = new Date()) => {
    const limit = getDailyLimit();
    const today = todayKey(now);
    const used = aiUsage?.date === today ? Number(aiUsage.count || 0) : 0;

    return {
        used,
        limit,
        remaining: Math.max(0, limit - used),
        resetsAt: nextResetIso(now),
        configured: Boolean(process.env.GEMINI_API_KEY)
    };
};

const sanitizeRelativePath = (rawPath) => {
    const normalized = String(rawPath || '')
        .trim()
        .replace(/\\/g, '/')
        .replace(/^\.\//, '')
        .replace(/^\/+/, '');

    if (!normalized || normalized.length > 300) return null;
    if (normalized.includes('..') || normalized.startsWith('.git/') || normalized === '.git') return null;

    const base = normalized.split('/').pop().toLowerCase();
    if ((base === '.env' || base.startsWith('.env.')) && base !== '.env.example') {
        return null;
    }

    return normalized;
};

const buildProjectContext = (project, files) => {
    const fileList = files.map((file) => `- ${file.path}`).join('\n');
    let remainingBudget = MAX_CONTEXT_CHARS;
    const snippets = [];

    for (const file of files) {
        if (remainingBudget <= 0) break;
        const content = String(file.content ?? '');
        const slice = content.length > 18000 ? `${content.slice(0, 18000)}\n/* ...truncated... */` : content;
        const block = `### FILE: ${file.path}\n\`\`\`\n${slice}\n\`\`\``;
        if (block.length <= remainingBudget) {
            snippets.push(block);
            remainingBudget -= block.length;
        }
    }

    return {
        manifest: JSON.stringify({
            projectName: project.projectName,
            language: project.language,
            framework: project.framework,
            useDRF: project.useDRF,
            includeAuth: Boolean(project.includeAuth),
            database: project.database?.type,
            models: (project.models || []).map((m) => ({
                name: m.name,
                crud: m.crud,
                fields: (m.fields || []).map((f) => `${f.name}:${f.type}${f.required ? '!' : ''}`)
            }))
        }, null, 2),
        fileList,
        snippets: snippets.join('\n\n')
    };
};

const extractJsonObject = (rawText) => {
    const trimmed = String(rawText || '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

    try {
        return JSON.parse(trimmed);
    } catch {
        const start = trimmed.indexOf('{');
        const end = trimmed.lastIndexOf('}');
        if (start !== -1 && end > start) {
            return JSON.parse(trimmed.slice(start, end + 1));
        }
        throw new Error('AI response did not contain valid JSON');
    }
};

const parseProjectAiResponse = (rawText) => {
    const parsed = extractJsonObject(rawText);
    const summary = typeof parsed?.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim().slice(0, 500)
        : 'Generated project updates';

    const rawChanges = Array.isArray(parsed?.changes) ? parsed.changes : [];
    const seen = new Set();
    const changes = [];

    for (const item of rawChanges) {
        if (changes.length >= MAX_CHANGES) break;
        const action = item?.action;
        if (action !== 'create' && action !== 'update' && action !== 'delete') continue;

        const cleanPath = sanitizeRelativePath(item?.path);
        if (!cleanPath || seen.has(cleanPath)) continue;

        const reason = typeof item?.reason === 'string' ? item.reason.trim().slice(0, 300) : '';

        if (action === 'delete') {
            seen.add(cleanPath);
            changes.push({ path: cleanPath, action, reason });
            continue;
        }

        if (typeof item?.content !== 'string' || item.content.length > MAX_CHANGE_CONTENT) {
            continue;
        }

        seen.add(cleanPath);
        changes.push({
            path: cleanPath,
            action,
            reason,
            content: item.content
        });
    }

    return { summary, changes };
};

module.exports = {
    todayKey,
    getDailyLimit,
    formatQuota,
    sanitizeRelativePath,
    buildProjectContext,
    parseProjectAiResponse
};
