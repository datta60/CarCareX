const mongoose = require('mongoose');

const RateLimitSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, index: true },
  hits: { type: Number, default: 1 },
  resetAt: { type: Date, required: true, expires: 0 }, // TTL index auto-cleans expired windows
}, { timestamps: true });

module.exports = mongoose.model('RateLimit', RateLimitSchema);
