const express = require('express');
const { body } = require('express-validator');
const { register, login, logout, getMe, updateProfile, forgotPassword, resetPassword, updateLicense, requestOTP, updateSecurity } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post('/logout', protect, logout);

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('phone')
      .optional()
      .matches(/^(\+977)?[0-9]{10}$/)
      .withMessage('Please provide a valid Nepal phone number'),
  ],
  validate,
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

router.post(
  '/forgot-password',
  [body('email').isEmail().withMessage('Please provide a valid email')],
  validate,
  forgotPassword
);

router.post(
  '/reset-password',
  [
    body('token').notEmpty().withMessage('Reset token is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  resetPassword
);

router.get('/me', protect, getMe);

router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('phone')
      .optional()
      .matches(/^(\+977)?[0-9]{10}$/)
      .withMessage('Please provide a valid Nepal phone number'),
  ],
  validate,
  updateProfile
);

router.put('/profile/license', protect, updateLicense);

// OTP Security Routes
router.post('/profile/request-otp', protect, requestOTP);
router.put('/profile/security', protect, updateSecurity);

module.exports = router;

