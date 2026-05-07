const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');
const { calculatePricing, DISCOUNT_TIERS, PRESET_DURATIONS } = require('../utils/pricing');
const { createNotification } = require('../services/notificationService');

// Shared: compute dates, check availability, calculate pricing
const prepareDuration = async (vehicleId, days, next, customStartDate, withDriver = false) => {
  const numDays = parseInt(days, 10);
  if (!numDays || numDays < 1) { next(new AppError('Duration must be at least 1 day', 400)); return null; }
  if (numDays > 365) { next(new AppError('Duration cannot exceed 365 days', 400)); return null; }

  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle) { next(new AppError('Vehicle not found', 404)); return null; }
  if (!vehicle.available) { next(new AppError('Vehicle is not available for rental', 400)); return null; }
  if (withDriver && vehicle.type === 'bike') { next(new AppError('Driver option is not available for bikes', 400)); return null; }

  let startDate;
  if (customStartDate) {
    startDate = new Date(customStartDate);
    if (isNaN(startDate.getTime())) { next(new AppError('Invalid pickup date', 400)); return null; }
    startDate.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (startDate < today) { next(new AppError('Pickup date cannot be in the past', 400)); return null; }
  } else {
    startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() + 1);
  }

  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + numDays);

  const overlapping = await Booking.findOne({
    vehicle: vehicleId,
    status: { $in: ['pending', 'confirmed', 'active'] },
    startDate: { $lte: endDate },
    endDate: { $gte: startDate },
  });

  if (overlapping) { next(new AppError('Vehicle is already booked for the selected period', 400)); return null; }

  const pricing = calculatePricing(vehicle.pricePerDay, numDays, withDriver);
  return { vehicle, numDays, startDate, endDate, pricing };
};

// Preview pricing (public)
const previewPricing = async (req, res, next) => {
  try {
    const { vehicleId, days, withDriver } = req.query;
    if (!vehicleId || !days) return next(new AppError('vehicleId and days are required', 400));

    const numDays = parseInt(days, 10);
    const isWithDriver = withDriver === 'true';
    if (numDays < 1 || numDays > 365) return next(new AppError('Duration must be between 1 and 365 days', 400));

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return next(new AppError('Vehicle not found', 404));

    const pricing = calculatePricing(vehicle.pricePerDay, numDays, isWithDriver);
    const presets = PRESET_DURATIONS.map((d) => ({
      days: d,
      ...calculatePricing(vehicle.pricePerDay, d, isWithDriver),
      isBestValue: d === 7,
    }));

    res.status(200).json({
      success: true,
      data: { vehicle: { _id: vehicle._id, name: vehicle.name, pricePerDay: vehicle.pricePerDay }, selectedDays: numDays, pricing, presets, discountTiers: DISCOUNT_TIERS },
    });
  } catch (error) { next(error); }
};

// Authenticated booking
const createBooking = async (req, res, next) => {
  try {
    const { vehicleId, days, pickupDate, pickupLocation, dropoffLocation, notes, rentalType, licenseNumber, licenseFront, licenseBack, providePhysical } = req.body;
    
    const isWithDriver = rentalType === 'with-driver';
    if (!isWithDriver && !providePhysical && (!licenseNumber || !licenseFront || !licenseBack)) {
      return next(new AppError('License details are required for self-drive unless providing physically', 400));
    }

    const prep = await prepareDuration(vehicleId, days, next, pickupDate, isWithDriver);
    if (!prep) return;
    const { vehicle, numDays, startDate, endDate, pricing } = prep;

    const booking = await Booking.create({
      user: req.user._id, isGuest: false, vehicle: vehicleId, startDate, endDate,
      totalDays: numDays, pricePerDay: vehicle.pricePerDay,
      subtotal: pricing.subtotal, discountPercent: pricing.discountPercent,
      discountAmount: pricing.discount, driverCost: pricing.driverCharge, totalPrice: pricing.total,
      pickupLocation: pickupLocation || 'Kathmandu', dropoffLocation: dropoffLocation || 'Kathmandu', notes,
      rentalType: rentalType || 'self-drive',
      licenseInfo: {
        licenseNumber,
        frontImage: licenseFront,
        backImage: licenseBack,
        providePhysical,
      }
    });

    if (!isWithDriver && !providePhysical && licenseFront && licenseBack) {
      const user = await User.findById(req.user._id);
      if (user && user.licenseStatus === 'not_verified') {
        user.licenseStatus = 'pending';
        user.licenseInfo = {
          licenseNumber,
          frontImage: licenseFront,
          backImage: licenseBack,
        };
        await user.save({ validateBeforeSave: false });
      }
    }

    const populated = await Booking.findById(booking._id)
      .populate('vehicle', 'name type brand images pricePerDay')
      .populate('user', 'name email');

    // Trigger Notification
    await createNotification(
      req.user._id,
      'Booking Confirmed',
      `Your booking for ${populated.vehicle.name} has been successfully created.`,
      'booking',
      { bookingId: booking._id },
      true // send email
    );

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) { next(error); }
};

// Guest checkout (public)
const createGuestBooking = async (req, res, next) => {
  try {
    const { vehicleId, days, pickupDate, name, email, phone, address, lat, lng, pickupLocation, dropoffLocation, notes, paymentMethod, rentalType, licenseNumber, licenseFront, licenseBack, providePhysical } = req.body;

    if (!name?.trim()) return next(new AppError('Name is required', 400));
    if (!email?.trim()) return next(new AppError('Email is required', 400));
    if (!phone?.trim()) return next(new AppError('Phone number is required', 400));

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return next(new AppError('Invalid email format', 400));

    const phoneClean = phone.replace(/[^0-9+]/g, '');
    if (phoneClean.length < 7) return next(new AppError('Invalid phone number', 400));

    const isWithDriver = rentalType === 'with-driver';
    if (!isWithDriver && !providePhysical && (!licenseNumber || !licenseFront || !licenseBack)) {
      return next(new AppError('License details are required for self-drive unless providing physically', 400));
    }

    const prep = await prepareDuration(vehicleId, days, next, pickupDate, isWithDriver);
    if (!prep) return;
    const { vehicle, numDays, startDate, endDate, pricing } = prep;

    const booking = await Booking.create({
      isGuest: true,
      guestInfo: {
        name: name.trim(), email: email.trim().toLowerCase(), phone: phoneClean,
        address: address?.trim() || '',
        coordinates: (lat && lng) ? { lat: Number(lat), lng: Number(lng) } : undefined,
      },
      vehicle: vehicleId, startDate, endDate,
      totalDays: numDays, pricePerDay: vehicle.pricePerDay,
      subtotal: pricing.subtotal, discountPercent: pricing.discountPercent,
      discountAmount: pricing.discount, driverCost: pricing.driverCharge, totalPrice: pricing.total,
      paymentMethod: paymentMethod || 'cash',
      pickupLocation: pickupLocation || 'Kathmandu', dropoffLocation: dropoffLocation || 'Kathmandu', notes,
      rentalType: rentalType || 'self-drive',
      licenseInfo: {
        licenseNumber,
        frontImage: licenseFront,
        backImage: licenseBack,
        providePhysical,
      }
    });

    const populated = await Booking.findById(booking._id)
      .populate('vehicle', 'name type brand images pricePerDay');

    res.status(201).json({ success: true, data: populated });
  } catch (error) { next(error); }
};

// Get guest booking (public — for payment page)
const getGuestBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('vehicle', 'name type brand model images pricePerDay features seats transmission fuelType');
    if (!booking) return next(new AppError('Booking not found', 404));
    if (!booking.isGuest) return next(new AppError('Not a guest booking', 400));
    res.status(200).json({ success: true, data: booking });
  } catch (error) { next(error); }
};

// Process payment (public)
const updatePayment = async (req, res, next) => {
  try {
    const { paymentMethod } = req.body;
    const booking = await Booking.findById(req.params.id)
      .populate('vehicle', 'name type brand images pricePerDay');
    if (!booking) return next(new AppError('Booking not found', 404));

    booking.paymentStatus = 'paid';
    booking.paymentMethod = paymentMethod || booking.paymentMethod;
    booking.status = 'confirmed';
    await booking.save();

    res.status(200).json({ success: true, data: booking });
  } catch (error) { next(error); }
};

// User bookings
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('vehicle', 'name type brand images pricePerDay')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: bookings });
  } catch (error) { next(error); }
};

// Single booking (authenticated)
const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('vehicle', 'name type brand model images pricePerDay features seats transmission fuelType')
      .populate('user', 'name email phone');
    if (!booking) return next(new AppError('Booking not found', 404));
    if (booking.user && booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to view this booking', 403));
    }
    res.status(200).json({ success: true, data: booking });
  } catch (error) { next(error); }
};

// Request Cancellation
const requestCancellation = async (req, res, next) => {
  try {
    const { reason, paymentStatement } = req.body;
    
    if (!reason || !paymentStatement) {
      return next(new AppError('Reason and payment confirmation statement are required', 400));
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) return next(new AppError('Booking not found', 404));
    
    if (booking.user && booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Not authorized to cancel this booking', 403));
    }
    
    if (['completed', 'cancelled', 'cancel_requested'].includes(booking.status)) {
      return next(new AppError(`Booking is already ${booking.status}`, 400));
    }
    
    booking.status = 'cancel_requested';
    booking.cancelRequest = {
      reason,
      paymentStatement,
      requestedAt: new Date()
    };
    
    await booking.save();
    
    res.status(200).json({ success: true, data: booking });
  } catch (error) { next(error); }
};

// All bookings (admin)
const getAllBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    const skip = (Number(page) - 1) * Number(limit);
    const [bookings, total] = await Promise.all([
      Booking.find(query).populate('vehicle', 'name type brand images pricePerDay').populate('user', 'name email phone').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Booking.countDocuments(query),
    ]);
    res.status(200).json({ success: true, data: bookings, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
  } catch (error) { next(error); }
};

// Update status (admin)
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'active', 'completed', 'cancelled', 'cancel_requested'];
    if (!validStatuses.includes(status)) return next(new AppError('Invalid status', 400));
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true })
      .populate('vehicle', 'name type brand images pricePerDay').populate('user', 'name email phone');
    if (!booking) return next(new AppError('Booking not found', 404));

    if (booking.user) {
      await createNotification(
        booking.user._id,
        'Booking Status Updated',
        `Your booking for ${booking.vehicle?.name} is now ${status}.`,
        'booking',
        { bookingId: booking._id, status },
        true // send email
      );
    }

    res.status(200).json({ success: true, data: booking });
  } catch (error) { next(error); }
};

module.exports = {
  previewPricing,
  createBooking,
  createGuestBooking,
  getGuestBooking,
  updatePayment,
  getMyBookings,
  getBooking,
  requestCancellation,
  getAllBookings,
  updateBookingStatus,
};
