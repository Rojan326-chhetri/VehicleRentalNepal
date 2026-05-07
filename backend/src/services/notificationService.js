const nodemailer = require('nodemailer');
const Notification = require('../models/Notification');
const { getIo } = require('../config/socket');
const User = require('../models/User');

// Create a reusable transporter using Ethereal Email for development
// In production, configure with real SMTP credentials
let transporter;
const initTransporter = async () => {
  if (process.env.NODE_ENV === 'production') {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  } else {
    // Generate test SMTP service account from ethereal.email
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: testAccount.user, // generated ethereal user
        pass: testAccount.pass, // generated ethereal password
      },
    });
  }
};

// Initialize the transporter asynchronously
initTransporter().catch(console.error);

/**
 * Create a new notification and emit it via Socket.io
 * Optionally sends an email.
 */
const createNotification = async (userId, title, message, type = 'system', data = {}, sendEmail = false) => {
  try {
    // 1. Save to Database
    const notification = await Notification.create({
      user: userId,
      title,
      message,
      type,
      data,
    });

    // 2. Emit via Socket.io in real-time
    try {
      const io = getIo();
      io.to(`user_${userId}`).emit('new_notification', notification);
    } catch (socketErr) {
      console.warn(`[Socket.io] Could not emit notification: ${socketErr.message}`);
    }

    // 3. Send Email
    if (sendEmail) {
      const user = await User.findById(userId).select('email name');
      if (user && user.email) {
        try {
          const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM || '"Rental Nepal" <noreply@rentalnepal.com>',
            to: user.email,
            subject: title,
            text: message,
            html: `
              <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2>Hello ${user.name},</h2>
                <p>${message}</p>
                <hr style="border: none; border-top: 1px solid #eaeaea; margin: 20px 0;" />
                <p style="font-size: 12px; color: #888;">This is an automated message from Vehicle Rental Nepal.</p>
              </div>
            `,
          });
          
          if (process.env.NODE_ENV !== 'production') {
            console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
          }
        } catch (emailErr) {
          console.error('Email dispatch failed:', emailErr);
        }
      }
    }

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

module.exports = {
  createNotification,
};
