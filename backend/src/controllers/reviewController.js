const Review = require('../models/Review');
const Booking = require('../models/Booking');
const { AppError } = require('../middleware/errorHandler');

// Create a review
exports.createReview = async (req, res, next) => {
  try {
    const { bookingId, rating, comment, isComplaint } = req.body;

    if (!bookingId || !rating || !comment) {
      return next(new AppError('Please provide booking ID, rating, and comment', 400));
    }

    // Verify booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }

    // Ensure it belongs to the user
    if (booking.user.toString() !== req.user._id.toString()) {
      return next(new AppError('You are not authorized to review this booking', 403));
    }

    // Ensure booking is completed
    if (booking.status !== 'completed') {
      return next(new AppError('You can only review completed bookings', 400));
    }

    // Ensure not already reviewed
    if (booking.isReviewed) {
      return next(new AppError('You have already reviewed this booking', 400));
    }

    // Create review
    const review = await Review.create({
      user: req.user._id,
      vehicle: booking.vehicle,
      booking: booking._id,
      rating,
      comment,
      isComplaint: isComplaint || false,
    });

    // Mark booking as reviewed
    booking.isReviewed = true;
    await booking.save({ validateBeforeSave: false });

    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

// Get reviews for a specific vehicle (public)
exports.getVehicleReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ vehicle: req.params.vehicleId })
      .populate('user', 'name')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Get all reported reviews (complaints)
exports.getReportedReviews = async (req, res, next) => {
  try {
    const complaints = await Review.find({ isComplaint: true })
      .populate('user', 'name email')
      .populate('vehicle', 'name')
      .populate('booking')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Delete a review
exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return next(new AppError('Review not found', 404));
    }

    await review.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Review deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
