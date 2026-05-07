const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    type: {
      type: String,
      enum: ['repair', 'modification'],
      required: [true, 'Service type is required'],
    },
    vehicleInfo: {
      make: { type: String, required: [true, 'Vehicle make is required'] },
      model: { type: String, required: [true, 'Vehicle model is required'] },
      year: { type: Number, required: [true, 'Vehicle year is required'] },
      plateNumber: { type: String },
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'emergency'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    estimatedCost: {
      type: Number,
      default: 0,
    },
    adminNotes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

serviceSchema.index({ user: 1, status: 1 });
serviceSchema.index({ type: 1, status: 1 });

module.exports = mongoose.model('Service', serviceSchema);
