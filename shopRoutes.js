const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const optionalAuth = require('../middleware/optionalAuth');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Shop = require('../models/Shop');
const mongoose = require('mongoose');

// Get or create shop details
router.get('/details', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    let shop = await Shop.findOne({ owner: userId });

    if (!shop) {
      shop = new Shop({
        owner: userId,
        shopName: '',
        description: '',
        shopPhotos: [],
        address: '',
        phone: '',
        openingHours: '',
        tags: []
      });
      await shop.save();
    }

    res.json({
      success: true,
      data: shop
    });
  } catch (error) {
    console.error('Get shop details error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update shop details
router.put('/details', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { shopName, description, shopPhotos, address, phone, openingHours, tags, area } = req.body;

    let shop = await Shop.findOne({ owner: userId });

    if (!shop) {
      shop = new Shop({
        owner: userId,
        shopName: shopName || '',
        description: description || '',
        shopPhotos: shopPhotos || [],
        address: address || '',
        phone: phone || '',
        openingHours: openingHours || '',
        tags: tags || [],
        // Newly created shops require admin review
        status: 'pending',
        rejectionMessage: ''
      });
    } else {
      // If address or key fields change, move back to pending review and clear any previous rejection message
      if (address !== undefined && address !== shop.address) {
        shop.address = address;
        shop.status = 'pending';
        shop.rejectionMessage = '';
      }
      if (shopName !== undefined) shop.shopName = shopName;
      if (description !== undefined) shop.description = description;
      if (shopPhotos !== undefined) shop.shopPhotos = shopPhotos;
      if (phone !== undefined) shop.phone = phone;
      if (openingHours !== undefined) shop.openingHours = openingHours;
      if (tags !== undefined) shop.tags = tags;
      if (area !== undefined) shop.area = area;
    }

    await shop.save();

    // Also sync some shop fields to the User profile (helpful for display/search)
    try {
      await User.findByIdAndUpdate(userId, {
        ...(shopName !== undefined ? { businessName: shopName } : {}),
        ...(address !== undefined ? { address } : {})
      }, { new: true, runValidators: true });
    } catch (syncErr) {
      console.warn('Failed to sync shop fields to user profile:', syncErr);
    }

    res.json({
      success: true,
      message: 'Shop details updated successfully',
      data: shop
    });
  } catch (error) {
    console.error('Update shop details error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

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

    // Get services for this shop owner
    const services = await Service.find({ shopOwner: userId });
    const servicesCount = services.length;

    // Get bookings for this shop owner
    const bookings = await Booking.find({ service: { $in: services.map(s => s._id) } });
    const bookingsCount = bookings.length;

    // Get recent bookings
    const recentBookings = await Booking.find({ service: { $in: services.map(s => s._id) } })
      .populate('customer', 'fullName email')
      .populate('service', 'name price')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // Sales summary
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const todaySales = bookings.filter(b => b.createdAt >= startOfDay).reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    const monthSales = bookings.filter(b => b.createdAt >= startOfMonth).reduce((sum, b) => sum + (b.totalAmount || 0), 0);

    // Top-selling items (by booking count)
    const topSelling = services
      .map(service => ({
        name: service.name,
        sold: bookings.filter(b => String(b.service) === String(service._id)).length
      }))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5);

    // Low-stock alerts (mock: if service has isAvailable false or reviewCount < 3)
    const lowStock = services
      .filter(service => service.isAvailable === false || service.reviewCount < 3)
      .map(service => ({
        name: service.name,
        stock: service.isAvailable ? service.reviewCount : 0
      }));

    // Revenue and completed bookings
    const totalRevenue = bookings.reduce((sum, booking) => sum + (booking.totalAmount || 0), 0);
    const completedBookings = bookings.filter(booking => booking.status === 'completed').length;

    // Pull vendor-specific notifications from Notification model
    const Notification = require('../models/Notification');
    const vendorNotifications = await Notification.find({ userEmail: user.email }).sort({ createdAt: -1 }).limit(10);

    // Only return new, correct shop-specific insights
    const dashboardData = {
      salesSummary: {
        today: todaySales,
        month: monthSales
      },
      topSelling,
      lowStock,
      recentOrders: recentBookings.map(b => ({
        id: b._id,
        status: b.status,
        total: b.totalAmount
      })),
      notifications: vendorNotifications.map(n => ({ id: n._id, type: n.type || 'info', message: n.message, time: n.createdAt }))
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

// Admin helper
const isAdmin = (user) => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail && user && user.email && user.email === adminEmail) return true;
    if (user && user.userType === 'admin') return true;
  } catch (e) {}
  return false;
};

// Admin: list shops (optional filter by status)
router.get('/admin', optionalAuth, async (req, res) => {
  try {
    const adminPreview = (req.query && String(req.query.adminPreview) === 'true') || (req.headers && (req.headers['x-admin-preview'] === '1' || req.headers['x-admin-preview'] === 'true'));
    if (!isAdmin(req.user) && !(adminPreview && process.env.NODE_ENV !== 'production')) return res.status(403).json({ success: false, message: 'Admin privileges required' });

    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const shops = await Shop.find(query).populate('owner', 'fullName email').sort({ createdAt: -1 }).lean();

    res.json({ success: true, data: shops });
  } catch (err) {
    console.error('Get shops admin error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Approve a shop (admin only)
router.put('/admin/:id/approve', optionalAuth, async (req, res) => {
  try {
    const adminPreview = (req.query && String(req.query.adminPreview) === 'true') || (req.headers && (req.headers['x-admin-preview'] === '1' || req.headers['x-admin-preview'] === 'true'));
    if (!isAdmin(req.user) && !(adminPreview && process.env.NODE_ENV !== 'production')) return res.status(403).json({ success: false, message: 'Admin privileges required' });

    const shop = await Shop.findById(req.params.id).populate('owner');
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found' });

    // Only allow approval if address/area matches Matara
    const address = (shop.address || '') + ' ' + (shop.area || '');
    if (!/matara/i.test(address)) {
      return res.status(400).json({ success: false, message: 'Shop does not appear to be located in Matara; reject instead.' });
    }

    shop.status = 'approved';
    shop.rejectionMessage = '';
    await shop.save();

    // Notify owner
    const Notification = require('../models/Notification');
    try {
      await Notification.create({ userEmail: shop.owner.email, type: 'shop', message: `Your shop "${shop.shopName}" has been approved.` });
      const sendEmail = require('../utils/sendEmail');
      await sendEmail({ email: shop.owner.email, subject: 'Shop Approved', message: `<p>Your shop "${shop.shopName}" has been approved and is now visible to customers.</p>` });
    } catch (notifyErr) {
      console.warn('Failed to notify owner about approval:', notifyErr.message);
    }

    res.json({ success: true, message: 'Shop approved', data: shop });
  } catch (err) {
    console.error('Approve shop error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Reject a shop (admin only) - accepts { message }
router.put('/admin/:id/reject', optionalAuth, async (req, res) => {
  try {
    const adminPreview = (req.query && String(req.query.adminPreview) === 'true') || (req.headers && (req.headers['x-admin-preview'] === '1' || req.headers['x-admin-preview'] === 'true'));
    if (!isAdmin(req.user) && !(adminPreview && process.env.NODE_ENV !== 'production')) return res.status(403).json({ success: false, message: 'Admin privileges required' });

    const { message } = req.body || {};

    const shop = await Shop.findById(req.params.id).populate('owner');
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found' });

    shop.status = 'rejected';
    shop.rejectionMessage = message || 'Rejected by admin';
    await shop.save();

    // Notify owner
    const Notification = require('../models/Notification');
    try {
      await Notification.create({ userEmail: shop.owner.email, type: 'shop', message: `Your shop "${shop.shopName}" was rejected: ${shop.rejectionMessage}` });
      const sendEmail = require('../utils/sendEmail');
      await sendEmail({ email: shop.owner.email, subject: 'Shop Application Rejected', message: `<p>Your shop "${shop.shopName}" was rejected by the admin.</p><p>Reason: ${shop.rejectionMessage}</p>` });
    } catch (notifyErr) {
      console.warn('Failed to notify owner about rejection:', notifyErr.message);
    }

    res.json({ success: true, message: 'Shop rejected', data: shop });
  } catch (err) {
    console.error('Reject shop error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Public: search shops by service category and optional query
router.get('/search', async (req, res) => {
  try {
    const { category, query } = req.query || {};
    if (!category) return res.status(400).json({ success: false, message: 'Missing category parameter' });

    // Normalize simple inputs
    const catNorm = String(category || '').toLowerCase().trim();
    const q = query ? String(query).trim() : '';

    // Find services that match the category (loose match)
    const services = await Service.find({ category: { $regex: new RegExp('^' + catNorm, 'i') } }).select('shopOwner').lean();
    const ownerIds = [...new Set(services.map(s => String(s.shopOwner)).filter(Boolean))];

    // Find shops owned by those owners and only approved shops
    let shops = [];
    if (ownerIds.length > 0) {
      shops = await Shop.find({ owner: { $in: ownerIds }, status: 'approved' })
        .populate('owner', 'businessName fullName email')
        .lean();
    }

    // Also include owners who have services but no Shop doc (fallback to user profile)
    const shopOwnerIdsInShops = new Set(shops.map(s => String(s.owner && s.owner._id)));
    const remainingOwnerIds = ownerIds.filter(id => !shopOwnerIdsInShops.has(String(id)));
    if (remainingOwnerIds.length > 0) {
      const users = await User.find({ _id: { $in: remainingOwnerIds } }).select('businessName fullName email').lean();
      const fallback = users.map(u => ({ owner: u, shopName: u.businessName || u.fullName || 'Unnamed Shop', status: 'approved', _id: `user_${u._id}` }));
      shops = shops.concat(fallback);
    }

    // If query provided, filter by shopName or owner's name
    let results = shops.map(s => ({ id: s._id, name: s.shopName || (s.owner && (s.owner.businessName || s.owner.fullName)) || 'Unnamed', ownerEmail: (s.owner && s.owner.email) || null, area: s.area || null, tags: s.tags || [] }));
    if (q) {
      const qLower = q.toLowerCase();
      results = results.filter(r => (r.name && r.name.toLowerCase().includes(qLower)) || (r.ownerEmail && r.ownerEmail.toLowerCase().includes(qLower)) );
    }

    res.json({ success: true, data: results });
  } catch (err) {
    console.error('Shop search error:', err);
    res.status(500).json({ success: false, message: 'Server error during shop search' });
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