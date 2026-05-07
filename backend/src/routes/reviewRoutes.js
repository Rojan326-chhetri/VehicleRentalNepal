const express = require('express');
const { createReview, getVehicleReviews, getReportedReviews, deleteReview } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public route to fetch reviews for a vehicle
router.get('/vehicle/:vehicleId', getVehicleReviews);

// Protected routes
router.use(protect);
router.post('/', createReview);

// Admin only routes
router.use(authorize('admin'));
router.get('/reported', getReportedReviews);
router.delete('/:id', deleteReview);

module.exports = router;
