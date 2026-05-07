const Service = require('../models/Service');
const { AppError } = require('../middleware/errorHandler');

// Create a service request
const createServiceRequest = async (req, res, next) => {
  try {
    const { type, vehicleInfo, description, urgency } = req.body;

    const service = await Service.create({
      user: req.user._id,
      type,
      vehicleInfo,
      description,
      urgency,
    });

    res.status(201).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

// Get current user's service requests
const getMyServices = async (req, res, next) => {
  try {
    const services = await Service.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

// Get single service request
const getService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('user', 'name email phone');

    if (!service) {
      return next(new AppError('Service request not found', 404));
    }

    if (service.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to view this service request', 403));
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

// Get all service requests (admin)
const getAllServices = async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;

    const skip = (Number(page) - 1) * Number(limit);

    const [services, total] = await Promise.all([
      Service.find(query)
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Service.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: services,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update service request (admin)
const updateService = async (req, res, next) => {
  try {
    const { status, estimatedCost, adminNotes } = req.body;

    const updates = {};
    if (status) updates.status = status;
    if (estimatedCost !== undefined) updates.estimatedCost = estimatedCost;
    if (adminNotes) updates.adminNotes = adminNotes;

    const service = await Service.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('user', 'name email phone');

    if (!service) {
      return next(new AppError('Service request not found', 404));
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createServiceRequest,
  getMyServices,
  getService,
  getAllServices,
  updateService,
};
