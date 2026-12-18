const pino = require('pino');

const logger = pino({
    level: process.env.LOG_LEVEL || 'info',
    base: { service: 'rkgn-api' },
    redact: {
        paths: ['*.password'],
        censor: '[redacted]'
    }
});

module.exports = logger;
