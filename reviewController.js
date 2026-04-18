const Review = require('../models/Review');

// Public: list reviews (optionally filter by serviceId or shopOwner)
exports.listReviews = async (req, res) => {
  try {
    const { serviceId, shopOwner } = req.query;
    const filter = { visible: true };
    if (serviceId) filter.serviceId = serviceId;
    if (shopOwner) filter.shopOwner = shopOwner;

    const reviews = await Review.find(filter).sort({ createdAt: -1 })
      .populate('serviceId', 'name title')
      .populate('customerId', 'fullName email')
      .lean();

    // attach customerName from customerId if missing
    const normalized = reviews.map(r => ({
      ...r,
      customerName: r.customerName || (r.customerId ? (r.customerId.fullName || r.customerId.email || 'Customer') : 'Customer'),
      customerEmail: r.customerEmail || (r.customerId ? r.customerId.email : '')
    }));

    const summary = {
      totalReviews: normalized.length,
      averageRating: normalized.length ? Math.round((normalized.reduce((s, r) => s + r.rating, 0) / normalized.length) * 10) / 10 : 0
    };

    res.json({ success: true, data: normalized, summary });
  } catch (err) {
    console.error('Error listing reviews:', err);
    res.status(500).json({ success: false, message: 'Server error while listing reviews' });
  }
};

// Public: create review
exports.createReview = async (req, res) => {
  try {
    const { customerName, customerEmail, rating, comment, serviceId, shopOwner, images, wouldRecommend } = req.body;

    // Optional auth: populate customer info if authenticated
    if (req.user) {
      // prefer authenticated user's details
      const u = req.user;
      req.body.customerId = u._id;
      req.body.customerName = req.body.customerName || (u.fullName || `${u.firstName || ''} ${u.lastName || ''}`).trim() || 'Customer';
      req.body.customerEmail = req.body.customerEmail || u.email || '';
    }

    // Determine shop owner from service if not provided
    let resolvedShopOwner = shopOwner || null;
    let resolvedShopId = null;
    if (serviceId) {
      const Service = require('../models/Service');
      const svc = await Service.findById(serviceId).lean();
      if (svc) {
        resolvedShopOwner = svc.shopOwner || resolvedShopOwner;
        // try to find a Shop document owned by the service owner
        const Shop = require('../models/Shop');
        const shop = await Shop.findOne({ owner: svc.shopOwner }).lean();
        if (shop) resolvedShopId = shop._id;
      }
    }

    if (!resolvedShopOwner) {
      return res.status(400).json({ success: false, message: 'shopOwner or serviceId is required' });
    }

    const newReview = new Review({
      customerId: req.body.customerId || null,
      customerName: req.body.customerName || customerName || 'Customer',
      customerEmail: req.body.customerEmail || customerEmail || '',
      rating: Number(rating),
      comment,
      serviceId: serviceId || null,
      shopOwner: resolvedShopOwner,
      shopId: resolvedShopId,
      images: Array.isArray(images) ? images : [],
      wouldRecommend: wouldRecommend !== undefined ? !!wouldRecommend : true
    });

    await newReview.save();
    res.status(201).json({ success: true, message: 'Review submitted', data: newReview });
  } catch (err) {
    console.error('Error creating review:', err);
    res.status(500).json({ success: false, message: 'Server error while creating review' });
  }
};

// Vendor: get reviews for authenticated vendor
exports.getVendorReviews = async (req, res) => {
  try {
    if (req.user.userType !== 'shopOwner') return res.status(403).json({ success: false, message: 'Access denied' });
    const reviews = await Review.find({ shopOwner: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: reviews });
  } catch (err) {
    console.error('Error fetching vendor reviews:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Vendor: get single review
exports.getReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id).lean();
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    if (review.shopOwner.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
    res.json({ success: true, data: review });
  } catch (err) {
    console.error('Error fetching review:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Vendor: reply to a review
exports.replyToReview = async (req, res) => {
  try {
    const { reply } = req.body;
    if (!reply || !reply.trim()) return res.status(400).json({ success: false, message: 'Reply required' });

    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    if (review.shopOwner.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });

    review.response = reply;
    await review.save();
    res.json({ success: true, message: 'Reply saved', data: review });
  } catch (err) {
    console.error('Error replying to review:', err);
    res.status(500).json({ success: false, message: 'Server error while replying' });
  }
};

// Helper: admin check
const isAdmin = (user) => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail && user && user.email && user.email === adminEmail) return true;
    if (user && user.userType === 'admin') return true;
  } catch (e) {}
  return false;
};

// Admin: list all reviews (including hidden)
exports.adminListReviews = async (req, res) => {
  try {
    if (!isAdmin(req.user)) return res.status(403).json({ success: false, message: 'Admin privileges required' });
    const reviews = await Review.find({}).sort({ createdAt: -1 })
      .populate('serviceId', 'name title')
      .populate('customerId', 'fullName email')
      .lean();

    res.json({ success: true, data: reviews });
  } catch (err) {
    console.error('Error listing all reviews (admin):', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Vendor/Admin: update visibility
exports.updateVisibility = async (req, res) => {
  try {
    const { visible } = req.body;
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    // Allow shop owner OR admin to update visibility
    if (review.shopOwner.toString() !== req.user._id.toString() && !isAdmin(req.user)) return res.status(403).json({ success: false, message: 'Not authorized' });

    review.visible = !!visible;
    await review.save();
    res.json({ success: true, message: 'Visibility updated', data: review });
  } catch (err) {
    console.error('Error updating visibility:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Vendor/Admin: delete review
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    // Allow review owner, shop owner, or admin to delete
    const isOwner = review.customerId && review.customerId.toString() === req.user._id.toString();
    const isShopOwner = review.shopOwner && review.shopOwner.toString() === req.user._id.toString();
    if (!isOwner && !isShopOwner && !isAdmin(req.user)) return res.status(403).json({ success: false, message: 'Not authorized' });

    await review.deleteOne();
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    console.error('Error deleting review:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Authenticated: get reviews written by the logged-in user
exports.getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ customerId: req.user._id }).sort({ createdAt: -1 })
      .populate('serviceId', 'name title')
      .populate('shopId', 'shopName')
      .lean();

    const normalized = reviews.map(r => ({
      ...r,
      customerName: r.customerName || (req.user ? (req.user.fullName || req.user.email || 'Customer') : 'Customer'),
      customerEmail: r.customerEmail || (req.user ? req.user.email : '')
    }));

    res.json({ success: true, data: normalized });
  } catch (err) {
    console.error('Error fetching user reviews:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Authenticated: update a review owned by the logged-in user
exports.updateOwnReview = async (req, res) => {
  try {
    const { id } = req.params;
    const allowed = ['rating', 'comment', 'images', 'wouldRecommend'];
    const changes = {};
    for (const k of allowed) if (req.body[k] !== undefined) changes[k] = req.body[k];

    const review = await Review.findById(id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    if (!review.customerId || review.customerId.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });

    Object.assign(review, changes);
    await review.save();
    res.json({ success: true, message: 'Review updated', data: review });
  } catch (err) {
    console.error('Error updating review:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Authenticated: delete a review owned by the logged-in user
exports.deleteOwnReview = async (req, res) => {
  try {
    const { id } = req.params;
    const review = await Review.findById(id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    if (!review.customerId || review.customerId.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });

    await review.deleteOne();
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    console.error('Error deleting review:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
