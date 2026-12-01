const User = require('../models/User');

function getDesignatedAdminEmail() {
  return (process.env.ADMIN_EMAIL || 'Speed Auto Care60@gmail.com').trim().toLowerCase();
}

function isDesignatedAdminEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return email.trim().toLowerCase() === getDesignatedAdminEmail();
}

function isDesignatedAdminUser(user) {
  if (!user) return false;
  return user.role === 'admin' && isDesignatedAdminEmail(user.email);
}

/**
 * Idempotent one-time bootstrap for the sole designated System Admin.
 * Password must be supplied via INITIAL_ADMIN_PASSWORD env var; never hardcoded.
 */
async function bootstrapDesignatedAdmin() {
  const adminEmail = getDesignatedAdminEmail();
  const initialPassword = process.env.INITIAL_ADMIN_PASSWORD;
  if (!initialPassword) return null;

  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    return existing;
  }

  const created = await User.create({
    name: 'Speed Auto Care System Admin',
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
