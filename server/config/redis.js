const { createClient } = require('redis');
const logger = require('../utils/logger');

let client = null;
let initialized = false;

/**
 * Redis is optional. When `REDIS_URL` is set we share rate-limit counters
 * across instances; otherwise everything stays in memory.
 */
const getRedisClient = () => {
    if (initialized) return client;
    initialized = true;

    if (!process.env.REDIS_URL || process.env.NODE_ENV === 'test') {
        return null;
    }

    client = createClient({
        url: process.env.REDIS_URL,
        socket: {
            // Do not retry forever on a bad URL; the limiter falls back to memory.
            reconnectStrategy: (retries) =>
                retries > 5 ? new Error('Redis reconnect limit reached') : Math.min(retries * 200, 2000)
        }
    });

    client.on('error', (err) => logger.error({ err }, 'Redis client error'));

    client
        .connect()
        .then(() => logger.info('Redis connected'))
        .catch((err) => logger.error({ err }, 'Redis connection failed, using in-memory rate limits'));

    return client;
};

const closeRedis = async () => {
    if (!client?.isOpen) return;

    try {
        await client.quit();
        logger.info('Redis connection closed');
    } catch (err) {
        logger.error({ err }, 'Failed to close Redis connection');
    }
};

module.exports = { getRedisClient, closeRedis };
