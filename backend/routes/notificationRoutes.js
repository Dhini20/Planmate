const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');

// Get user notifications
router.get('/', auth, async (req, res) => {
  try {
    // In a real app, you would fetch from database
    const notifications = [
      {
        id: 1,
        type: 'info',
        message: 'Welcome to PlanMate!',
        time: new Date().toISOString(),
        isRead: false
      }
    ];

    res.json({
      success: true,
      data: notifications
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;