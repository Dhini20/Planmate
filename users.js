const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');

// Get current user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { fullName, email, contactNumber, address, bio } = req.body;

    const update = {};
    if (fullName !== undefined) update.fullName = fullName;
    if (email !== undefined) update.email = email;
    if (contactNumber !== undefined) update.contactNumber = contactNumber;
    if (address !== undefined) update.address = address;
    if (bio !== undefined) update.bio = bio;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      update,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Delete user profile (account deletion)
router.delete('/profile', auth, async (req, res) => {
  try {
    // Remove the user record
    await User.findByIdAndDelete(req.user._id);

    // Optionally: cascade-delete related data here (bookings, services, etc.)

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Get all users (admin only - optional)
router.get('/', auth, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// Helper to determine admin access: allows requests from a user whose email matches ADMIN_EMAIL env var
const isAdmin = (user) => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail && user && user.email && user.email === adminEmail) return true;
    // fallback: if user has an admin role in the DB in future
    if (user && user.userType === 'admin') return true;
  } catch (e) {}
  return false;
};

// Toggle active status (suspend / activate)
router.put('/:id/status', auth, async (req, res) => {
  try {
    if (!isAdmin(req.user)) return res.status(403).json({ success: false, message: 'Admin privileges required' });

    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') return res.status(400).json({ success: false, message: 'Invalid isActive value' });

    const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, message: 'User status updated', data: user });
  } catch (err) {
    console.error('Toggle status error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Toggle verified flag (approve/revoke verification)
router.put('/:id/verify', auth, async (req, res) => {
  try {
    if (!isAdmin(req.user)) return res.status(403).json({ success: false, message: 'Admin privileges required' });

    const { isVerified } = req.body;
    if (typeof isVerified !== 'boolean') return res.status(400).json({ success: false, message: 'Invalid isVerified value' });

    const user = await User.findByIdAndUpdate(req.params.id, { isVerified }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, message: 'User verification updated', data: user });
  } catch (err) {
    console.error('Toggle verification error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete a user (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (!isAdmin(req.user)) return res.status(403).json({ success: false, message: 'Admin privileges required' });

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Optionally: cascade-delete related data here (bookings, services, etc.)

    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Profile image update endpoint
// Accepts JSON body { profileImage: '<dataURL or base64>' }
router.put('/profile-image', auth, async (req, res) => {
  try {
    const { profileImage } = req.body;
    if (!profileImage) return res.status(400).json({ success: false, message: 'No image provided' });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.profileImage = profileImage;
    await user.save();

    res.json({ success: true, message: 'Profile image updated', data: user });
  } catch (err) {
    console.error('Profile image update error:', err);
    res.status(500).json({ success: false, message: 'Server error updating profile image' });
  }
});

module.exports = router;