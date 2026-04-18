const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Notification = require('../models/Notification');
const sendEmail = require('../utils/sendEmail');

// Get user notifications (including system notifications where userEmail is empty)
router.get('/', auth, async (req, res) => {
  try {
    const userEmail = req.user && req.user.email;
    const query = { $or: [ { userEmail: userEmail }, { userEmail: { $exists: false } }, { userEmail: '' } ] };
    const notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(100);

    res.json({ success: true, data: notifications.map(n => ({ id: n._id, type: n.type || 'info', message: n.message, time: n.createdAt, read: n.read })) });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Mark all notifications for this user as read
router.post('/mark-read', auth, async (req, res) => {
  try {
    const userEmail = req.user && req.user.email;
    if (!userEmail) return res.status(400).json({ success: false, message: 'user email not available' });

    await Notification.updateMany({ userEmail: userEmail, read: { $ne: true } }, { $set: { read: true } });
    res.json({ success: true, message: 'Notifications marked read' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Public notifications (system notifications) - no auth required
router.get('/public', async (req, res) => {
  try {
    const notifications = await Notification.find({ $or: [ { userEmail: { $exists: false } }, { userEmail: '' } ] }).sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: notifications.map(n => ({ id: n._id, type: n.type || 'info', message: n.message, time: n.createdAt, read: n.read })) });
  } catch (error) {
    console.error('Get public notifications error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Mark public (system) notifications read
router.post('/mark-read-public', async (req, res) => {
  try {
    await Notification.updateMany({ $or: [ { userEmail: { $exists: false } }, { userEmail: '' } ], read: { $ne: true } }, { $set: { read: true } });
    res.json({ success: true, message: 'Public notifications marked read' });
  } catch (error) {
    console.error('Mark read public error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Send a single notification (persist)
router.post('/send', auth, async (req, res) => {
  try {
    const { toUserEmail, message, type = 'info', data = {} } = req.body;
    if (!toUserEmail) return res.status(400).json({ success: false, message: 'toUserEmail required' });

    const note = await Notification.create({ userEmail: toUserEmail, message, type, data });

    // Optionally send email to admin or owner if configured
    if (process.env.ADMIN_EMAIL) {
      try {
        await sendEmail({ email: process.env.ADMIN_EMAIL, subject: `Notification: ${type}`, message: `<p>${message}</p>` });
      } catch (e) {
        console.warn('Failed to email admin:', e.message);
      }
    }

    res.json({ success: true, data: { id: note._id } });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Batch notification to all subscribers (simulation)
router.post('/batch', auth, async (req, res) => {
  try {
    const { subject, message } = req.body;
    const subsPath = require('path').join(__dirname, '..', 'subscribers.json');
    const fs = require('fs');
    let recipients = [];
    try {
      const raw = fs.readFileSync(subsPath, 'utf8');
      recipients = JSON.parse(raw);
    } catch (e) {
      console.warn('No subscribers file or invalid JSON', e.message);
    }

    // Simulate sending: log each recipient
    recipients.forEach(r => console.log(`Batch notify ${r}: ${subject} - ${message}`));

    res.json({ success: true, message: 'Batch notification simulated', recipientsCount: recipients.length });
  } catch (error) {
    console.error('Batch notification error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;