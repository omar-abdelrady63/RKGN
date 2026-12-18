const mongoose = require('mongoose');
const logger = require('../utils/logger');

// Serverless platforms reuse a warm process; cache the connection promise so
// concurrent invocations do not open a new pool each time.
const globalCache = global.__rkgnMongo || (global.__rkgnMongo = {
    conn: null,
    promise: null
});

const connectDB = async () => {
    if (globalCache.conn) {
        return globalCache.conn;
    }

    if (!globalCache.promise) {
        globalCache.promise = mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
            maxPoolSize: 10
        });
    }

    try {
        globalCache.conn = await globalCache.promise;
        logger.info('MongoDB connected');
        return globalCache.conn;
    } catch (error) {
        // Allow a later request to retry after a transient failure.
        globalCache.promise = null;
        logger.error({ err: error }, 'MongoDB connection failed');
        throw error;
    }
};

module.exports = connectDB;
