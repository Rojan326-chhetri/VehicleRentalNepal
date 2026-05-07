const ActivityLog = require('../models/ActivityLog');

const logActivity = async (adminId, action, target, targetModel, details, ip) => {
  try {
    await ActivityLog.create({
      admin: adminId,
      action,
      target,
      targetModel,
      details,
      ip: ip || 'unknown',
    });
  } catch {}
};

module.exports = { logActivity };
