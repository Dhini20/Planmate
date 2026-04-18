const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const optionalAuth = require('../middleware/optionalAuth');

// Helper: admin check
const isAdmin = (user) => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail && user && user.email && user.email === adminEmail) return true;
    if (user && user.userType === 'admin') return true;
  } catch (e) {}
  return false;
};

// Get all services (admins see all, public sees only available)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const query = (req.user && isAdmin(req.user)) ? {} : { isAvailable: true };

    const services = await Service.find(query)
      .populate('shopOwner', 'fullName email phone')
      .sort({ createdAt: -1 });

    // Fetch shop information for each service
    const Shop = require('../models/Shop');
    const enrichedServices = await Promise.all(services.map(async (service) => {
      const serviceObj = service.toObject();
      if (service.shopOwner) {
        const shop = await Shop.findOne({ owner: service.shopOwner._id });
        if (shop) {
          serviceObj.shopName = shop.shopName;
        }
      }
      return serviceObj;
    }));

    res.json({
      success: true,
      data: enrichedServices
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

    // Fetch shop information for each service
    const Shop = require('../models/Shop');
    const enrichedServices = await Promise.all(services.map(async (service) => {
      const serviceObj = service.toObject();
      if (service.shopOwner) {
        const shop = await Shop.findOne({ owner: service.shopOwner._id });
        if (shop) {
          serviceObj.shopName = shop.shopName;
        }
      }
      return serviceObj;
    }));

    res.json({
      success: true,
      data: enrichedServices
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