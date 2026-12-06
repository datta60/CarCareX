const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Appointment = require('../models/Appointment');
const UrgentAlert = require('../models/UrgentAlert');
const { protect, admin } = require('../middleware/authMiddleware');
const { isDesignatedAdminEmail } = require('../config/adminConfig');
const { generateAdminReportPdfBuffer } = require('../services/adminReportPdfService');

const ONLINE_TIMEOUT_MS = 90 * 1000; // 90 seconds timeout

// @desc    Get all users with computed online status and real timestamps
// @route   GET /api/users
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    const now = Date.now();

    const formatted = users.map(u => {
      const isActuallyOnline = Boolean(
        u.isOnline &&
        u.lastSeenAt &&
        (now - new Date(u.lastSeenAt).getTime() <= ONLINE_TIMEOUT_MS)
      );

      return {
        _id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        status: u.status || 'active',
        emailVerified: u.emailVerified !== false,
        accountStatus: u.accountStatus || 'active',
        isOnline: isActuallyOnline,
        lastLoginAt: u.lastLoginAt || null,
        lastSeenAt: u.lastSeenAt || null,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      };
    });

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Export System Admin PDF report (active users today/now + vehicle orders & completion status)
// @route   GET /api/users/export/pdf
// @access  Private/Admin
router.get('/export/pdf', protect, admin, async (req, res) => {
  try {
    const [users, vehicles, appointments] = await Promise.all([
      User.find({}).select('-password').sort({ createdAt: -1 }).lean(),
      Vehicle.find({}).lean(),
      Appointment.find({})
        .populate('vehicle', 'make model year licensePlate')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const pdfBuffer = await generateAdminReportPdfBuffer({
      users,
      vehicles,
      appointments,
    });

    const dateTag = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="speedautocare-admin-report-${dateTag}.pdf"`);
    res.setHeader('Cache-Control', 'no-store');
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to generate admin PDF report.' });
  }
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    // 1. Cannot delete currently signed-in administrator
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: 'Cannot delete the currently signed-in administrator' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 2. Protect the designated System Admin account from deletion
    if (user.role === 'admin' || isDesignatedAdminEmail(user.email)) {
      return res.status(403).json({ message: 'The designated System Administrator account is protected and cannot be deleted.' });
    }

    // Clean up dependent records safely
    await Vehicle.deleteMany({ owner: user._id });
    await Appointment.deleteMany({ owner: user._id });
    await UrgentAlert.deleteMany({ $or: [{ owner: user._id }, { technician: user._id }] });
    await user.deleteOne();

    res.json({ message: 'User removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Reject any attempt to promote/change role to admin
// @route   PUT/PATCH /api/users/:id/role
// @access  Private/Admin
router.all('/:id/role', protect, admin, (req, res) => {
  return res.status(403).json({
    message: 'Role modification and Admin promotion are disabled by Single System Admin security policy.',
  });
});

// @desc    Get dashboard stats
// @route   GET /api/users/stats
// @access  Private/Admin
router.get('/stats', protect, admin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalVehicles = await Vehicle.countDocuments({});
    const totalAppointments = await Appointment.countDocuments({});
    const completedAppointments = await Appointment.countDocuments({ status: 'Completed' });
    res.json({ totalUsers, totalVehicles, totalAppointments, completedAppointments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
