const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const optionalAuth = require('../middleware/optionalAuth');
const User = require('../models/User');
const mongoose = require('mongoose');
const Offer = require('../models/Offer');
const Inquiry = require('../models/Inquiry');
const inquiryController = require('../controllers/inquiryController');
const reviewController = require('../controllers/reviewController');

// Vendor Profile - GET
router.get('/profile', auth, async (req, res) => {
  try {
    // Check if user is a vendor
    if (req.user.userType !== 'shopOwner') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Vendor account required.'
      });
    }

    const vendorProfile = {
      id: req.user._id,
      businessName: req.user.businessName || req.user.fullName,
      email: req.user.email,
      contactNumber: req.user.contactNumber,
      address: req.user.address,
      businessType: req.user.businessType || 'Event Services',
      fullName: req.user.fullName,
      // include profileImage so frontend can rehydrate after login
      profileImage: req.user.profileImage || '',
      userType: req.user.userType,
      rating: 4.5, // You can calculate this from reviews
      totalBookings: 47, // You can calculate this from bookings
      joinedDate: req.user.createdAt.toISOString().split('T')[0],
      isProfileComplete: !!(req.user.businessName && req.user.contactNumber && req.user.address)
    };

    res.json({
      success: true,
      data: vendorProfile
    });
  } catch (error) {
    console.error('Error fetching vendor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching vendor profile'
    });
  }
});

// Update Vendor Profile - PUT
router.put('/profile', auth, async (req, res) => {
  try {
    // Check if user is a vendor
    if (req.user.userType !== 'shopOwner') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Vendor account required.'
      });
    }

    const { businessName, contactNumber, address, businessType, fullName, profileImage } = req.body;

    // Build update object
    const updateData = {
      businessName,
      contactNumber,
      address,
      businessType,
      fullName
    };

    // Include profileImage only if provided
    if (profileImage) {
      updateData.profileImage = profileImage;
    }

    // Update vendor profile
    const updatedVendor = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedVendor
    });
  } catch (error) {
    console.error('Error updating vendor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating vendor profile'
    });
  }
});

// Vendor Services - GET (fetch services belonging to the authenticated vendor)
router.get('/services', auth, async (req, res) => {
  try {
    if (req.user.userType !== 'shopOwner') {
      return res.status(403).json({ success: false, message: 'Access denied. Vendor account required.' });
    }

    const Service = require('../models/Service');
    // Populate linked offers so frontend can display offer titles alongside services
    const services = await Service.find({ shopOwner: req.user._id }).sort({ createdAt: -1 }).populate('linkedOffers').lean();

    res.json({ success: true, data: services });
  } catch (error) {
    console.error('Error fetching vendor services:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching vendor services' });
  }
});

// Vendor Offers - GET (persisted in MongoDB)
router.get('/offers', auth, async (req, res) => {
  try {
    if (req.user.userType !== 'shopOwner') {
      return res.status(403).json({ success: false, message: 'Access denied. Vendor account required.' });
    }

    const offers = await Offer.find({ shopOwner: req.user._id }).sort({ createdAt: -1 }).lean();

    res.json({ success: true, data: offers });
  } catch (error) {
    console.error('Error fetching vendor offers:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching vendor offers' });
  }
});

// Public Offers - GET (visible to customers) - optional filtering by shopId or shopOwner
router.get('/public/offers', async (req, res) => {
  try {
    const { shopId, shopOwner } = req.query;
    const now = new Date();

    // Only active and currently valid offers
    const query = {
      status: 'active',
      validFrom: { $lte: now },
      $or: [
        { validUntil: { $exists: false } },
        { validUntil: { $gte: now } }
      ]
    };

    if (shopOwner) query.shopOwner = shopOwner;

    if (shopId) {
      // If shopId is provided, resolve its owner and filter by that owner
      const Shop = require('../models/Shop');
      const shop = await Shop.findById(shopId).lean();
      if (shop && shop.owner) query.shopOwner = shop.owner;
    }

    let offers = await Offer.find(query).sort({ createdAt: -1 }).populate('serviceId').populate('shopOwner', 'fullName profileImage').lean();

    // Attach shop details for each offer (grouped lookup)
    const ownerIds = [...new Set(offers.map(o => (o.shopOwner && o.shopOwner._id) ? String(o.shopOwner._id) : null).filter(Boolean))];
    if (ownerIds.length > 0) {
      const Shop = require('../models/Shop');
      const shops = await Shop.find({ owner: { $in: ownerIds } }).lean();
      const shopMap = shops.reduce((acc, s) => { acc[String(s.owner)] = s; return acc; }, {});
      offers = offers.map(o => ({ ...o, shop: shopMap[String(o.shopOwner._id)] || null }));
    } else {
      offers = offers.map(o => ({ ...o, shop: null }));
    }

    res.json({ success: true, data: offers });
  } catch (error) {
    console.error('Error fetching public offers:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching public offers' });
  }
});

// Public Reviews - GET (visible to customers) - supports shopId or shopOwner
router.get('/public/reviews', async (req, res) => {
  try {
    const { shopId, shopOwner } = req.query;
    let ownerId = shopOwner || null;

    if (shopId) {
      const Shop = require('../models/Shop');
      const shop = await Shop.findById(shopId).lean();
      if (shop && shop.owner) ownerId = shop.owner;
    }

    if (!ownerId) {
      return res.status(400).json({ success: false, message: 'shopId or shopOwner query parameter is required' });
    }

    const Review = require('../models/Review');
    const User = require('../models/User');

    // Find the owner (to detect owner-posted reviews if customerEmail matches)
    const owner = await User.findById(ownerId).lean();

    // Only visible reviews
    const reviews = await Review.find({ shopOwner: ownerId, visible: true }).sort({ createdAt: -1 }).populate('serviceId', 'name title').lean();

    const enriched = reviews.map(r => ({
      _id: r._id,
      customerName: r.customerName,
      customerEmail: r.customerEmail || '',
      rating: r.rating,
      comment: r.comment,
      images: r.images || [],
      wouldRecommend: r.wouldRecommend || false,
      response: r.response || '',
      service: r.serviceId ? (r.serviceId.name || r.serviceId.title || '') : '',
      createdAt: r.createdAt,
      reviewerRole: (owner && r.customerEmail && owner.email && r.customerEmail === owner.email) ? 'Owner' : 'Customer',
      formattedDate: r.createdAt ? new Date(r.createdAt).toISOString() : null
    }));

    const count = enriched.length;
    const averageRating = count ? Number((enriched.reduce((s, rr) => s + (rr.rating || 0), 0) / count).toFixed(1)) : 0;

    res.json({ success: true, data: enriched, summary: { count, averageRating } });
  } catch (error) {
    console.error('Error fetching public reviews:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching public reviews' });
  }
});

// Vendor Inquiries - GET (persisted in MongoDB)
router.get('/inquiries', auth, async (req, res) => {
  if (req.user.userType !== 'shopOwner') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Vendor account required.'
    });
  }
  await inquiryController.getInquiries(req, res);
});

// Get single inquiry by ID
router.get('/inquiries/:id', auth, async (req, res) => {
  if (req.user.userType !== 'shopOwner') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Vendor account required.'
    });
  }
  await inquiryController.getInquiry(req, res);
});

// Update inquiry status
router.put('/inquiries/:id/status', auth, async (req, res) => {
  if (req.user.userType !== 'shopOwner') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Vendor account required.'
    });
  }
  await inquiryController.updateInquiryStatus(req, res);
});

// Send reply to inquiry
router.post('/inquiries/:id/reply', auth, async (req, res) => {
  if (req.user.userType !== 'shopOwner') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Vendor account required.'
    });
  }
  await inquiryController.replyToInquiry(req, res);
});

// Delete inquiry
router.delete('/inquiries/:id', auth, async (req, res) => {
  if (req.user.userType !== 'shopOwner') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Vendor account required.'
    });
  }
  await inquiryController.deleteInquiry(req, res);
});

// Vendor Reviews - GET (persisted in MongoDB)
router.get('/reviews', auth, async (req, res) => {
  if (req.user.userType !== 'shopOwner') return res.status(403).json({ success: false, message: 'Access denied. Vendor account required.' });
  await reviewController.getVendorReviews(req, res);
});

// Vendor: get single review
router.get('/reviews/:id', auth, async (req, res) => {
  if (req.user.userType !== 'shopOwner') return res.status(403).json({ success: false, message: 'Access denied. Vendor account required.' });
  await reviewController.getReview(req, res);
});

// Vendor: reply to review
router.post('/reviews/:id/reply', auth, async (req, res) => {
  if (req.user.userType !== 'shopOwner') return res.status(403).json({ success: false, message: 'Access denied. Vendor account required.' });
  await reviewController.replyToReview(req, res);
});

// Vendor: update visibility
router.put('/reviews/:id/visibility', auth, async (req, res) => {
  if (req.user.userType !== 'shopOwner') return res.status(403).json({ success: false, message: 'Access denied. Vendor account required.' });
  await reviewController.updateVisibility(req, res);
});

// Vendor: delete review
router.delete('/reviews/:id', auth, async (req, res) => {
  if (req.user.userType !== 'shopOwner') return res.status(403).json({ success: false, message: 'Access denied. Vendor account required.' });
  await reviewController.deleteReview(req, res);
});

// Add New Service - POST (persist service to DB)
router.post('/services', auth, async (req, res) => {
  try {
    if (req.user.userType !== 'shopOwner') {
      return res.status(403).json({ success: false, message: 'Access denied. Vendor account required.' });
    }

    const Service = require('../models/Service');
    const {
      name, description, price, category, duration, maxGuests, capacity,
      included, location, images, eventTypes, points, linkedOffers,
      availabilityStart, availabilityEnd
    } = req.body;

    const normalizedCategory = (category || 'other').toString().toLowerCase();

    const normalizedEventTypes = Array.isArray(eventTypes) ? eventTypes : (eventTypes ? String(eventTypes).split(',').map(s => s.trim()).filter(Boolean) : []);

    // normalize included into array
    const normalizedIncluded = Array.isArray(included) ? included : (included ? String(included).split(',').map(s => s.trim()).filter(Boolean) : []);

    const normalizedPoints = Array.isArray(points) ? points : (points ? String(points).split(',').map(s => s.trim()).filter(Boolean) : []);

    const linked = Array.isArray(linkedOffers) ? linkedOffers.filter(x => x) : (linkedOffers ? [linkedOffers] : []);

    // Basic required fields validation
    const missing = [];
    if (!name) missing.push('name');
    if (!description) missing.push('description');
    if (price === undefined || price === null || price === '') missing.push('price');
    if (!location) missing.push('location');
    if (missing.length) {
      return res.status(400).json({ success: false, message: `Missing required fields: ${missing.join(', ')}` });
    }

    // Coerce and validate numeric fields
    const priceNumber = Number(price);
    if (Number.isNaN(priceNumber)) return res.status(400).json({ success: false, message: 'Price must be a valid number' });

    const allowedCategories = ['venue', 'catering', 'decoration', 'photography', 'entertainment', 'other'];
    const finalCategory = allowedCategories.includes(normalizedCategory) ? normalizedCategory : 'other';

    const newService = new Service({
      name,
      description,
      price: priceNumber,
      category: finalCategory,
      duration: duration || '',
      capacity: capacity != null && capacity !== '' ? Number(capacity) : (maxGuests != null && maxGuests !== '' ? Number(maxGuests) : null),
      maxGuests: maxGuests != null && maxGuests !== '' ? Number(maxGuests) : (capacity != null && capacity !== '' ? Number(capacity) : null),
      included: normalizedIncluded,
      eventTypes: normalizedEventTypes,
      points: normalizedPoints,
      linkedOffers: linked,
      shopOwner: req.user._id,
      images: Array.isArray(images) ? images : [],
      location: location || '',
      availabilityStart: availabilityStart ? new Date(availabilityStart) : undefined,
      availabilityEnd: availabilityEnd ? new Date(availabilityEnd) : undefined
    });

    await newService.save();

    res.json({ success: true, message: 'Service added successfully', data: newService });
  } catch (error) {
    console.error('Error adding service:', error);
    // If mongoose validation error, return detailed messages to client
    if (error && error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: 'Validation error', errors: messages });
    }
    res.status(500).json({ success: false, message: 'Server error while adding service' });
  }
});

// Update Service - PUT
router.put('/services/:id', optionalAuth, async (req, res) => {
  try {
    const Service = require('../models/Service');
    const serviceId = req.params.id;
    const update = req.body;

    // normalize category
    if (update.category) update.category = update.category.toString().toLowerCase();

    // normalize eventTypes into array
    if (update.eventTypes && !Array.isArray(update.eventTypes)) {
      update.eventTypes = String(update.eventTypes).split(',').map(s => s.trim()).filter(Boolean);
    }

    // normalize included into array
    if (update.included && !Array.isArray(update.included)) {
      update.included = String(update.included).split(',').map(s => s.trim()).filter(Boolean);
    }

    // normalize points into array
    if (update.points && !Array.isArray(update.points)) {
      update.points = String(update.points).split(',').map(s => s.trim()).filter(Boolean);
    }

    // ensure linkedOffers is an array of ids
    if (update.linkedOffers && !Array.isArray(update.linkedOffers)) {
      update.linkedOffers = [update.linkedOffers];
    }

    // parse availability dates
    if (update.availabilityStart) update.availabilityStart = new Date(update.availabilityStart);
    if (update.availabilityEnd) update.availabilityEnd = new Date(update.availabilityEnd);

    // normalize maxGuests and capacity to Number if provided
    if (update.maxGuests != null && update.maxGuests !== '') {
      update.maxGuests = Number(update.maxGuests);
    }
    if (update.capacity != null && update.capacity !== '') {
      update.capacity = Number(update.capacity);
    }

    // Admin helper
    const isAdmin = (user) => {
      try {
        const adminEmail = process.env.ADMIN_EMAIL;
        if (adminEmail && user && user.email && user.email === adminEmail) return true;
        if (user && user.userType === 'admin') return true;
      } catch (e) {}
      return false;
    };

    // Find service and check ownership or admin privileges
    const serviceDoc = await Service.findById(serviceId);
    if (!serviceDoc) return res.status(404).json({ success: false, message: 'Service not found' });

    const adminPreview = (req.query && String(req.query.adminPreview) === 'true') || (req.headers && (req.headers['x-admin-preview'] === '1' || req.headers['x-admin-preview'] === 'true'));
    const isDevAdmin = adminPreview && process.env.NODE_ENV !== 'production';

    if (!isDevAdmin) {
      if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required' });
      if (String(serviceDoc.shopOwner) !== String(req.user._id) && !isAdmin(req.user)) {
        // Note: using shopOwner ownership or admin rights
        return res.status(403).json({ success: false, message: 'Not authorized to update this service' });
      }
    } else {
      // dev admin preview is allowed to update any service
    }

    // Apply updates and save (use the document to trigger validators)
    Object.assign(serviceDoc, update);
    await serviceDoc.save();

    res.json({ success: true, message: 'Service updated', data: serviceDoc });
  } catch (error) {
    console.error('Error updating service:', error);
    // If validation error from mongoose, return details
    if (error && error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: 'Validation error', errors: messages });
    }
    res.status(500).json({ success: false, message: 'Server error while updating service' });
  }
});

// Delete Service - DELETE
router.delete('/services/:id', optionalAuth, async (req, res) => {
  try {
    const Service = require('../models/Service');
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    const adminPreview = (req.query && String(req.query.adminPreview) === 'true') || (req.headers && (req.headers['x-admin-preview'] === '1' || req.headers['x-admin-preview'] === 'true'));
    const isDevAdmin = adminPreview && process.env.NODE_ENV !== 'production';

    // Admin helper
    const isAdmin = (user) => {
      try {
        const adminEmail = process.env.ADMIN_EMAIL;
        if (adminEmail && user && user.email && user.email === adminEmail) return true;
        if (user && user.userType === 'admin') return true;
      } catch (e) {}
      return false;
    };

    if (!isDevAdmin) {
      if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required' });
      if (String(service.shopOwner) !== String(req.user._id) && !isAdmin(req.user)) {
        return res.status(403).json({ success: false, message: 'Not authorized to delete this service' });
      }
    }

    await service.deleteOne();

    res.json({ success: true, message: 'Service deleted' });
  } catch (error) {
    console.error('Error deleting service:', error);
    res.status(500).json({ success: false, message: 'Server error while deleting service' });
  }
});

// Create New Offer - POST (persist to MongoDB)
router.post('/offers', auth, async (req, res) => {
  try {
    if (req.user.userType !== 'shopOwner') {
      return res.status(403).json({ success: false, message: 'Access denied. Vendor account required.' });
    }

    const {
      title,
      description,
      originalPrice,
      discountedPrice,
      validFrom,
      validUntil,
      serviceId,
      eventTypes,
      offerImage,
      maxUsage
    } = req.body;

    if (!title) return res.status(400).json({ success: false, message: 'Title is required' });

    const discount = originalPrice && discountedPrice && originalPrice > 0
      ? Math.round(((originalPrice - discountedPrice) / originalPrice) * 100)
      : (req.body.discount || 0);

    // Validate serviceId: if it's not a valid ObjectId, store as null to avoid cast errors
    const serviceObjectId = serviceId && mongoose.Types.ObjectId.isValid(serviceId) ? serviceId : null;

    const newOffer = new Offer({
      title,
      description: description || '',
      originalPrice: Number(originalPrice) || 0,
      discountedPrice: Number(discountedPrice) || 0,
      discount,
      validFrom: validFrom ? new Date(validFrom) : undefined,
      validUntil: validUntil ? new Date(validUntil) : undefined,
      serviceId: serviceObjectId,
      eventTypes: Array.isArray(eventTypes) ? eventTypes : (eventTypes ? [eventTypes] : []),
      offerImage: offerImage || '',
      shopOwner: req.user._id,
      maxUsage: Number(maxUsage) || 100,
      status: 'active'
    });

    await newOffer.save();

    res.status(201).json({ success: true, message: 'Offer created successfully', data: newOffer });
  } catch (error) {
    console.error('Error creating offer:', error);
    res.status(500).json({ success: false, message: 'Server error while creating offer' });
  }
});

  // Get single offer by id (vendor must own)
  router.get('/offers/:id', auth, async (req, res) => {
    try {
      if (req.user.userType !== 'shopOwner') return res.status(403).json({ success: false, message: 'Access denied' });
      const offer = await Offer.findById(req.params.id).lean();
      if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });
      if (offer.shopOwner.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
      res.json({ success: true, data: offer });
    } catch (err) {
      console.error('Error fetching offer:', err);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  // Update offer
  router.put('/offers/:id', auth, async (req, res) => {
    try {
      if (req.user.userType !== 'shopOwner') return res.status(403).json({ success: false, message: 'Access denied' });
      const offer = await Offer.findById(req.params.id);
      if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });
      if (offer.shopOwner.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });

      const updatable = ['title','description','originalPrice','discountedPrice','discount','validFrom','validUntil','serviceId','eventTypes','offerImage','maxUsage','status'];
      updatable.forEach(field => {
        if (req.body[field] !== undefined) {
          if (field === 'serviceId') {
            // Validate ObjectId before assigning
            const sid = req.body.serviceId;
            offer.serviceId = sid && mongoose.Types.ObjectId.isValid(sid) ? sid : null;
          } else {
            offer[field] = req.body[field];
          }
        }
      });

      // Recalculate discount if prices provided
      if (req.body.originalPrice && req.body.discountedPrice && Number(req.body.originalPrice) > 0) {
        offer.discount = Math.round(((Number(req.body.originalPrice) - Number(req.body.discountedPrice)) / Number(req.body.originalPrice)) * 100);
      }

      await offer.save();
      res.json({ success: true, message: 'Offer updated', data: offer });
    } catch (err) {
      console.error('Error updating offer:', err);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  // Delete offer
  router.delete('/offers/:id', auth, async (req, res) => {
    try {
      if (req.user.userType !== 'shopOwner') return res.status(403).json({ success: false, message: 'Access denied' });
      const offer = await Offer.findById(req.params.id);
      if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });
      if (offer.shopOwner.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
      await offer.deleteOne();
      res.json({ success: true, message: 'Offer deleted' });
    } catch (err) {
      console.error('Error deleting offer:', err);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

module.exports = router;
