const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const mongoose = require('mongoose');

// Get shop owner dashboard data
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    console.log('Fetching dashboard data for user:', userId);

    // Get user details
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check if user is shop owner
    if (user.userType !== 'shopOwner') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Only shop owners can access this dashboard.' 
      });
    }

    // Get services count
    const servicesCount = await Service.countDocuments({ shopOwner: userId });
    
    // Get bookings count
    const bookingsCount = await Booking.countDocuments({ shopOwner: userId });
    
    // Get recent bookings
    const recentBookings = await Booking.find({ shopOwner: userId })
      .populate('customer', 'fullName email')
      .populate('service', 'name price')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // Get revenue data (mock data for now)
    const totalRevenue = recentBookings.reduce((sum, booking) => sum + (booking.totalAmount || 0), 0);
    const completedBookings = recentBookings.filter(booking => booking.status === 'completed').length;

    const dashboardData = {
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        userType: user.userType
      },
      stats: {
        services: servicesCount,
        bookings: bookingsCount,
        totalRevenue: totalRevenue,
        completedBookings: completedBookings
      },
      recentBookings: recentBookings,
      notifications: [
        {
          id: 1,
          type: 'success',
          message: 'Welcome to your vendor dashboard!',
          time: new Date().toISOString()
        },
        {
          id: 2,
          type: 'info',
          message: 'Complete your shop profile to get more customers',
          time: new Date(Date.now() - 3600000).toISOString()
        }
      ]
    };

    console.log('Dashboard data fetched successfully');
    res.json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching dashboard data' 
    });
  }
});

// Get shop profile
router.get('/profile', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).select('-password');

    res.json({
      success: true,
      data: {
        user: user,
        shopInfo: {
          registeredDate: user.createdAt,
          lastLogin: new Date().toISOString(),
          totalServices: await Service.countDocuments({ shopOwner: userId })
        }
      }
    });
  } catch (error) {
    console.error('Get shop profile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create sample data for testing
router.post('/sample-data', auth, async (req, res) => {
  try {
    const userId = req.user._id;

    // Create sample services
    const sampleServices = [
      {
        name: 'Wedding Venue Booking',
        description: 'Beautiful wedding venue with capacity for 200 guests',
        price: 150000,
        category: 'venue',
        shopOwner: userId,
        isAvailable: true
      },
      {
        name: 'Catering Service',
        description: 'Premium catering for all types of events',
        price: 2500,
        category: 'catering',
        shopOwner: userId,
        isAvailable: true
      }
    ];

    await Service.insertMany(sampleServices);

    // Create sample bookings
    const sampleBookings = [
      {
        customer: userId, // Using same user as customer for demo
        shopOwner: userId,
        service: (await Service.findOne({ shopOwner: userId }))._id,
        bookingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        totalAmount: 150000,
        status: 'confirmed',
        specialRequests: 'Need extra decoration'
      }
    ];

    await Booking.insertMany(sampleBookings);

    res.json({
      success: true,
      message: 'Sample data created successfully'
    });
  } catch (error) {
    console.error('Sample data error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;