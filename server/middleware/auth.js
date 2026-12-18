const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');
const { SESSION_COOKIE } = require('../utils/tokens');

module.exports = function (req, res, next) {
    // Browser clients use the httpOnly cookie; the header keeps API clients
    // and the integration tests working.
    const token = req.cookies?.[SESSION_COOKIE] || req.header('x-auth-token');

    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        logger.debug({ message: err.message }, 'Invalid auth token');
        res.status(401).json({ msg: 'Token is not valid' });
    }
};
