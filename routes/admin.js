const express = require('express');
const { verifyToken, checkRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/dashboard - ONLY for 'admin'
router.get('/dashboard', verifyToken, checkRole(['admin']), (req, res) => {
  res.json({ message: 'Welcome to the Admin Dashboard' });
});

module.exports = router;
