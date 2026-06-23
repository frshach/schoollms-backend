const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Not authorized, invalid token' });
  }
};

// Role guard — only Teacher can access
const teacherOnly = (req, res, next) => {
  if (req.user && req.user.role === 'Teacher') return next();
  return res.status(403).json({ success: false, error: 'Access denied: Teachers only' });
};

// Role guard — only Student can access
const studentOnly = (req, res, next) => {
  if (req.user && req.user.role === 'Student') return next();
  return res.status(403).json({ success: false, error: 'Access denied: Students only' });
};

module.exports = { protect, teacherOnly, studentOnly };
