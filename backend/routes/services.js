const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const auth = require('../middleware/authMiddleware');

// Get all services
router.get('/', async (req, res) => {
  try {
    const services = await Service.find({ isAvailable: true })
      .populate('shopOwner', 'fullName email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: services
    });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get services by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const services = await Service.find({ 
      category, 
      isAvailable: true 
    }).populate('shopOwner', 'fullName email phone');

    res.json({
      success: true,
      data: services
    });
  } catch (error) {
    console.error('Get services by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;