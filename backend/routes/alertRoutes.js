const express = require('express');
const router = express.Router();
const UrgentAlert = require('../models/UrgentAlert');
const Appointment = require('../models/Appointment');
const Vehicle = require('../models/Vehicle');
const { protect } = require('../middleware/authMiddleware');
const { sendUrgentAlertEmail } = require('../services/emailService');

// @desc    Get urgent alerts
// @route   GET /api/alerts
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let alerts;
    if (req.user.role === 'owner') {
      alerts = await UrgentAlert.find({ owner: req.user._id })
        .populate('vehicle')
        .populate('appointment')
        .populate('technician', 'name email phone')
        .sort({ createdAt: -1 });
    } else {
      // Center and Admin view all alerts
      alerts = await UrgentAlert.find({})
        .populate('owner', 'name email phone')
        .populate('vehicle')
        .populate('appointment')
        .populate('technician', 'name email phone')
        .sort({ createdAt: -1 });
    }
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get unresolved alert count
// @route   GET /api/alerts/unresolved-count
// @access  Private
router.get('/unresolved-count', protect, async (req, res) => {
  try {
    let count;
    if (req.user.role === 'owner') {
      count = await UrgentAlert.countDocuments({ owner: req.user._id, status: 'open' });
    } else {
      count = await UrgentAlert.countDocuments({ status: 'open' });
    }
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create urgent alert (technician only)
// @route   POST /api/alerts
// @access  Private (technician/admin)
router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role !== 'center' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only service technicians can issue urgent alerts' });
    }

    const { appointmentId, title, message, recommendedAction } = req.body;

    if (!title || !message || !recommendedAction || !appointmentId) {
      return res.status(400).json({
        message: 'Title, issue description, recommended action, and appointment reference are required',
      });
    }

    const appointment = await Appointment.findById(appointmentId).populate('vehicle owner');
    if (!appointment) {
      return res.status(404).json({ message: 'Service request not found' });
    }

    const alert = await UrgentAlert.create({
      owner: appointment.owner._id,
      vehicle: appointment.vehicle._id,
      appointment: appointment._id,
      technician: req.user._id,
      technicianName: req.user.name,
      title: title.trim(),
      message: message.trim(),
      recommendedAction: recommendedAction.trim(),
      status: 'open',
      readByOwner: false,
    });

    const populated = await UrgentAlert.findById(alert._id)
      .populate('vehicle')
      .populate('owner', 'name email phone')
      .populate('technician', 'name email phone');

    let emailSent = false;
    let emailError = null;
    if (populated?.owner?.email) {
      const vehicleDetails = populated.vehicle
        ? `${populated.vehicle.year || ''} ${populated.vehicle.make || ''} ${populated.vehicle.model || ''}${populated.vehicle.licensePlate ? ` (${populated.vehicle.licensePlate})` : ''}`.trim()
        : '';
      const bookingRef = String(appointment._id).slice(-6).toUpperCase();
      try {
        await sendUrgentAlertEmail({
          to: populated.owner.email,
          ownerName: populated.owner.name,
          vehicleDetails,
          bookingRef,
          title: populated.title,
          message: populated.message,
          recommendedAction: populated.recommendedAction,
          technicianName: req.user.name,
          workshopName: appointment.workshop || 'Speed Auto Care Workshop',
        });
        emailSent = true;
      } catch (mailErr) {
        emailError = mailErr?.message || 'Failed to send urgent alert email';
        console.error('Urgent alert email delivery failed:', emailError);
      }
    }

    res.status(201).json({
      ...populated.toObject(),
      emailSent,
      emailError,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Mark alert as read by owner
// @route   PUT /api/alerts/:id/read
// @access  Private (owner of alert)
router.put('/:id/read', protect, async (req, res) => {
  try {
    const alert = await UrgentAlert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    // Verify ownership if caller is owner
    if (req.user.role === 'owner' && alert.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to access this alert' });
    }

    alert.readByOwner = true;
    alert.readAt = new Date();
    // Notice: status remains 'open', unresolved count is not reduced by reading!
    await alert.save();

    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Resolve alert (technician only)
// @route   PUT /api/alerts/:id/resolve
// @access  Private (technician/admin)
router.put('/:id/resolve', protect, async (req, res) => {
  try {
    if (req.user.role !== 'center' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only service technicians can resolve urgent alerts' });
    }

    const alert = await UrgentAlert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    alert.status = 'resolved';
    alert.resolvedAt = new Date();
    alert.resolutionNote = req.body.resolutionNote ? req.body.resolutionNote.trim() : '';
    await alert.save();

    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
