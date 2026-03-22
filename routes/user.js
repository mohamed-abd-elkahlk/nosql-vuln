const express = require('express');
const { verifyToken, checkRole } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// GET /api/user/profile - Restricted to 'user' or 'admin'
router.get('/profile', verifyToken, checkRole(['user', 'admin']), async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'Welcome to your profile', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving profile', error: error.message });
  }
});

module.exports = router;
