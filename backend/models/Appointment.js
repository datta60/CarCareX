const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  workshop: { type: String, default: 'Speed Auto Care Workshop' },
  serviceType: { type: String },
  problemDescription: { type: String, required: true },
  scheduledDate: { type: Date },
  status: {
    type: String,
    enum: ['Requested', 'Accepted', 'Inspection', 'In Progress', 'Ready for Pickup', 'Completed'],
    default: 'Requested',
  },
  estimatedCost: { type: Number },
  technicianNotes: { type: String },

  // Enhanced Research-Based BD Pricing & Service Breakdown Fields
  serviceCategoryId: { type: String },
  serviceCategory: { type: String },
  serviceId: { type: String },
  serviceName: { type: String },
  reportedProblem: { type: String },
  vehicleCategory: { type: String },
  pricingType: {
    type: String,
    enum: ['fixed', 'starting', 'range', 'inspection_required', 'custom'],
    default: 'range',
  },
  estimatedPriceMin: { type: Number },
  estimatedPriceMax: { type: Number },
  estimatedPriceDisplay: { type: String },
  partsIncluded: { type: Boolean, default: false },
  priceDisclaimers: { type: String },
  priceSnapshot: { type: mongoose.Schema.Types.Mixed },
  additionalNotes: { type: String },

  // Booking Acceptance & Confirmation Email Tracking
  acceptedByTechnicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  acceptedByTechnicianName: { type: String, default: null },
  acceptedAt: { type: Date, default: null },
  confirmationEmailSent: { type: Boolean, default: false },
  acceptanceEmailStatus: {
    type: String,
    enum: ['not_sent', 'pending', 'sending', 'sent', 'failed'],
    default: 'not_sent',
  },
  acceptanceEmailSentAt: { type: Date, default: null },
  acceptanceEmailError: { type: String, default: null },

  // Written Quote Approval & Digital Warranty Card
  quoteAmount: { type: Number, default: null },
  quoteNotes: { type: String, default: null },
  quoteSentAt: { type: Date, default: null },
  quoteSentByName: { type: String, default: null },
  quoteApproved: { type: Boolean, default: false },
  quoteApprovedAt: { type: Date, default: null },
  warrantyMonths: { type: Number, default: 6 },
  warrantyNotes: { type: String, default: null },
  completedAt: { type: Date, default: null },

  // Linked Service Invoice
  invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', default: null },
  invoiceNumber: { type: String, default: null },
  invoiceTotal: { type: Number, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', AppointmentSchema);
