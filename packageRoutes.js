const express = require('express');
const router = express.Router();
const Package = require('../models/Package');
const Service = require('../models/Service');
const auth = require('../middleware/authMiddleware');

// Public: list published packages
router.get('/', async (req, res) => {
  try {
    const packages = await Package.find({ isPublished: true }).populate('shopOwner', 'fullName email phone').populate('services.service', 'name price category');
    res.json({ success: true, data: packages });
  } catch (err) {
    console.error('Get packages error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Shop owner: create package
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.userType !== 'shopOwner') return res.status(403).json({ success: false, message: 'Only shop owners may create packages' });

    const { title, description, services = [], price, discountPercent = 0, images = [], isPublished = false, eventTypes = [], capacity } = req.body;

    // Basic validation: ensure supplied services exist
    for (const item of services) {
      if (!item.service) continue;
      const svc = await Service.findById(item.service);
      if (!svc) return res.status(400).json({ success: false, message: `Service ${item.service} not found` });
    }

    const pkg = new Package({
      shopOwner: req.user._id,
      title,
      description,
      services,
      price,
      discountPercent,
      images,
      isPublished,
      eventTypes,
      capacity
    });

    await pkg.save();
    res.json({ success: true, data: pkg });
  } catch (err) {
    console.error('Create package error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Shop owner: update package
router.put('/:id', auth, async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) return res.status(404).json({ success: false, message: 'Package not found' });
    if (String(pkg.shopOwner) !== String(req.user._id) && req.user.userType !== 'admin') return res.status(403).json({ success: false, message: 'Forbidden' });

    Object.assign(pkg, req.body);
    await pkg.save();
    res.json({ success: true, data: pkg });
  } catch (err) {
    console.error('Update package error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get package by id
router.get('/:id', async (req, res) => {
  try {
    const pkg = await Package.findById(req.params.id).populate('shopOwner', 'fullName email phone').populate('services.service', 'name price category');
    if (!pkg) return res.status(404).json({ success: false, message: 'Package not found' });
    res.json({ success: true, data: pkg });
  } catch (err) {
    console.error('Get package error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
