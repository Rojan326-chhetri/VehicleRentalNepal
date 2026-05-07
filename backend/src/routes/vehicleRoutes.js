const express = require('express');
const { body } = require('express-validator');
const {
  getVehicles,
  getVehicle,
  checkAvailability,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  listVehicle,
  getMyVehicles,
} = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Optional auth middleware
const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    }
  } catch (error) {
    // ignore
  }
  next();
};

// Public routes
// getVehicles can be accessed by public or user
router.get('/', optionalAuth, getVehicles);

router.get('/:id', getVehicle);
router.get('/:id/availability', checkAvailability);

// Authenticated user routes
router.get('/user/my-vehicles', protect, getMyVehicles);
router.post(
  '/list',
  protect,
  [
    body('name').trim().notEmpty().withMessage('Vehicle name is required'),
    body('type').isIn(['car', 'bike', 'jeep']).withMessage('Type must be car, bike, or jeep'),
    body('brand').trim().notEmpty().withMessage('Brand is required'),
    body('model').trim().notEmpty().withMessage('Model is required'),
    body('year').isNumeric().withMessage('Year must be a number'),
    body('pricePerDay').isNumeric().withMessage('Price per day must be a number'),
  ],
  validate,
  listVehicle
);

// Admin routes
router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Vehicle name is required'),
    body('type').isIn(['car', 'bike', 'jeep']).withMessage('Type must be car, bike, or jeep'),
    body('brand').trim().notEmpty().withMessage('Brand is required'),
    body('model').trim().notEmpty().withMessage('Model is required'),
    body('year').isNumeric().withMessage('Year must be a number'),
    body('pricePerDay').isNumeric().withMessage('Price per day must be a number'),
  ],
  validate,
  createVehicle
);

router.put('/:id', protect, authorize('admin'), updateVehicle);
router.delete('/:id', protect, authorize('admin'), deleteVehicle);

module.exports = router;
