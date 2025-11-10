const express = require('express');
const router = express.Router();

// Send message (contact form)
router.post('/send', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // In a real app, you would save to database and send email
    console.log('Contact form submission:', { name, email, message });

    res.json({
      success: true,
      message: 'Message sent successfully! We will get back to you soon.'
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