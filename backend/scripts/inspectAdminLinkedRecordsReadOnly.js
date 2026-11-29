/**
 * Strictly READ-ONLY linked-record inspection for all existing Admin accounts.
 * Performs ZERO writes, updates, or deletions. Masks personal emails in output.
 */
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Appointment = require('../models/Appointment');
const Message = require('../models/Message');
const UrgentAlert = require('../models/UrgentAlert');

function maskEmail(email) {
  const [local, domain] = String(email || '').split('@');
  if (!domain) return '***';
  const head = local.slice(0, 2);
  const tail = local.length > 4 ? local.slice(-2) : '';
  return `${head}***${tail}@${domain}`;
}

async function run() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is required');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    const admins = await User.find({ role: { $in: ['admin', 'ADMIN', 'SYSTEM_ADMIN'] } })
      .select('_id name email createdAt')
      .sort({ createdAt: 1 })
      .lean();

    const report = [];
    for (const adm of admins) {
      const [vehicles, appointments, messages, alerts] = await Promise.all([
        Vehicle.countDocuments({ owner: adm._id }),
        Appointment.countDocuments({ owner: adm._id }),
        Message.countDocuments({ $or: [{ owner: adm._id }, { sender: adm._id }] }),
        UrgentAlert.countDocuments({ $or: [{ owner: adm._id }, { technician: adm._id }] }),
      ]);
      report.push({
        id: String(adm._id),
        maskedEmail: maskEmail(adm.email),
        vehicles,
        appointments,
        messages,
        alerts,
        hasLinkedRecords: vehicles + appointments + messages + alerts > 0,
      });
    }

    console.log(JSON.stringify({ totalAdminsInspected: report.length, report }, null, 2));
  } catch (err) {
    console.error('Linked-record read-only inspection error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

run();
