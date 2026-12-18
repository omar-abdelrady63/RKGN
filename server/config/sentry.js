let sentry = null;

/**
 * Error reporting is opt-in: without `SENTRY_DSN` nothing is loaded or sent.
 */
const initSentry = () => {
    if (!process.env.SENTRY_DSN || process.env.NODE_ENV === 'test') {
        return null;
    }

    sentry = require('@sentry/node');

    sentry.init({
        dsn: process.env.SENTRY_DSN,
        environment: process.env.NODE_ENV || 'development',
        release: process.env.SENTRY_RELEASE,
        tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE || 0)
    });

    return sentry;
};

// Runs before the JSON error handler so exceptions are reported with their route.
const sentryErrorHandler = async (err, req, res, next) => {
    if (sentry) {
        sentry.captureException(err, {
            extra: {
                method: req.method,
                path: req.originalUrl,
                requestId: req.id
            }
        });

        // Serverless runtimes freeze after the response, so flush before replying.
        try {
            await sentry.flush(2000);
        } catch {
            // Reporting must never change the response.
        }
    }
    next(err);
};

const closeSentry = async (timeoutMs = 2000) => {
    if (!sentry) return;

    try {
        await sentry.flush(timeoutMs);
    } catch {
        // Reporting must never block shutdown.
    }
};

module.exports = { initSentry, sentryErrorHandler, closeSentry };
