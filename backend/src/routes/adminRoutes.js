const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getAllBookings, updateBookingStatus } = require('../controllers/bookingController');
const { getAllServices, updateService } = require('../controllers/serviceController');
const { logActivity } = require('../middleware/activityLogger');
const { getCache, setCache, clearAllAdminCache } = require('../config/redis');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const ActivityLog = require('../models/ActivityLog');
const { createNotification } = require('../services/notificationService');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

// ─── Dashboard (cached) ───
router.get('/dashboard', async (req, res, next) => {
  try {
    const cached = await getCache('admin:dashboard');
    if (cached) return res.status(200).json({ success: true, data: cached, cached: true });

    const [
      totalVehicles, availableVehicles,
      totalBookings, activeBookings, pendingBookings,
      totalServices, pendingServices,
      totalUsers, blockedUsers,
      revenueResult,
    ] = await Promise.all([
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ available: true }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'active' }),
      Booking.countDocuments({ status: 'pending' }),
      Service.countDocuments(),
      Service.countDocuments({ status: 'pending' }),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ isBlocked: true }),
      Booking.aggregate([
        { $match: { status: { $in: ['confirmed', 'active', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Booking.aggregate([
      {
        $match: {
          status: { $in: ['confirmed', 'active', 'completed'] },
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$totalPrice' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Monthly bookings (last 6 months)
    const monthlyBookings = await Booking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          total: { $sum: 1 },
          confirmed: {
            $sum: { $cond: [{ $in: ['$status', ['confirmed', 'active', 'completed']] }, 1, 0] },
          },
          cancelled: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Popular vehicles (top 5 by booking count)
    const popularVehicles = await Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: '$vehicle', bookings: { $sum: 1 }, revenue: { $sum: '$totalPrice' } } },
      { $sort: { bookings: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'vehicles', localField: '_id', foreignField: '_id', as: 'vehicle',
        },
      },
      { $unwind: '$vehicle' },
      {
        $project: {
          name: '$vehicle.name', type: '$vehicle.type',
          brand: '$vehicle.brand', image: { $arrayElemAt: ['$vehicle.images', 0] },
          bookings: 1, revenue: 1,
        },
      },
    ]);

    // Category breakdown
    const categoryBreakdown = await Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $lookup: {
          from: 'vehicles', localField: 'vehicle', foreignField: '_id', as: 'v',
        },
      },
      { $unwind: '$v' },
      {
        $group: {
          _id: '$v.type',
          bookings: { $sum: 1 },
          revenue: { $sum: '$totalPrice' },
        },
      },
    ]);

    const recentBookings = await Booking.find()
      .populate('vehicle', 'name type brand')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    const data = {
      stats: {
        totalVehicles, availableVehicles,
        totalBookings, activeBookings, pendingBookings,
        totalServices, pendingServices,
        totalUsers, blockedUsers, totalRevenue,
      },
      monthlyRevenue,
      monthlyBookings,
      popularVehicles,
      categoryBreakdown,
      recentBookings,
    };

    await setCache('admin:dashboard', data, 60);

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// ─── Analytics (cached) ───
router.get('/analytics', async (req, res, next) => {
  try {
    const cached = await getCache('admin:analytics');
    if (cached) return res.status(200).json({ success: true, data: cached, cached: true });

    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const [revenueByMonth, bookingsByType, topVehicles, dailyBookings] = await Promise.all([
      Booking.aggregate([
        { $match: { status: { $in: ['confirmed', 'active', 'completed'] }, createdAt: { $gte: twelveMonthsAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Booking.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $lookup: { from: 'vehicles', localField: 'vehicle', foreignField: '_id', as: 'v' } },
        { $unwind: '$v' },
        { $group: { _id: '$v.type', count: { $sum: 1 }, revenue: { $sum: '$totalPrice' } } },
      ]),
      Booking.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: '$vehicle', bookings: { $sum: 1 }, revenue: { $sum: '$totalPrice' } } },
        { $sort: { bookings: -1 } },
        { $limit: 10 },
        { $lookup: { from: 'vehicles', localField: '_id', foreignField: '_id', as: 'vehicle' } },
        { $unwind: '$vehicle' },
        { $project: { name: '$vehicle.name', type: '$vehicle.type', brand: '$vehicle.brand', bookings: 1, revenue: 1 } },
      ]),
      Booking.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const data = { revenueByMonth, bookingsByType, topVehicles, dailyBookings };
    await setCache('admin:analytics', data, 120);

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

// ─── Booking management ───
router.get('/bookings', getAllBookings);
router.put('/bookings/:id', async (req, res, next) => {
  await updateBookingStatus(req, res, next);
  if (res.statusCode === 200) {
    logActivity(req.user._id, 'booking_status_changed', req.params.id, 'Booking', `Status → ${req.body.status}`, req.ip);
    clearAllAdminCache();
  }
});

// ─── Service management ───
router.get('/services', getAllServices);
router.put('/services/:id', async (req, res, next) => {
  await updateService(req, res, next);
  if (res.statusCode === 200) {
    logActivity(req.user._id, 'service_status_changed', req.params.id, 'Service', `Updated`, req.ip);
    clearAllAdminCache();
  }
});

// ─── User management ───
router.get('/users', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [users, total, blocked] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(query),
      User.countDocuments({ isBlocked: true }),
    ]);

    res.status(200).json({
      success: true,
      data: users,
      stats: { total, blocked },
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

router.put('/users/:id/block', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot block admin' });

    user.isBlocked = true;
    user.blockedAt = new Date();
    await user.save();

    logActivity(req.user._id, 'user_blocked', req.params.id, 'User', `Blocked ${user.email}`, req.ip);

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

router.put('/users/:id/unblock', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isBlocked = false;
    user.blockedAt = undefined;
    await user.save();

    logActivity(req.user._id, 'user_unblocked', req.params.id, 'User', `Unblocked ${user.email}`, req.ip);

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

// ─── License management ───
router.get('/licenses', async (req, res, next) => {
  try {
    const users = await User.find({ licenseStatus: 'pending' }).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});

router.put('/users/:id/license', async (req, res, next) => {
  try {
    const { status } = req.body; // 'verified' or 'rejected'
    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.licenseStatus = status;
    if (status === 'rejected') {
      user.licenseInfo = undefined; // clear out rejected images
    }
    await user.save({ validateBeforeSave: false });

    logActivity(req.user._id, `license_${status}`, req.params.id, 'User', `License ${status} for ${user.email}`, req.ip);

    await createNotification(
      user._id,
      'License Verification Update',
      status === 'verified' 
        ? 'Your driver license has been verified. You can now rent self-drive vehicles.' 
        : 'Your driver license verification was rejected. Please re-upload clear images.',
      'system',
      { status },
      true // send email
    );

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

// ─── Activity log ───
router.get('/activity', async (req, res, next) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [logs, total] = await Promise.all([
      ActivityLog.find()
        .populate('admin', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      ActivityLog.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: logs,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

// ─── Cache management ───
router.post('/cache/clear', async (req, res, next) => {
  try {
    await clearAllAdminCache();
    logActivity(req.user._id, 'cache_cleared', null, 'System', 'Admin cache cleared', req.ip);
    res.status(200).json({ success: true, message: 'Cache cleared' });
  } catch (error) {
    next(error);
  }
});

// ─── Vehicle Verification (P2P Listings) ───
router.get('/pending-vehicles', async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({ verificationStatus: { $in: ['pending_verification', 'under_review'] } })
      .populate('owner', 'name email licenseStatus')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: vehicles });
  } catch (error) {
    next(error);
  }
});

router.put('/pending-vehicles/:id/verify', async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!['approved', 'rejected', 'under_review'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const vehicle = await Vehicle.findById(req.params.id).populate('owner', 'name email');
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

    vehicle.verificationStatus = status;
    if (status === 'approved') {
      vehicle.available = true;
      vehicle.rejectionReason = undefined;
    } else if (status === 'rejected') {
      vehicle.available = false;
      vehicle.rejectionReason = rejectionReason;
    }
    
    await vehicle.save({ validateBeforeSave: false });

    logActivity(req.user._id, `vehicle_${status}`, req.params.id, 'Vehicle', `Vehicle ${status}: ${vehicle.name}`, req.ip);

    // Notify user
    if (vehicle.owner) {
      const title = status === 'approved' ? 'Vehicle Approved' : status === 'rejected' ? 'Vehicle Rejected' : 'Vehicle Under Review';
      const message = status === 'approved' 
        ? `Your vehicle ${vehicle.name} has been approved and is now live on the marketplace.` 
        : status === 'rejected'
        ? `Your vehicle ${vehicle.name} was rejected. Reason: ${rejectionReason}`
        : `Your vehicle ${vehicle.name} is currently under review by our team.`;

      await createNotification(
        vehicle.owner._id,
        title,
        message,
        'system',
        { vehicleId: vehicle._id, status },
        true // Send email
      );
    }

    res.status(200).json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
