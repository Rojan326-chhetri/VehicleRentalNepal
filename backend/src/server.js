require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');
const { createRateLimitStore } = require('./config/rateLimitStore');
const { errorHandler } = require('./middleware/errorHandler');
const { initSocket } = require('./config/socket');

// Route imports
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const INSTANCE_ID = process.env.INSTANCE_ID || `backend-${process.pid}`;

// Trust Nginx proxy so rate-limiter sees real client IPs
app.set('trust proxy', 1);

// Tag every response with the instance that handled it
app.use((req, res, next) => {
  res.setHeader('X-Backend-Instance', INSTANCE_ID);
  next();
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  exposedHeaders: ['X-Backend-Instance'],
}));

// Rate limiting (Redis-backed when available, falls back to memory)
const limiter = rateLimit({
  store: createRateLimitStore('rl:global:'),
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Auth-specific stricter rate limiting
const authLimiter = rateLimit({
  store: createRateLimitStore('rl:auth:'),
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/auth', authLimiter);

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);

// Enhanced health check with instance + connectivity info
app.get('/api/health', async (req, res) => {
  const mongoose = require('mongoose');
  const { isRedisAvailable } = require('./config/redis');

  const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  const redisStatus = isRedisAvailable() ? 'connected' : 'disconnected';

  res.status(200).json({
    success: true,
    message: 'Vehicle Rental Nepal API is running',
    instance: INSTANCE_ID,
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    services: {
      mongodb: mongoStatus,
      redis: redisStatus,
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// Error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const startServer = async () => {
  await connectDB();
  connectRedis();
  
  // Initialize Socket.io
  initSocket(server);

  server.listen(PORT, () => {
    console.log(`[${INSTANCE_ID}] Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });
};

startServer();

module.exports = { app, server };
