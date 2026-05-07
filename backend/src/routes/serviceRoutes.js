const express = require('express');
const { body } = require('express-validator');
const {
  createServiceRequest,
  getMyServices,
  getService,
} = require('../controllers/serviceController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('type').isIn(['repair', 'modification']).withMessage('Type must be repair or modification'),
    body('vehicleInfo.make').trim().notEmpty().withMessage('Vehicle make is required'),
    body('vehicleInfo.model').trim().notEmpty().withMessage('Vehicle model is required'),
    body('vehicleInfo.year').isNumeric().withMessage('Vehicle year is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
  ],
  validate,
  createServiceRequest
);

router.get('/', getMyServices);
router.get('/:id', getService);

module.exports = router;
