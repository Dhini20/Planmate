const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const auth = require('../middleware/authMiddleware');
const optionalAuth = require('../middleware/optionalAuth');

// Public: list reviews (optional query: serviceId, shopOwner)
router.get('/', reviewController.listReviews);

// Admin: list all reviews (including hidden)
router.get('/admin', auth, reviewController.adminListReviews);

// Public: submit a review (optional auth - attach user if token provided)
router.post('/', optionalAuth, reviewController.createReview);

// Authenticated: get reviews written by the logged-in user
router.get('/my', auth, reviewController.getMyReviews);

// Authenticated: update a review owned by the logged-in user
router.put('/:id', auth, reviewController.updateOwnReview);

// Vendor/Admin: update visibility
router.put('/:id/visibility', auth, reviewController.updateVisibility);

// Authenticated: delete a review (owner, vendor, or admin)
router.delete('/:id', auth, reviewController.deleteReview);

module.exports = router;