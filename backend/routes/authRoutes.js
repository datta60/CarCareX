const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/authMiddleware');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'carcarex_secret_2026', { expiresIn: '30d' });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const now = new Date();
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      status: 'active',
      isOnline: true,
      lastLoginAt: now,
      lastSeenAt: now,
    });

    if (user) {
      res.status(201).json({
        user: {
          id: user._id,
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          isOnline: true,
          lastLoginAt: user.lastLoginAt,
          lastSeenAt: user.lastSeenAt,
          createdAt: user.createdAt,
        },
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      const now = new Date();
      await User.findByIdAndUpdate(user._id, {
        isOnline: true,
        lastLoginAt: now,
        lastSeenAt: now,
      });

      res.json({
        user: {
          id: user._id,
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status || 'active',
          isOnline: true,
          lastLoginAt: now,
          lastSeenAt: now,
          createdAt: user.createdAt,
        },
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Heartbeat to maintain online status
// @route   POST /api/auth/heartbeat
// @access  Private
router.post('/heartbeat', protect, async (req, res) => {
  try {
    const now = new Date();
    await User.findByIdAndUpdate(req.user._id, { lastSeenAt: now, isOnline: true });
    res.json({ success: true, lastSeenAt: now, isOnline: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Logout user and mark offline
// @route   POST /api/auth/logout
// @access  Private
router.post('/logout', protect, async (req, res) => {
  try {
    const now = new Date();
    await User.findByIdAndUpdate(req.user._id, { isOnline: false, lastSeenAt: now });
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
