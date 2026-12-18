const { rateLimit, MemoryStore } = require('express-rate-limit');
const { getRedisClient } = require('../config/redis');
const logger = require('../utils/logger');

/**
 * Redis-backed store when `REDIS_URL` is configured, with a per-instance
 * memory store as a transparent fallback if Redis is unavailable.
 */
const createStore = (prefix) => {
    const memory = new MemoryStore();
    const client = getRedisClient();

    if (!client) {
        return memory;
    }

    const { RedisStore } = require('rate-limit-redis');
    const redis = new RedisStore({
        prefix,
        sendCommand: (...args) => client.sendCommand(args)
    });

    return {
        localKeys: false,
        init(options) {
            memory.init(options);
            redis.init(options);
        },
        async increment(key) {
            if (client.isReady) {
                try {
                    return await redis.increment(key);
                } catch (err) {
                    logger.warn({ err }, 'Redis rate-limit increment failed, using memory');
                }
            }
            return memory.increment(key);
        },
        async decrement(key) {
            if (client.isReady) {
                try {
                    return await redis.decrement(key);
                } catch {
                    // Fall through to the memory store.
                }
            }
            return memory.decrement(key);
        },
        async get(key) {
            if (client.isReady) {
                try {
                    return await redis.get(key);
                } catch {
                    // Fall through to the memory store.
                }
            }
            return memory.get(key);
        },
        async resetKey(key) {
            if (client.isReady) {
                try {
                    await redis.resetKey(key);
                } catch {
                    // Fall through to the memory store.
                }
            }
            return memory.resetKey(key);
        },
        async shutdown() {
            await memory.shutdown();
        }
    };
};

const buildLimiter = ({ prefix, windowMs, limit, message }) => rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test',
    store: createStore(prefix),
    message: { msg: message }
});

// Credential endpoints: brute-force / code-guessing protection.
const authLimiter = buildLimiter({
    prefix: 'rkgn:rl:auth:',
    windowMs: 15 * 60 * 1000,
    limit: 30,
    message: 'Too many attempts, please try again in a few minutes.'
});

// AI edits call a paid upstream API, so cap usage per client.
const aiLimiter = buildLimiter({
    prefix: 'rkgn:rl:ai:',
    windowMs: 60 * 60 * 1000,
    limit: 60,
    message: 'AI edit limit reached, please try again later.'
});

module.exports = { authLimiter, aiLimiter };
