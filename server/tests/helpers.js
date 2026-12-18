const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const connectTestDB = async () => {
    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.TEST_MONGODB_URI);
    }
};

const disconnectTestDB = async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
};

const clearDatabase = async () => {
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
        await collections[key].deleteMany({});
    }
};

let counter = 0;

const createUser = async (overrides = {}) => {
    counter += 1;
    return User.create({
        username: `user${counter}`,
        email: `user${counter}@example.com`,
        isVerified: true,
        ...overrides
    });
};

const tokenFor = (user) =>
    jwt.sign({ user: { id: user.id } }, process.env.JWT_SECRET, { expiresIn: '1h' });

module.exports = {
    connectTestDB,
    disconnectTestDB,
    clearDatabase,
    createUser,
    tokenFor
};
