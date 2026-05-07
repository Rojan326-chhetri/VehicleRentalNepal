const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      match: [/^(\+977)?[0-9]{10}$/, 'Please provide a valid Nepal phone number'],
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
    avatar: {
      type: String,
      default: '',
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    blockedAt: {
      type: Date,
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    licenseStatus: {
      type: String,
      enum: ['not_verified', 'pending', 'verified', 'rejected'],
      default: 'not_verified',
    },
    licenseInfo: {
      licenseNumber: { type: String },
      frontImage: { type: String }, // Base64
      backImage: { type: String }, // Base64
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  return obj;
};

userSchema.methods.generateResetToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
  this.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
  return token;
};

userSchema.methods.getTrustScore = async function () {
  try {
    const Booking = mongoose.model('Booking');
    const Vehicle = mongoose.model('Vehicle');

    let score = 20; // Base score

    if (this.licenseStatus === 'verified') score += 30;

    const completedRents = await Booking.countDocuments({ user: this._id, status: 'completed' });
    score += Math.min(completedRents * 5, 20);

    const myVehicles = await Vehicle.find({ owner: this._id });
    const myVehicleIds = myVehicles.map(v => v._id);
    const completedHostings = await Booking.countDocuments({ vehicle: { $in: myVehicleIds }, status: 'completed' });
    score += Math.min(completedHostings * 5, 20);

    const cancellations = await Booking.countDocuments({ user: this._id, status: 'cancelled' });
    score -= (cancellations * 10);

    const rejectedVehicles = myVehicles.filter(v => v.verificationStatus === 'rejected').length;
    score -= (rejectedVehicles * 5);

    return Math.max(0, Math.min(score, 100));
  } catch (error) {
    return 20; // fallback
  }
};

module.exports = mongoose.model('User', userSchema);
