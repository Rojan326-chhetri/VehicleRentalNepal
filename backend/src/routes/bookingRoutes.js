const express = require('express');
const { body, query } = require('express-validator');
const {
  previewPricing,
  createBooking,
  createGuestBooking,
  getGuestBooking,
  updatePayment,
  getMyBookings,
  getBooking,
  requestCancellation,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// ──── Public routes (no login) ────

router.get(
  '/pricing',
  [
    query('vehicleId').notEmpty().withMessage('vehicleId is required'),
    query('days').isInt({ min: 1, max: 365 }).withMessage('days must be between 1 and 365'),
  ],
  validate,
  previewPricing
);

router.post(
  '/guest',
  [
    body('vehicleId').notEmpty().withMessage('Vehicle ID is required'),
    body('days').isInt({ min: 1, max: 365 }).withMessage('Duration must be between 1 and 365 days'),
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').notEmpty().withMessage('Phone number is required'),
  ],
  validate,
  createGuestBooking
);

router.get('/guest/:id', getGuestBooking);

router.put(
  '/:id/pay',
  [
    body('paymentMethod').optional().isIn(['cash', 'esewa', 'khalti', 'bank']).withMessage('Invalid payment method'),
  ],
  validate,
  updatePayment
);

// ──── Protected routes (login required) ────

router.use(protect);

router.post(
  '/',
  [
    body('vehicleId').notEmpty().withMessage('Vehicle ID is required'),
    body('days').isInt({ min: 1, max: 365 }).withMessage('Duration must be between 1 and 365 days'),
  ],
  validate,
  createBooking
);

router.get('/', getMyBookings);
router.get('/:id', getBooking);
router.put('/:id/cancel', requestCancellation);

module.exports = router;
