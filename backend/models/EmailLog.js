const mongoose = require('mongoose');

const EmailLogSchema = new mongoose.Schema({
  recipientEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
  emailType: {
    type: String,
    enum: ['Registration OTP', 'Booking Notification', 'Console Demo OTP', 'Service Invoice', 'Urgent Alert'],
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['Sent', 'Failed', 'Delivered', 'Unknown'],
    default: 'Unknown',
    index: true,
  },
  provider: { type: String, default: 'brevo' },
  providerMessageId: { type: String, default: null, index: true },
  errorMessage: { type: String, default: null },
  sentAt: { type: Date, default: Date.now, index: true },
  deliveredAt: { type: Date, default: null },
  processedWebhookEventKeys: { type: [String], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('EmailLog', EmailLogSchema);
