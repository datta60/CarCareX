const mongoose = require('mongoose');

const UrgentAlertSchema = new mongoose.Schema({
  owner:             { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicle:           { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  appointment:       { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  technician:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  technicianName:    { type: String, required: true },
  title:             { type: String, required: true },
  message:           { type: String, required: true },
  recommendedAction: { type: String, required: true },
  status:            { type: String, enum: ['open', 'resolved'], default: 'open' },
  readByOwner:       { type: Boolean, default: false },
  readAt:            { type: Date, default: null },
  resolvedAt:        { type: Date, default: null },
  resolutionNote:    { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('UrgentAlert', UrgentAlertSchema);
