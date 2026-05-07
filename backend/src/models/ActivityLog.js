const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'vehicle_created', 'vehicle_updated', 'vehicle_deleted',
        'booking_status_changed', 'service_status_changed',
        'user_blocked', 'user_unblocked',
        'cache_cleared',
      ],
    },
    target: {
      type: String,
    },
    targetModel: {
      type: String,
      enum: ['Vehicle', 'Booking', 'Service', 'User', 'System'],
    },
    details: {
      type: String,
      maxlength: 500,
    },
    ip: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
activityLogSchema.index({ admin: 1, createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
