const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const { AppError } = require('../middleware/errorHandler');

// Get all vehicles with filtering, sorting, pagination
const getVehicles = async (req, res, next) => {
  try {
    const {
      type,
      brand,
      transmission,
      fuelType,
      minPrice,
      maxPrice,
      available,
      search,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};
    
    // Only fetch approved or available vehicles for public browse
    if (req.user && req.user.role === 'admin') {
      // Admin sees everything if they bypass or use a specific filter, but by default we don't hide
    } else {
      query.verificationStatus = 'approved';
    }

    if (type) query.type = type;
    if (brand) query.brand = { $regex: brand, $options: 'i' };
    if (transmission) query.transmission = transmission;
    if (fuelType) query.fuelType = fuelType;
    if (available !== undefined) query.available = available === 'true';
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { pricePerDay: 1 };
    if (sort === 'price_desc') sortOption = { pricePerDay: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    if (sort === 'newest') sortOption = { createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);

    const [vehicles, total] = await Promise.all([
      Vehicle.find(query).sort(sortOption).skip(skip).limit(Number(limit)),
      Vehicle.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: vehicles,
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

// Get single vehicle
const getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    res.status(200).json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    next(error);
  }
};

// Check vehicle availability for date range
const checkAvailability = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return next(new AppError('Please provide startDate and endDate', 400));
    }

    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    const conflictingBookings = await Booking.find({
      vehicle: req.params.id,
      status: { $in: ['pending', 'confirmed', 'active'] },
      $or: [
        {
          startDate: { $lte: new Date(endDate) },
          endDate: { $gte: new Date(startDate) },
        },
      ],
    });

    const isAvailable = vehicle.available && conflictingBookings.length === 0;

    res.status(200).json({
      success: true,
      data: {
        available: isAvailable,
        conflictingBookings: conflictingBookings.length,
        vehicle: vehicle.name,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Create vehicle (admin)
const createVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    next(error);
  }
};

// Update vehicle (admin)
const updateVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    res.status(200).json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    next(error);
  }
};

// Delete vehicle (admin)
const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    // Check for active bookings
    const activeBookings = await Booking.countDocuments({
      vehicle: req.params.id,
      status: { $in: ['pending', 'confirmed', 'active'] },
    });

    if (activeBookings > 0) {
      return next(new AppError('Cannot delete vehicle with active bookings', 400));
    }

    await Vehicle.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Vehicle deleted',
    });
  } catch (error) {
    next(error);
  }
};

// User list their own vehicle
const listVehicle = async (req, res, next) => {
  try {
    const vehicleData = {
      ...req.body,
      owner: req.user._id,
      available: false, // Default to false until approved
      verificationStatus: 'pending_verification',
    };

    const vehicle = await Vehicle.create(vehicleData);

    res.status(201).json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    next(error);
  }
};

// Get logged in user's vehicles
const getMyVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({ owner: req.user._id }).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      data: vehicles,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVehicles,
  getVehicle,
  checkAvailability,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  listVehicle,
  getMyVehicles,
};
