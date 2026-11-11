const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  licensePlate: { type: String, required: true },
  category: { type: String, default: 'Sedan / Hatchback' },
  mileage: { type: Number },
  fuelType: { type: String },
  transmission: { type: String },
  color: { type: String },
  engineCC: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', VehicleSchema);
