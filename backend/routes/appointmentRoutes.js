const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Vehicle = require('../models/Vehicle');
const { protect } = require('../middleware/authMiddleware');
const { calculateEstimatedPrice, getServiceById } = require('../data/serviceCatalogue');
const { sendBookingAcceptedEmail } = require('../services/emailService');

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
      workshop: 'CarCareX Central Workshop',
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

// Helper to dispatch Owner acceptance confirmation email and persist delivery state
async function dispatchAcceptanceEmail(appointmentDoc) {
  const owner = appointmentDoc.owner || {};
  const vehicle = appointmentDoc.vehicle || {};
  const vehicleModel = [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(' ') || 'Registered Vehicle';
  const serviceName = appointmentDoc.serviceName || appointmentDoc.serviceType || 'Vehicle Service';
  const technicianName = appointmentDoc.acceptedByTechnicianName || 'CarCareX Service Technician';
  const workshopName = appointmentDoc.workshop || 'CarCareX Central Workshop';

  if (!owner.email) {
    appointmentDoc.acceptanceEmailStatus = 'failed';
    appointmentDoc.acceptanceEmailError = 'Owner email address is missing.';
    await appointmentDoc.save();
    return { sent: false, error: appointmentDoc.acceptanceEmailError };
  }

  try {
    await sendBookingAcceptedEmail({
      to: owner.email,
      ownerName: owner.name || 'Vehicle Owner',
      bookingId: String(appointmentDoc._id),
      vehicleModel,
      vehicleReg: vehicle.licensePlate || 'N/A',
      serviceName,
      bookingDate: appointmentDoc.scheduledDate || appointmentDoc.createdAt,
      technicianName,
      workshopName,
      workshopContact: process.env.WORKSHOP_CONTACT || '',
      acceptedAt: appointmentDoc.acceptedAt,
    });

    appointmentDoc.acceptanceEmailStatus = 'sent';
    appointmentDoc.acceptanceEmailSentAt = new Date();
    appointmentDoc.acceptanceEmailError = null;
    await appointmentDoc.save();
    return { sent: true };
  } catch (err) {
    console.error('Booking acceptance email delivery failed:', err.message);
    appointmentDoc.acceptanceEmailStatus = 'failed';
    appointmentDoc.acceptanceEmailError = err.message || 'Email delivery failed';
    await appointmentDoc.save();
    return { sent: false, error: appointmentDoc.acceptanceEmailError };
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
      };
      if (technicianNotes !== undefined) {
        updateSet.technicianNotes = technicianNotes;
      }

      const acceptedDoc = await Appointment.findOneAndUpdate(
        { _id: req.params.id, status: 'Requested' },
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
          message: `Booking cannot be accepted because its current status is "${existing.status}".`,
        });
      }

      await dispatchAcceptanceEmail(acceptedDoc);

      const updated = await Appointment.findById(acceptedDoc._id)
        .populate('owner', 'name phone email')
        .populate('vehicle');

      return res.json(updated);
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
        technicianName: req.user.name || updated.acceptedByTechnicianName || 'CarCareX Service Technician',
        workshopName: updated.workshop || 'CarCareX Central Workshop',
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
// @access  Private (center only)
router.post('/:id/retry-acceptance-email', protect, async (req, res) => {
  try {
    if (req.user.role !== 'center') {
      return res.status(403).json({ message: 'Only service technicians may retry acceptance notifications' });
    }

    const appointment = await Appointment.findById(req.params.id)
      .populate('owner', 'name phone email')
      .populate('vehicle');

    if (!appointment) {
      return res.status(404).json({ message: 'Service request not found' });
    }

    if (appointment.status === 'Requested') {
      return res.status(400).json({ message: 'Booking must be accepted before sending confirmation email.' });
    }

    if (appointment.acceptanceEmailStatus === 'sent') {
      return res.status(409).json({ message: 'Acceptance confirmation email has already been sent.' });
    }

    // Ensure technician identity is recorded from DB if missing
    if (!appointment.acceptedByTechnicianId) {
      appointment.acceptedByTechnicianId = req.user._id;
      appointment.acceptedByTechnicianName = req.user.name;
      appointment.acceptedAt = appointment.acceptedAt || new Date();
    }

    const result = await dispatchAcceptanceEmail(appointment);

    const updated = await Appointment.findById(appointment._id)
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

module.exports = router;
