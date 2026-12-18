const dotenv = require('dotenv');

dotenv.config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const pinoHttp = require('pino-http');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { closeRedis } = require('./config/redis');
const { initSentry, sentryErrorHandler, closeSentry } = require('./config/sentry');
const logger = require('./utils/logger');
const { authLimiter, aiLimiter } = require('./middleware/rateLimit');

initSentry();

const app = express();

// Behind Vercel/Nginx the client IP arrives via X-Forwarded-For.
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGINS || process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const isAllowedOrigin = (origin) => {
    // Same-origin requests and non-browser clients send no Origin header.
    if (!origin) return true;
    if (allowedOrigins.includes(origin)) return true;
    // Keep localhost frictionless outside production.
    if (process.env.NODE_ENV !== 'production') {
        return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    }
    return false;
};

app.use(cors({
    origin: (origin, callback) => callback(null, isAllowedOrigin(origin)),
    credentials: true
}));

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use(pinoHttp({
    logger,
    autoLogging: {
        ignore: (req) => req.url === '/api/health' || process.env.NODE_ENV === 'test'
    },
    customLogLevel: (req, res, err) => {
        if (err || res.statusCode >= 500) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
    },
    redact: {
        paths: [
            'req.headers.cookie',
            'req.headers.authorization',
            'req.headers["x-auth-token"]',
            'res.headers["set-cookie"]'
        ],
        censor: '[redacted]'
    }
}));

// Connect lazily so serverless cold starts and transient DB blips are handled
// per request. Tests manage their own connection in beforeAll.
const awaitDatabase = async (req, res, next) => {
    if (process.env.NODE_ENV === 'test' || req.path === '/api/health') {
        return next();
    }

    try {
        await connectDB();
        next();
    } catch {
        res.status(503).json({ msg: 'Database unavailable, please try again shortly.' });
    }
};

app.use(awaitDatabase);

require('./config/passport');
app.use(require('passport').initialize());

app.get('/', (req, res) => res.send('RKGN API Running'));

app.get('/api/health', (req, res) => {
    const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    const database = dbStates[mongoose.connection.readyState] || 'unknown';
    const healthy = mongoose.connection.readyState === 1;

    res.status(healthy ? 200 : 503).json({
        status: healthy ? 'healthy' : 'unhealthy',
        database,
        uptime: Math.round(process.uptime()),
        timestamp: new Date().toISOString()
    });
});

// Throttle credential endpoints only; session lookups (GET /api/auth/user) stay unlimited.
app.use([
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/verify',
    '/api/auth/resend-verification',
    '/api/auth/forgot-password',
    '/api/auth/reset-password',
    '/api/auth/exchange'
], authLimiter);

app.use(['/api/ai/edit', '/api/ai/project'], aiLimiter);

// Project-scoped share management must be mounted alongside the projects
// router; requests that do not match a share sub-route fall through to it.
app.use('/api/projects/:id/shares', require('./routes/shares').projectShareRoutes);
app.use('/api/projects', require('./routes/projects'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/user', require('./routes/user'));
app.use('/api/generate', require('./routes/generate'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/share', require('./routes/shares').publicShareRoutes);
app.use('/api/shares', require('./routes/shares').shareRoutes);
app.use('/api/github', require('./routes/github'));
app.use('/api/templates', require('./routes/templates'));

// Unknown API routes should return JSON, not the SPA fallback or an HTML page.
app.use('/api', (req, res) => {
    res.status(404).json({ msg: 'API route not found' });
});

app.use(sentryErrorHandler);

app.use((err, req, res, next) => {
    logger.error({ err }, 'Unhandled request error');
    res.status(500).json({ msg: 'Server Error' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
    } catch {
        process.exit(1);
    }

    const server = app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));

    const shutdown = (signal) => {
        logger.info({ signal }, 'Shutting down');
        server.close(async () => {
            await Promise.allSettled([
                mongoose.connection.close(),
                closeRedis(),
                closeSentry()
            ]);
            process.exit(0);
        });

        // Do not hang forever if connections refuse to drain.
        setTimeout(() => {
            logger.error('Forced shutdown after timeout');
            process.exit(1);
        }, 10000).unref();
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    return server;
};

if (require.main === module) {
    startServer();
}

module.exports = app;
