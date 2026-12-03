const mongoose = require('mongoose');

const InvoiceItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    rowTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const InvoiceSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
      unique: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
    },
    technician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    bookingRef: { type: String, required: true, trim: true },
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    invoiceDate: { type: Date, required: true, default: Date.now },

    // Job & Diagnosis
    diagnosisSummary: { type: String, required: true, trim: true },
    workPerformed: { type: String, required: true, trim: true },
    partsReplaced: { type: String, required: true, trim: true },

    // Vehicle & Customer Snapshot
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    customerAddress: { type: String, required: true, trim: true },
    vehicleMakeModel: { type: String, required: true, trim: true },
    vehicleYear: { type: Number, required: true },
    registrationNumber: { type: String, required: true, trim: true },
    currentMileage: { type: Number, required: true, min: 0 },

    // Line Items
    items: {
      type: [InvoiceItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one service or part line item is required.',
      },
    },

    // Financial Summary (Backend-calculated)
    currency: { type: String, default: 'BDT' },
    subtotal: { type: Number, required: true, min: 0 },
    vatAmount: { type: Number, required: true, min: 0, default: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    grandTotal: { type: Number, required: true, min: 0 },

    // Payment Information
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Card', 'Bank Transfer', 'bKash', 'Nagad', 'Unpaid'],
      required: true,
    },
    transactionRef: { type: String, trim: true, default: null },

    // Additional Information
    termsAndWarranty: { type: String, required: true, trim: true },
    assignedTechnicianName: { type: String, required: true, trim: true },
    workshopName: { type: String, required: true, trim: true },
    workshopAddress: { type: String, required: true, trim: true },
    workshopPhone: { type: String, trim: true, default: '' },

    // Email Delivery Tracking
    emailRecipient: { type: String, required: true, lowercase: true, trim: true },
    emailStatus: {
      type: String,
      enum: ['pending', 'sending', 'sent', 'failed'],
      default: 'pending',
      index: true,
    },
    emailSentAt: { type: Date, default: null },
    emailError: { type: String, default: null },
    emailAttempts: { type: Number, default: 0 },
    emailUncertain: { type: Boolean, default: false },
    lastEmailAttemptAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Invoice', InvoiceSchema);
