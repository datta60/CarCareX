/**
 * Idempotent one-time script to update legacy System Admin display names
 * ("CarCareX System Admin" / "Speed Auto Care System Admin") to "Speed Auto Care Admin".
 * Does NOT drop or reset any database tables/collections.
 *
 * Usage:
 *   node scripts/updateAdminName.js
 */
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const { getDesignatedAdminEmail } = require('../config/adminConfig');

async function run() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not configured.');
    process.exit(1);
  }

  const emails = Array.from(new Set([getDesignatedAdminEmail(), 'carcarex60@gmail.com']));

  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 6000 });
    const result = await User.updateMany(
      {
        email: { $in: emails },
        name: { $in: ['CarCareX System Admin', 'Speed Auto Care System Admin'] },
      },
      { $set: { name: 'Speed Auto Care Admin' } }
    );
    console.log(`Updated ${result.modifiedCount} admin record(s) to "Speed Auto Care Admin".`);
  } catch (err) {
    console.error('Admin name update failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

run();
