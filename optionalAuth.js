const jwt = require('jsonwebtoken');
const User = require('../models/User');

const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.header('Authorization')) {
      token = req.header('Authorization').replace('Bearer ', '');
    }

    if (!token) {
      // No token, proceed without attaching a user
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key');
      const user = await User.findById(decoded.userId).select('-password');
      if (user) req.user = user;
    } catch (err) {
      // Ignore token errors for optional auth
      console.warn('Optional auth token invalid:', err.message);
    }

    return next();
  } catch (err) {
    console.error('optionalAuth error', err);
    return next();
  }
};

module.exports = optionalAuth;