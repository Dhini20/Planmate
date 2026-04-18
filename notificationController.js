const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });
    res.json({ success: true, data: notifications });
  } catch (err) {
    console.error('Get notifications controller error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
