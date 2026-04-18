const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

// Send message (contact form) - save to DB
router.post('/send', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Please provide name, email and message.' });
    }

    const newMessage = new Message({ name, email, message });
    await newMessage.save();

    console.log('Saved contact message:', { id: newMessage._id, name, email });

    res.json({
      success: true,
      message: 'Message sent successfully! We will get back to you soon.',
      data: { id: newMessage._id }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message'
    });
  }
});

// Get all messages (admin only)
router.get('/', async (req, res) => {
  try {
    // In a real app, you would fetch from database
    res.json({
      success: true,
      data: [],
      message: 'No messages found'
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;