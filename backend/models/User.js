const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['owner', 'center', 'admin'], default: 'owner' },
  status: { type: String, enum: ['active', 'disabled'], default: 'active' },
  // Default true preserves backward compatibility for existing production accounts created prior to OTP rollout;
  // new public registrations explicitly set emailVerified: false and accountStatus: 'pending_verification'.
  emailVerified: { type: Boolean, default: true },
  emailVerifiedAt: { type: Date, default: null },
  accountStatus: {
    type: String,
    enum: ['pending_verification', 'active', 'disabled'],
    default: 'active',
  },
  isOnline: { type: Boolean, default: false },
  lastLoginAt: { type: Date, default: null },
  lastSeenAt: { type: Date, default: null },
}, { timestamps: true });

UserSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
