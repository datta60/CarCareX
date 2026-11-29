/**
 * Strictly READ-ONLY inspection script for Designated System Admin & existing Admin accounts.
 * Performs ZERO writes, updates, promotions, demotions, or deletions.
 *
 * Usage (from Render Shell or a whitelisted local IP):
 *   node scripts/inspectAdminReadOnly.js
 */
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const { getDesignatedAdminEmail } = require('../config/adminConfig');

async function inspect() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not configured.');
    process.exit(1);
  }

  const designatedEmail = getDesignatedAdminEmail();

  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 6000 });
    const designatedUser = await User.findOne({ email: designatedEmail })
      .select('name email role status emailVerified accountStatus createdAt lastLoginAt')
      .lean();

    const allAdmins = await User.find({ role: { $in: ['admin', 'ADMIN', 'SYSTEM_ADMIN'] } })
      .select('name email role status emailVerified accountStatus createdAt lastLoginAt')
      .lean();

    const totalUsers = await User.countDocuments({});

    console.log('=== READ-ONLY PRODUCTION ADMIN INSPECTION ===');
    console.log('Designated Admin Email:', designatedEmail);
    console.log('Total Users in DB:', totalUsers);
    console.log('Designated Account Status:', designatedUser ? JSON.stringify(designatedUser, null, 2) : 'NOT FOUND');
    console.log(`All Existing Admin-Role Accounts (${allAdmins.length}):`, JSON.stringify(allAdmins, null, 2));
  } catch (err) {
    console.error('Read-only inspection failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

inspect();
