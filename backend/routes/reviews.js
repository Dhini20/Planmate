const express = require('express');
const router = express.Router();

// Placeholder routes - you can implement these later
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: [],
    message: 'No reviews found'
  });
});

router.post('/', (req, res) => {
  res.json({
    success: true,
    message: 'Review submitted successfully'
  });
});

module.exports = router;