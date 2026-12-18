const express = require('express');
const router = express.Router();
const { searchTemplates, TEMPLATES } = require('../data/templates');

// Public catalogue: browsing templates is part of the landing experience and
// does not expose any user data.
router.get('/', (req, res) => {
    const templates = searchTemplates({
        q: req.query.q,
        framework: req.query.framework,
        database: req.query.database
    });

    res.json({
        templates,
        total: templates.length,
        filters: {
            frameworks: [...new Set(TEMPLATES.map((t) => t.framework))],
            databases: [...new Set(TEMPLATES.map((t) => t.database.type))]
        }
    });
});

router.get('/:id', (req, res) => {
    const template = TEMPLATES.find((entry) => entry.id === req.params.id);
    if (!template) {
        return res.status(404).json({ message: 'Template not found' });
    }

    res.json({ template: searchTemplates().find((entry) => entry.id === req.params.id) });
});

module.exports = router;
