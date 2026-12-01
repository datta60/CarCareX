const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Vehicle = require('../models/Vehicle');
const { protect } = require('../middleware/authMiddleware');
const { calculateEstimatedPrice, getServiceById } = require('../data/serviceCatalogue');
const {
  sendBookingAcceptedEmail,
  sendBookingConfirmationViaGmail,
  sanitizeEmailError,
} = require('../services/emailService');

const VALID_STATUSES = ['Requested', 'Accepted', 'Inspection', 'In Progress', 'Ready for Pickup', 'Completed'];

// @desc    Get appointments
// @route   GET /api/appointments
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let appointments;
    if (req.user.role === 'center' || req.user.role === 'admin') {
      appointments = await Appointment.find({})
        .populate('owner', 'name phone email')
        .populate('vehicle')
        .sort({ createdAt: -1 });
    } else {
      appointments = await Appointment.find({ owner: req.user._id })
        .populate('vehicle')
        .sort({ createdAt: -1 });
    }
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get single appointment by ID
// @route   GET /api/appointments/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('owner', 'name phone email')
      .populate('vehicle');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Role check: owners can only access their own appointments
    if (req.user.role === 'owner' && String(appointment.owner?._id || appointment.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to access this appointment' });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create service request with research-based pricing snapshot
// @route   POST /api/appointments
// @access  Private (owner only)
router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ message: 'Only vehicle owners can submit service requests' });
    }

    const {
      vehicleId,
      serviceCategoryId,
      serviceId,
      reportedProblem,
      problemDescription,
      serviceType,
      scheduledDate,
      additionalNotes,
      vehicleCategory: requestedCategory
    } = req.body;

    if (!vehicleId) {
      return res.status(400).json({ message: 'Vehicle selection is required' });
    }

    // Verify vehicle belongs to this owner
    const vehicle = await Vehicle.findOne({ _id: vehicleId, owner: req.user._id });
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found or does not belong to you' });
    }

    // Formulate final problem description from structured inputs or legacy field
    const effectiveProblem = (reportedProblem && reportedProblem.trim())
      ? (additionalNotes && additionalNotes.trim() ? `${reportedProblem.trim()} — Notes: ${additionalNotes.trim()}` : reportedProblem.trim())
      : (problemDescription && problemDescription.trim() ? problemDescription.trim() : null);

    if (!effectiveProblem) {
      return res.status(400).json({ message: 'Problem description or selected issue is required' });
    }

    // Determine vehicle category for pricing
    const effectiveCategory = vehicle.category || requestedCategory || 'Sedan / Hatchback';

    // Pricing calculation and snapshot
    let priceSnapshot = null;
    let computedMin = null;
    let computedMax = null;
    let computedDisplay = null;
    let computedPricingType = 'range';
    let computedPartsIncluded = false;
    let computedDisclaimers = 'Estimated price is based on standard published market rates in Bangladesh. Final quotation may vary depending on parts availability, vehicle condition, and technician inspection.';
    let finalServiceName = serviceType || 'General Service';
    let finalCategoryName = 'General Servicing';

    if (serviceId) {
      const estimate = calculateEstimatedPrice(serviceId, effectiveCategory);
      if (estimate) {
        priceSnapshot = estimate;
        computedMin = estimate.min;
        computedMax = estimate.max;
        computedDisplay = estimate.display;
        computedPricingType = estimate.pricingType;
        computedPartsIncluded = estimate.partsIncluded;
        computedDisclaimers = estimate.disclaimer;
        finalServiceName = estimate.serviceName;
        finalCategoryName = estimate.categoryName;
      }
    }

    const appointment = await Appointment.create({
      owner: req.user._id,
      vehicle: vehicleId,
      workshop: 'Speed Auto Care Workshop',
      serviceType: finalServiceName,
      serviceCategoryId: serviceCategoryId || null,
      serviceCategory: finalCategoryName,
      serviceId: serviceId || null,
      serviceName: finalServiceName,
      reportedProblem: reportedProblem || null,
      additionalNotes: additionalNotes || null,
      problemDescription: effectiveProblem,
      vehicleCategory: effectiveCategory,
      pricingType: computedPricingType,
      estimatedPriceMin: computedMin,
      estimatedPriceMax: computedMax,
      estimatedPriceDisplay: computedDisplay,
      partsIncluded: computedPartsIncluded,
      priceDisclaimers: computedDisclaimers,
      priceSnapshot: priceSnapshot,
      scheduledDate: scheduledDate || null,
      status: 'Requested',
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('vehicle')
      .populate('owner', 'name phone email');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Helper to dispatch Owner acceptance confirmation email via Nodemailer Gmail SMTP and persist delivery state
async function dispatchAcceptanceEmail(appointmentDoc) {
  if (appointmentDoc.confirmationEmailSent === true) {
    return { sent: true, alreadySent: true };
  }

  const owner = appointmentDoc.owner || {};
  const vehicle = appointmentDoc.vehicle || {};
  const vehicleParts = [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(' ');
  const vehicleDisplay = vehicle.licensePlate
    ? (vehicleParts ? `${vehicleParts} (${vehicle.licensePlate})` : vehicle.licensePlate)
    : (vehicleParts || '');
  const servicesDisplay = appointmentDoc.serviceName || appointmentDoc.serviceType || '';
  const scheduledDisplay = appointmentDoc.scheduledDate
    ? new Date(appointmentDoc.scheduledDate).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';
  const workshopDisplay = appointmentDoc.workshop || 'Speed Auto Care Workshop';
  const technicianName = appointmentDoc.acceptedByTechnicianName || 'Speed Auto Care Technician';
  const orderId = String(appointmentDoc._id).slice(-8).toUpperCase();

  if (!owner.email) {
    appointmentDoc.confirmationEmailSent = false;
    appointmentDoc.acceptanceEmailStatus = 'failed';
    appointmentDoc.acceptanceEmailError = 'Owner email address is missing.';
    await appointmentDoc.save();
    return { sent: false, error: appointmentDoc.acceptanceEmailError };
  }

  try {
    await sendBookingConfirmationViaGmail({
      to: owner.email,
      ownerName: owner.name || 'Customer',
      orderId,
      vehicleDisplay,
      servicesDisplay,
      scheduledDisplay,
      workshopDisplay,
      technicianName,
    });

    appointmentDoc.confirmationEmailSent = true;
    appointmentDoc.acceptanceEmailStatus = 'sent';
    appointmentDoc.acceptanceEmailSentAt = new Date();
    appointmentDoc.acceptanceEmailError = null;
    await appointmentDoc.save();
    return { sent: true };
  } catch (err) {
    const safeErr = sanitizeEmailError(err.message || 'Email delivery failed');
    console.error('Booking acceptance Gmail delivery failed:', safeErr);
    appointmentDoc.confirmationEmailSent = false;
    appointmentDoc.acceptanceEmailStatus = 'failed';
    appointmentDoc.acceptanceEmailError = safeErr;
    await appointmentDoc.save();
    return { sent: false, error: safeErr };
  }
}

// @desc    Update appointment status (technician only)
// @route   PUT /api/appointments/:id/status
// @access  Private (center only)
router.put('/:id/status', protect, async (req, res) => {
  try {
    // STRICT: only 'center' role may advance status — owner and admin are rejected
    if (req.user.role !== 'center') {
      return res.status(403).json({ message: 'Only service technicians may update service progress' });
    }

    const { status, technicianNotes } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
    }

    // Handle booking acceptance atomically to prevent duplicate acceptance & duplicate emails
    if (status === 'Accepted') {
      const now = new Date();
      const updateSet = {
        status: 'Accepted',
        acceptedByTechnicianId: req.user._id,
        acceptedByTechnicianName: req.user.name,
        acceptedAt: now,
        acceptanceEmailStatus: 'sending',
        confirmationEmailSent: false,
      };
      if (technicianNotes !== undefined) {
        updateSet.technicianNotes = technicianNotes;
      }

      const acceptedDoc = await Appointment.findOneAndUpdate(
        {
          _id: req.params.id,
          status: 'Requested',
          acceptedByTechnicianId: null,
          confirmationEmailSent: { $ne: true },
        },
        { $set: updateSet },
        { returnDocument: 'after' }
      )
        .populate('owner', 'name phone email')
        .populate('vehicle');

      if (!acceptedDoc) {
        const existing = await Appointment.findById(req.params.id);
        if (!existing) {
          return res.status(404).json({ message: 'Service request not found' });
        }
        return res.status(409).json({
          message: 'This booking has already been accepted by another technician.',
        });
      }

      const emailResult = await dispatchAcceptanceEmail(acceptedDoc);

      const updated = await Appointment.findById(acceptedDoc._id)
        .populate('owner', 'name phone email')
        .populate('vehicle');

      return res.json({
        ...updated.toObject(),
        bookingAccepted: true,
        emailSent: Boolean(emailResult.sent),
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Service request not found' });
    }

    if (status) appointment.status = status;
    if (technicianNotes !== undefined) appointment.technicianNotes = technicianNotes;
    if (status === 'In Progress' && !appointment.acceptedByTechnicianId) {
      appointment.acceptedByTechnicianId = req.user._id;
      appointment.acceptedByTechnicianName = req.user.name;
    }
    if (status === 'Completed') {
      appointment.completedAt = appointment.completedAt || new Date();
      if (req.body.warrantyMonths !== undefined && Number(req.body.warrantyMonths) >= 0) {
        appointment.warrantyMonths = Number(req.body.warrantyMonths);
      }
      if (req.body.warrantyNotes !== undefined) {
        appointment.warrantyNotes = String(req.body.warrantyNotes || '').trim() || null;
      }
    }

    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('owner', 'name phone email')
      .populate('vehicle');

    // Notify Owner when Service Technician starts the booking ('In Progress')
    if (status === 'In Progress' && updated?.owner?.email) {
      const v = updated.vehicle || {};
      const vehicleModel = [v.year, v.make, v.model].filter(Boolean).join(' ') || 'Registered Vehicle';
      sendBookingAcceptedEmail({
        to: updated.owner.email,
        ownerName: updated.owner.name || 'Vehicle Owner',
        bookingId: String(updated._id),
        vehicleModel,
        vehicleReg: v.licensePlate || 'N/A',
        serviceName: updated.serviceName || updated.serviceType || 'Vehicle Service',
        bookingDate: updated.scheduledDate || updated.createdAt,
        technicianName: req.user.name || updated.acceptedByTechnicianName || 'Speed Auto Care Technician',
        workshopName: updated.workshop || 'Speed Auto Care Workshop',
        workshopContact: process.env.WORKSHOP_CONTACT || '',
        acceptedAt: new Date(),
        bookingStatus: 'IN PROGRESS',
      }).catch((err) => {
        console.error('Booking started email delivery failed:', err.message);
      });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Retry failed booking acceptance email notification
// @route   POST /api/appointments/:id/retry-acceptance-email
// @access  Private (assigned center technician only)
router.post('/:id/retry-acceptance-email', protect, async (req, res) => {
  try {
    if (req.user.role !== 'center') {
      return res.status(403).json({ message: 'Only service technicians may retry acceptance notifications' });
    }

    const claimed = await Appointment.findOneAndUpdate(
      {
        _id: req.params.id,
        status: { $ne: 'Requested' },
        confirmationEmailSent: { $ne: true },
        acceptanceEmailStatus: 'failed',
        acceptedByTechnicianId: req.user._id,
      },
      { $set: { acceptanceEmailStatus: 'sending' } },
      { returnDocument: 'after' }
    )
      .populate('owner', 'name phone email')
      .populate('vehicle');

    if (!claimed) {
      const existing = await Appointment.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: 'Service request not found' });
      }
      if (existing.status === 'Requested') {
        return res.status(400).json({ message: 'Booking must be accepted before sending confirmation email.' });
      }
      if (existing.acceptedByTechnicianId && String(existing.acceptedByTechnicianId) !== String(req.user._id)) {
        return res.status(403).json({
          message: 'Only the technician assigned to this booking may retry its confirmation email.',
        });
      }
      return res.status(409).json({
        message: 'Confirmation email is already sent, currently being processed, or not eligible for retry.',
      });
    }

    const result = await dispatchAcceptanceEmail(claimed);

    const updated = await Appointment.findById(claimed._id)
      .populate('owner', 'name phone email')
      .populate('vehicle');

    if (!result.sent) {
      return res.status(502).json({
        message: `Email delivery retry failed: ${result.error}`,
        appointment: updated,
      });
    }

    res.json({
      message: 'Booking acceptance confirmation email sent successfully.',
      appointment: updated,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Send written quote estimate to vehicle owner during inspection
// @route   PUT /api/appointments/:id/quote
// @access  Private (Center/Admin)
router.put('/:id/quote', protect, async (req, res) => {
  try {
    if (req.user.role !== 'center' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to submit quotes' });
    }

    const amount = Number(req.body.quoteAmount);
    const notes = String(req.body.quoteNotes || '').trim();
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Please provide a valid positive quote amount in BDT.' });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Service request not found' });
    }
    if (appointment.status === 'Completed') {
      return res.status(400).json({ message: 'Cannot send a quote for an already completed service.' });
    }

    appointment.quoteAmount = amount;
    appointment.quoteNotes = notes || null;
    appointment.quoteSentAt = new Date();
    appointment.quoteSentByName = req.user.name || 'Speed Auto Care Technician';
    appointment.quoteApproved = false;
    appointment.quoteApprovedAt = null;
    appointment.estimatedCost = amount;
    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('owner', 'name phone email')
      .populate('vehicle');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Vehicle owner approves the technician's written quote
// @route   PUT /api/appointments/:id/approve-quote
// @access  Private (Owner)
router.put('/:id/approve-quote', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Service request not found' });
    }
    if (String(appointment.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Only the booking owner can approve this quote.' });
    }
    if (!appointment.quoteAmount || appointment.quoteAmount <= 0) {
      return res.status(400).json({ message: 'No written quote has been issued for this booking yet.' });
    }

    appointment.quoteApproved = true;
    appointment.quoteApprovedAt = new Date();
    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('owner', 'name phone email')
      .populate('vehicle');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
