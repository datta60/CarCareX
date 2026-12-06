const User = require('../models/User');

function getDesignatedAdminEmail() {
  return (process.env.ADMIN_EMAIL || 'carcarex60@gmail.com').trim().toLowerCase();
}

function isDesignatedAdminEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return email.trim().toLowerCase() === getDesignatedAdminEmail();
}

function isDesignatedAdminUser(user) {
  if (!user) return false;
  return user.role === 'admin' && isDesignatedAdminEmail(user.email);
}

const DESIGNATED_ADMIN_NAME = 'Speed Auto Care Admin';
const LEGACY_ADMIN_NAMES = ['CarCareX System Admin', 'Speed Auto Care System Admin'];

/**
 * Idempotent one-time bootstrap for the sole designated System Admin.
 * Also syncs any legacy admin display name on startup without altering other fields.
 * Password must be supplied via INITIAL_ADMIN_PASSWORD env var; never hardcoded.
 */
async function bootstrapDesignatedAdmin() {
  const adminEmail = getDesignatedAdminEmail();

  // Safely sync legacy admin display name on existing record(s)
  await User.updateMany(
    {
      email: { $in: Array.from(new Set([adminEmail, 'carcarex60@gmail.com'])) },
      name: { $in: LEGACY_ADMIN_NAMES },
    },
    { $set: { name: DESIGNATED_ADMIN_NAME } }
  );

  const initialPassword = process.env.INITIAL_ADMIN_PASSWORD;
  if (!initialPassword) return null;

  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    return existing;
  }

  const created = await User.create({
    name: DESIGNATED_ADMIN_NAME,
    email: adminEmail,
    phone: '01700000000',
    password: initialPassword,
    role: 'admin',
    status: 'active',
    emailVerified: true,
    emailVerifiedAt: new Date(),
    accountStatus: 'active',
  });

  return created;
}

module.exports = {
  getDesignatedAdminEmail,
  isDesignatedAdminEmail,
  isDesignatedAdminUser,
  bootstrapDesignatedAdmin,
};
