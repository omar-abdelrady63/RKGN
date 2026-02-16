const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    const token = req.header('x-auth-token');

    if (!token) {
        console.log('Auth Middleware: No token provided');
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    try {
        console.log('Auth Middleware: Verifying token...');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded.user;
        console.log('Auth Middleware: Token verified for user', req.user.id);
        next();
    } catch (err) {
        console.error('Auth Middleware: Verification failed:', err.message);
        res.status(401).json({ msg: 'Token is not valid' });
    }
};
