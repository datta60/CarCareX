const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Vehicle = require('../models/Vehicle');
const { protect } = require('../middleware/authMiddleware');
const { calculateEstimatedPrice, getServiceById } = require('../data/serviceCatalogue');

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

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Service request not found' });
    }

    if (status) appointment.status = status;
    if (technicianNotes !== undefined) appointment.technicianNotes = technicianNotes;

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
