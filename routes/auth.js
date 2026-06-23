const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// POST /api/auth/register
// Mirror of RegisterServlet — fullname, email, password, role
router.post('/register', async (req, res) => {
  try {
    const { fullname, email, password, role } = req.body;

    // Validation — same as original required fields
    if (!fullname || !email || !password || !role) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    if (!['Teacher', 'Student'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Role must be Teacher or Student' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }

    const user = await User.create({ fullname, email, password, role });

    res.status(201).json({ success: true, message: 'Registration successful' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Registration failed. Please check your details.' });
  }
});

// POST /api/auth/login
// Mirror of LoginServlet — email, password, expectedRole
router.post('/login', async (req, res) => {
  try {
    const { email, password, expectedRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'invalid' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, error: 'invalid' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'invalid' });
    }

    // Role check — mirror of original "unauthorized" error
    if (expectedRole && expectedRole !== 'User' &&
        user.role.toLowerCase() !== expectedRole.toLowerCase()) {
      return res.status(403).json({ success: false, error: 'unauthorized', role: expectedRole });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        fullname: user.fullname,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Login failed' });
  }
});

// POST /api/auth/logout
router.post('/logout', protect, (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
