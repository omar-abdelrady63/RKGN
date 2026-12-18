const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
        const issues = result.error.issues;
        const first = issues[0];
        const label = first.path.length ? `${first.path.join('.')}: ` : '';
        const message = `${label}${first.message}`;

        return res.status(400).json({
            msg: message,
            message,
            errors: issues.map((issue) => ({
                path: issue.path,
                message: issue.message
            }))
        });
    }

    req.body = result.data;
    next();
};

module.exports = validate;
