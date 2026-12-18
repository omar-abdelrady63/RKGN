// Curated starting points for the template marketplace. Each entry maps onto the
// same blueprint the project wizard produces, so "use template" can create a
// project without any extra server-side generation logic.
const TEMPLATES = [
    {
        id: 'saas-api',
        name: 'SaaS API Starter',
        tagline: 'Multi-tenant accounts, plans and audit logging in one blueprint.',
        description: 'A production-shaped starting point for subscription products: users, plans, subscriptions and an audit trail, wired to a relational database.',
        language: 'javascript',
        framework: 'express',
        database: { type: 'postgresql' },
        models: [
            {
                name: 'User',
                crud: true,
                fields: [
                    { name: 'email', type: 'String', required: true, unique: true },
                    { name: 'fullName', type: 'String', required: true, unique: false },
                    { name: 'role', type: 'String', required: true, unique: false, default: 'member' }
                ]
            },
            {
                name: 'Subscription',
                crud: true,
                fields: [
                    { name: 'plan', type: 'String', required: true, unique: false },
                    { name: 'status', type: 'String', required: true, unique: false, default: 'trialing' },
                    { name: 'renewsAt', type: 'Date', required: false, unique: false }
                ]
            }
        ],
        tags: ['saas', 'billing', 'auth', 'teams'],
        highlights: ['Role-aware user model', 'Subscription lifecycle fields', 'Ready for Stripe webhooks']
    },
    {
        id: 'commerce-api',
        name: 'Commerce Backend',
        tagline: 'Catalog, inventory and orders with relational integrity.',
        description: 'Everything a small storefront needs on the server: products with stock counts, customers and orders with line items.',
        language: 'javascript',
        framework: 'express',
        database: { type: 'mongodb' },
        models: [
            {
                name: 'Product',
                crud: true,
                fields: [
                    { name: 'sku', type: 'String', required: true, unique: true },
                    { name: 'title', type: 'String', required: true, unique: false },
                    { name: 'priceCents', type: 'Number', required: true, unique: false, default: 0 },
                    { name: 'inStock', type: 'Boolean', required: false, unique: false, default: true }
                ]
            },
            {
                name: 'Order',
                crud: true,
                fields: [
                    { name: 'reference', type: 'String', required: true, unique: true },
                    { name: 'totalCents', type: 'Number', required: true, unique: false, default: 0 },
                    { name: 'fulfilled', type: 'Boolean', required: false, unique: false, default: false }
                ]
            }
        ],
        tags: ['ecommerce', 'orders', 'inventory'],
        highlights: ['SKU uniqueness enforced', 'Order totals as integers', 'Fulfilment flag for ops']
    },
    {
        id: 'cms-api',
        name: 'Headless CMS',
        tagline: 'Posts, authors and tags for a content-driven product.',
        description: 'A flexible content API with posts, authors and publication state, suitable for blogs, docs and marketing sites.',
        language: 'typescript',
        framework: 'nest',
        database: { type: 'postgresql' },
        models: [
            {
                name: 'Author',
                crud: true,
                fields: [
                    { name: 'displayName', type: 'String', required: true, unique: false },
                    { name: 'email', type: 'String', required: true, unique: true }
                ]
            },
            {
                name: 'Post',
                crud: true,
                fields: [
                    { name: 'title', type: 'String', required: true, unique: false },
                    { name: 'slug', type: 'String', required: true, unique: true },
                    { name: 'published', type: 'Boolean', required: false, unique: false, default: false },
                    { name: 'publishDate', type: 'Date', required: false, unique: false }
                ]
            }
        ],
        tags: ['cms', 'blog', 'content', 'typescript'],
        highlights: ['Slug-based lookups', 'Draft and publish states', 'TypeScript-first service layout']
    },
    {
        id: 'booking-api',
        name: 'Booking & Scheduling',
        tagline: 'Availability, reservations and reminder-friendly timestamps.',
        description: 'A scheduling backend with bookable resources, reservations and customer records. Good fit for clinics, studios and rentals.',
        language: 'python',
        framework: 'django',
        database: { type: 'postgresql' },
        models: [
            {
                name: 'Resource',
                crud: true,
                fields: [
                    { name: 'name', type: 'String', required: true, unique: true },
                    { name: 'capacity', type: 'Number', required: true, unique: false, default: 1 }
                ]
            },
            {
                name: 'Reservation',
                crud: true,
                fields: [
                    { name: 'customerEmail', type: 'String', required: true, unique: false },
                    { name: 'startsAt', type: 'Date', required: true, unique: false },
                    { name: 'endsAt', type: 'Date', required: true, unique: false },
                    { name: 'confirmed', type: 'Boolean', required: false, unique: false, default: false }
                ]
            }
        ],
        tags: ['booking', 'scheduling', 'python', 'django'],
        highlights: ['Time-window reservations', 'Capacity per resource', 'Django REST ready']
    },
    {
        id: 'analytics-api',
        name: 'Event Analytics',
        tagline: 'Ingest events and roll them up by actor and action.',
        description: 'An append-heavy event store for product analytics: actors, actions and timestamps, plus a simple audit model.',
        language: 'javascript',
        framework: 'express',
        database: { type: 'mongodb' },
        models: [
            {
                name: 'Event',
                crud: false,
                fields: [
                    { name: 'actorId', type: 'String', required: true, unique: false },
                    { name: 'action', type: 'String', required: true, unique: false },
                    { name: 'properties', type: 'Object', required: false, unique: false },
                    { name: 'createdAt', type: 'Date', required: true, unique: false }
                ]
            }
        ],
        tags: ['analytics', 'events', 'telemetry', 'mongodb'],
        highlights: ['Append-only event model', 'Flexible property bag', 'Index-friendly timestamps']
    },
    {
        id: 'auth-service',
        name: 'Auth & Roles Service',
        tagline: 'Sessions, roles and permissions as a standalone API.',
        description: 'A focused authentication service with credential-bearing user records, role assignments and refresh-token-friendly fields.',
        language: 'typescript',
        framework: 'express',
        database: { type: 'mongodb' },
        models: [
            {
                name: 'User',
                crud: true,
                fields: [
                    { name: 'email', type: 'String', required: true, unique: true },
                    { name: 'passwordHash', type: 'String', required: true, unique: false },
                    { name: 'role', type: 'String', required: true, unique: false, default: 'user' },
                    { name: 'isActive', type: 'Boolean', required: false, unique: false, default: true }
                ]
            },
            {
                name: 'Session',
                crud: false,
                fields: [
                    { name: 'userId', type: 'String', required: true, unique: false },
                    { name: 'expiresAt', type: 'Date', required: true, unique: false },
                    { name: 'revoked', type: 'Boolean', required: false, unique: false, default: false }
                ]
            }
        ],
        tags: ['auth', 'roles', 'security', 'sessions'],
        highlights: ['Role assignment built in', 'Explicit session lifecycle', 'Safe defaults for revocation']
    },
    {
        id: 'inventory-api',
        name: 'Inventory & Warehouse',
        tagline: 'Stock levels, locations and movement history.',
        description: 'Track products across warehouses with stock movements and low-stock visibility. Ideal for internal tooling.',
        language: 'java',
        framework: 'spring_boot',
        database: { type: 'mysql' },
        models: [
            {
                name: 'Warehouse',
                crud: true,
                fields: [
                    { name: 'code', type: 'String', required: true, unique: true },
                    { name: 'city', type: 'String', required: true, unique: false }
                ]
            },
            {
                name: 'StockMovement',
                crud: true,
                fields: [
                    { name: 'sku', type: 'String', required: true, unique: false },
                    { name: 'quantity', type: 'Number', required: true, unique: false, default: 0 },
                    { name: 'movedAt', type: 'Date', required: true, unique: false }
                ]
            }
        ],
        tags: ['inventory', 'warehouse', 'java', 'spring'],
        highlights: ['Movement-level audit trail', 'Warehouse codes', 'Spring Boot layout']
    },
    {
        id: 'tasks-api',
        name: 'Task & Project Tracker',
        tagline: 'Projects, tasks, assignees and due dates.',
        description: 'A compact work tracker API with projects, tasks and status transitions. A quick base for internal tools.',
        language: 'php',
        framework: 'laravel',
        database: { type: 'mysql' },
        models: [
            {
                name: 'Project',
                crud: true,
                fields: [
                    { name: 'name', type: 'String', required: true, unique: false },
                    { name: 'archived', type: 'Boolean', required: false, unique: false, default: false }
                ]
            },
            {
                name: 'Task',
                crud: true,
                fields: [
                    { name: 'title', type: 'String', required: true, unique: false },
                    { name: 'status', type: 'String', required: true, unique: false, default: 'todo' },
                    { name: 'assigneeEmail', type: 'String', required: false, unique: false },
                    { name: 'dueAt', type: 'Date', required: false, unique: false }
                ]
            }
        ],
        tags: ['tasks', 'projects', 'php', 'laravel'],
        highlights: ['Status workflow fields', 'Assignee by email', 'Archive instead of delete']
    }
];

const toPublicTemplate = (template) => ({
    ...template,
    modelCount: template.models.length
});

const searchTemplates = ({ q, framework, database } = {}) => {
    const query = String(q || '').trim().toLowerCase();
    const frameworkFilter = framework ? String(framework).toLowerCase() : '';
    const databaseFilter = database ? String(database).toLowerCase() : '';

    return TEMPLATES.map(toPublicTemplate).filter((template) => {
        if (frameworkFilter && template.framework !== frameworkFilter) return false;
        if (databaseFilter && template.database.type !== databaseFilter) return false;
        if (!query) return true;

        const haystack = [
            template.name,
            template.tagline,
            template.description,
            template.framework,
            template.language,
            template.database.type,
            ...template.tags,
            ...(template.highlights || []),
            ...template.models.map((model) => model.name)
        ]
            .join(' ')
            .toLowerCase();

        return haystack.includes(query);
    });
};

module.exports = { TEMPLATES, searchTemplates };
