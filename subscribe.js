const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const SUBSCRIBERS_FILE = path.join(__dirname, '..', 'subscribers.json');

// Ensure subscribers file exists
const ensureFile = async () => {
  try {
    await fs.promises.access(SUBSCRIBERS_FILE);
  } catch (err) {
    await fs.promises.writeFile(SUBSCRIBERS_FILE, JSON.stringify([]), 'utf8');
  }
};

// POST /api/subscribe
router.post('/', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    await ensureFile();
    const raw = await fs.promises.readFile(SUBSCRIBERS_FILE, 'utf8');
    let list = [];
    try { list = JSON.parse(raw || '[]'); } catch (e) { list = []; }

    // Avoid duplicates
    if (list.includes(email)) {
      return res.json({ success: true, message: 'You are already subscribed.' });
    }

    list.push(email);
    await fs.promises.writeFile(SUBSCRIBERS_FILE, JSON.stringify(list, null, 2), 'utf8');

    console.log('New subscriber:', email);

    return res.json({ success: true, message: 'Subscribed successfully.' });
  } catch (error) {
    console.error('Subscribe error:', error);
    return res.status(500).json({ success: false, message: 'Failed to subscribe.' });
  }
});

module.exports = router;
