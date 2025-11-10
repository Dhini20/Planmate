const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const auth = require('../middleware/authMiddleware');

// Get all bookings for a user
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.userType === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.userType === 'shopOwner') {
      query.shopOwner = req.user._id;
    }

    const bookings = await Booking.find(query)
      .populate('customer', 'fullName email phone')
      .populate('shopOwner', 'fullName email phone')
      .populate('service', 'name price category')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;