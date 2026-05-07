const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isGuest: {
      type: Boolean,
      default: false,
    },
    isReviewed: {
      type: Boolean,
      default: false,
    },
    guestInfo: {
      name: { type: String },
      email: { type: String },
      phone: { type: String },
      address: { type: String },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    totalDays: {
      type: Number,
      required: true,
      min: [1, 'Booking must be at least 1 day'],
    },
    pricePerDay: {
      type: Number,
      required: true,
    },
    subtotal: {
      type: Number,
      required: true,
    },
    discountPercent: {
      type: Number,
      default: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled', 'cancel_requested'],
      default: 'pending',
    },
    cancelRequest: {
      reason: { type: String },
      paymentStatement: { type: String },
      requestedAt: { type: Date }
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'refunded'],
      default: 'unpaid',
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'esewa', 'khalti', 'bank'],
      default: 'cash',
    },
    pickupLocation: {
      type: String,
      default: 'Kathmandu',
    },
    dropoffLocation: {
      type: String,
      default: 'Kathmandu',
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    rentalType: {
      type: String,
      enum: ['self-drive', 'with-driver'],
      default: 'self-drive',
    },
    driverCost: {
      type: Number,
      default: 0,
    },
    licenseInfo: {
      licenseNumber: { type: String },
      frontImage: { type: String }, // Base64
      backImage: { type: String }, // Base64
      providePhysical: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.pre('validate', function (next) {
  if (this.isGuest) {
    if (!this.guestInfo?.name || !this.guestInfo?.email || !this.guestInfo?.phone) {
      return next(new Error('Guest name, email, and phone are required'));
    }
  } else if (!this.user) {
    return next(new Error('User or guest info is required'));
  }
  if (this.startDate && this.endDate) {
    if (this.startDate >= this.endDate) {
      return next(new Error('End date must be after start date'));
    }
  }
  next();
});

bookingSchema.index({ user: 1, status: 1 });
bookingSchema.index({ vehicle: 1, startDate: 1, endDate: 1 });
bookingSchema.index({ 'guestInfo.email': 1 });

module.exports = mongoose.model('Booking', bookingSchema);
