const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      // Optional: seeded vehicles won't have an owner
    },
    verificationStatus: {
      type: String,
      enum: ['approved', 'pending_verification', 'under_review', 'rejected'],
      default: 'approved', // Default to approved so existing vehicles work
    },
    documents: {
      citizenship: String,
      vehiclePaper: String,
      passportPhoto: String,
    },
    rejectionReason: String,
    name: {
      type: String,
      required: [true, 'Vehicle name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    type: {
      type: String,
      required: [true, 'Vehicle type is required'],
      enum: ['car', 'bike', 'jeep'],
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
    },
    model: {
      type: String,
      required: [true, 'Model is required'],
      trim: true,
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Price per day is required'],
      min: [0, 'Price cannot be negative'],
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    images: [
      {
        type: String,
      },
    ],
    features: [
      {
        type: String,
      },
    ],
    seats: {
      type: Number,
      default: 4,
    },
    transmission: {
      type: String,
      enum: ['manual', 'automatic'],
      default: 'manual',
    },
    fuelType: {
      type: String,
      enum: ['petrol', 'diesel', 'electric', 'hybrid'],
      default: 'petrol',
    },
    available: {
      type: Boolean,
      default: true,
    },
    location: {
      type: String,
      default: 'Kathmandu',
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

vehicleSchema.index({ type: 1, available: 1 });
vehicleSchema.index({ pricePerDay: 1 });
vehicleSchema.index({ brand: 1 });

module.exports = mongoose.model('Vehicle', vehicleSchema);
