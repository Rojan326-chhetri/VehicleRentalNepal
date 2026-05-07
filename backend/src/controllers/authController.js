const User = require('../models/User');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const generateToken = require('../utils/generateToken');
const { AppError } = require('../middleware/errorHandler');
const { blacklistToken } = require('../config/redis');

// Register a new user
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('An account with that email already exists', 400));
    }

    const user = await User.create({ name, email, password, phone });
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login user
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Please provide email and password', 400));
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(new AppError('Invalid email or password', 401));
    }

    if (user.isBlocked) {
      return next(new AppError('Your account has been suspended', 403));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password', 401));
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Logout — blacklist token across all instances via Redis
const logout = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('No token to revoke', 400));
    }

    // Decode without verifying to get expiry for TTL
    const decoded = jwt.decode(token);
    if (decoded && decoded.exp) {
      const ttl = decoded.exp - Math.floor(Date.now() / 1000);
      if (ttl > 0) {
        await blacklistToken(token, ttl);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Get current user profile
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const trustScore = await user.getTrustScore();

    res.status(200).json({
      success: true,
      data: {
        ...user.toJSON(),
        trustScore
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update user profile
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'phone', 'avatar'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Forgot password — generates reset token
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    // Always return success to prevent email enumeration
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account with that email exists, a reset link has been sent.',
      });
    }

    const resetToken = user.generateResetToken();
    await user.save({ validateBeforeSave: false });

    // In production, send email with: `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`
    // For development, return the token directly
    const resetUrl = `${process.env.CORS_ORIGIN || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a reset link has been sent.',
      ...(process.env.NODE_ENV === 'development' && { resetUrl, resetToken }),
    });
  } catch (error) {
    next(error);
  }
};

// Reset password — validates token and sets new password
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return next(new AppError('Invalid or expired reset token', 400));
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    const jwtToken = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Password reset successful',
      data: { user, token: jwtToken },
    });
  } catch (error) {
    next(error);
  }
};

// Submit license for verification
const updateLicense = async (req, res, next) => {
  try {
    const { licenseNumber, licenseFront, licenseBack } = req.body;
    const user = await User.findById(req.user._id);

    if (!licenseNumber || !licenseFront || !licenseBack) {
      return next(new AppError('Please provide all license details', 400));
    }

    user.licenseInfo = { licenseNumber, frontImage: licenseFront, backImage: licenseBack };
    user.licenseStatus = 'pending';
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'License submitted for verification',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// ─── OTP Security Flow ───

// Request OTP for security changes
const requestOTP = async (req, res, next) => {
  try {
    const { redisClient, isRedisAvailable } = require('../config/redis');
    const sendEmail = require('../utils/sendEmail');

    if (!isRedisAvailable()) {
      return next(new AppError('OTP Service is currently down', 503));
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const hash = crypto.createHash('sha256').update(otp).digest('hex');

    // Store OTP in Redis with 5 minutes TTL
    await redisClient.setEx(`otp:${req.user._id}:security`, 300, hash);

    // Send via email
    await sendEmail({
      email: req.user.email,
      subject: 'Your Security Verification Code',
      message: `Your OTP code is ${otp}. It is valid for 5 minutes. Do not share this code.`,
    });

    res.status(200).json({
      success: true,
      message: 'OTP sent to your registered email',
    });
  } catch (error) {
    next(error);
  }
};

// Verify OTP and update sensitive info (email, phone, password)
const updateSecurity = async (req, res, next) => {
  try {
    const { otp, email, phone, password } = req.body;
    const { redisClient } = require('../config/redis');

    if (!otp) return next(new AppError('Please provide OTP', 400));

    const hash = crypto.createHash('sha256').update(otp).digest('hex');
    const storedHash = await redisClient.get(`otp:${req.user._id}:security`);

    if (!storedHash || storedHash !== hash) {
      return next(new AppError('Invalid or expired OTP', 400));
    }

    const user = await User.findById(req.user._id).select('+password');

    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (password) user.password = password;

    await user.save();

    // Invalidate OTP after success
    await redisClient.del(`otp:${req.user._id}:security`);

    res.status(200).json({
      success: true,
      message: 'Security settings updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
  updateLicense,
  requestOTP,
  updateSecurity,
};
