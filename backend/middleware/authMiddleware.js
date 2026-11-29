const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isDesignatedAdminUser } = require('../config/adminConfig');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'carcarex_secret_2026');
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }
      if (req.user.emailVerified === false || req.user.accountStatus === 'pending_verification') {
        return res.status(403).json({ message: 'Email verification is required' });
      }
      if (req.user.status === 'disabled' || req.user.accountStatus === 'disabled') {
        return res.status(403).json({ message: 'Account is disabled' });
      }
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && isDesignatedAdminUser(req.user)) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as the designated System Administrator' });
  }
};

module.exports = { protect, admin };
