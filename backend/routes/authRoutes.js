const crypto = require('crypto');
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const EmailOtp = require('../models/EmailOtp');
const RateLimit = require('../models/RateLimit');
const { protect } = require('../middleware/authMiddleware');
const {
  sendVerificationOtpEmail,
  isEmailProviderConfigured,
  isDevOtpMode,
  isConsoleOtpMode,
  isProductionEnv,
  recordEmailLog,
} = require('../services/emailService');
const { isDesignatedAdminEmail, isDesignatedAdminUser } = require('../config/adminConfig');

const OTP_EXPIRY_MINUTES = 5;
const OTP_EXPIRY_MS = OTP_EXPIRY_MINUTES * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const OTP_MAX_RESENDS_PER_WINDOW = 5;
const OTP_RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

// Persistent MongoDB-backed rate limiter (survives restarts and works across instances)
async function checkPersistentRateLimit(key, maxHits, windowMs) {
  const now = new Date();
  const existing = await RateLimit.findOne({ key });

  if (!existing || existing.resetAt.getTime() <= now.getTime()) {
    await RateLimit.findOneAndUpdate(
      { key },
      { $set: { hits: 1, resetAt: new Date(now.getTime() + windowMs) } },
      { upsert: true, returnDocument: 'after' }
    );
    return { allowed: true };
  }

  if (existing.hits >= maxHits) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt.getTime() - now.getTime()) / 1000));
    return { allowed: false, retryAfterSec };
  }

  await RateLimit.updateOne({ _id: existing._id }, { $inc: { hits: 1 } });
  return { allowed: true };
}

async function clearPersistentRateLimit(key) {
  await RateLimit.deleteOne({ key });
}

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'carcarex_secret_2026', { expiresIn: '30d' });
};

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

function hashOtp(email, otp) {
  const secret = process.env.JWT_SECRET || 'carcarex_secret_2026';
  return crypto
    .createHmac('sha256', secret)
    .update(`${String(email).trim().toLowerCase()}:${String(otp).trim()}`)
    .digest('hex');
}

function safeCompareHex(a, b) {
  const bufA = Buffer.from(String(a), 'hex');
  const bufB = Buffer.from(String(b), 'hex');
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function createAndSendOtpForUser(user, existingResendCount = 0) {
  const now = new Date();
  // Invalidate any previous unconsumed OTPs for this user
  await EmailOtp.updateMany(
    { userId: user._id, consumedAt: null },
    { $set: { consumedAt: now } }
  );

  const otp = crypto.randomInt(100000, 1000000).toString();
  const otpHash = hashOtp(user.email, otp);
  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);

  await EmailOtp.create({
    userId: user._id,
    email: user.email,
    otpHash,
    expiresAt,
    attempts: 0,
    resendCount: existingResendCount,
    lastSentAt: now,
  });

  if (isConsoleOtpMode()) {
    console.info(`[CarCareX DEMO OTP] Recipient: ${user.email} | OTP: ${otp} | Expires in: ${OTP_EXPIRY_MINUTES} minutes`);
    await recordEmailLog({
      recipientEmail: user.email,
      emailType: 'Console Demo OTP',
      status: 'Unknown',
      provider: 'console-demo',
    });
    return { expiresAt, deliveryMode: 'console' };
  }

  await sendVerificationOtpEmail({
    to: user.email,
    name: user.name,
    otp,
    expiresMinutes: OTP_EXPIRY_MINUTES,
  });

  // Development-only terminal OTP output (never in production logs or API responses)
  if (!isProductionEnv() && isDevOtpMode() && (process.env.NODE_ENV || '').toLowerCase() !== 'test') {
    console.info(`[DEV OTP MODE] Verification OTP for ${user.email}: ${otp} (valid for ${OTP_EXPIRY_MINUTES} minutes)`);
  }

  return { expiresAt, deliveryMode: 'email' };
}

function formatUserResponse(user, overrides = {}) {
  return {
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status || 'active',
    emailVerified: user.emailVerified !== false,
    accountStatus: user.accountStatus || 'active',
    isOnline: overrides.isOnline ?? Boolean(user.isOnline),
    lastLoginAt: overrides.lastLoginAt ?? user.lastLoginAt,
    lastSeenAt: overrides.lastSeenAt ?? user.lastSeenAt,
    createdAt: user.createdAt,
  };
}

// @desc    Register a new user (owner or center only) and send 6-digit email OTP
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const ipKey = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const rl = await checkPersistentRateLimit(`reg:${ipKey}`, 15, OTP_RATE_WINDOW_MS);
    if (!rl.allowed) {
      return res.status(429).json({
        message: `Too many registration attempts. Please try again in ${rl.retryAfterSec} seconds.`,
      });
    }

    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const password = String(req.body.password || '');
    const requestedRole = String(req.body.role || 'owner').trim().toLowerCase();

    if (!name || name.length < 2) {
      return res.status(400).json({ message: 'Full name is required (at least 2 characters).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (!phone || phone.length < 6) {
      return res.status(400).json({ message: 'A valid phone number is required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    // Strict Single-Admin security: public registration can NEVER create admin
    if (requestedRole === 'admin' || requestedRole === 'system_admin' || isDesignatedAdminEmail(email)) {
      return res.status(403).json({
        message: 'System Administrator registration is restricted and cannot be performed publicly.',
      });
    }

    const ALLOWED_PUBLIC_ROLES = ['owner', 'center'];
    if (!ALLOWED_PUBLIC_ROLES.includes(requestedRole)) {
      return res.status(400).json({ message: 'Invalid account type. Allowed roles: owner, center.' });
    }

    // Production requires a configured real email provider unless OTP_DELIVERY_MODE=console is explicitly enabled
    if (isProductionEnv() && !isConsoleOtpMode() && !isEmailProviderConfigured()) {
      return res.status(503).json({
        message: 'Registration is temporarily unavailable because email verification is not configured.',
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email address already exists.' });
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      role: requestedRole,
      status: 'active',
      emailVerified: false,
      emailVerifiedAt: null,
      accountStatus: 'pending_verification',
      isOnline: false,
      lastLoginAt: null,
      lastSeenAt: null,
    });

    let otpResult;
    try {
      otpResult = await createAndSendOtpForUser(user, 0);
    } catch (emailErr) {
      console.error('OTP email delivery failed during registration:', emailErr.message);
      if (isProductionEnv()) {
        await EmailOtp.deleteMany({ userId: user._id }).catch(() => {});
        await User.deleteOne({ _id: user._id }).catch(() => {});
        return res.status(502).json({
          message: 'Registration could not be completed because the verification email could not be sent.',
        });
      }
      return res.status(201).json({
        requiresVerification: true,
        email: user.email,
        emailSent: false,
        expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
        resendCooldownSeconds: 0,
        message: 'Account created, but we could not send the verification email right now. Please click Resend OTP.',
      });
    }

    res.status(201).json({
      requiresVerification: true,
      email: user.email,
      emailSent: true,
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
      message: otpResult?.deliveryMode === 'console'
        ? 'Verification code generated. Please enter the 6-digit OTP to activate your account.'
        : 'Verification code sent to your email. Please enter the 6-digit OTP to activate your account.',
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Verify 6-digit email OTP and activate user account
// @route   POST /api/auth/verify-otp
// @access  Public
const handleVerifyOtp = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || req.body.code || '').trim();

    if (!isValidEmail(email) || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: 'Please enter a valid email and 6-digit numeric OTP.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid verification request.' });
    }

    if (user.emailVerified === true && user.accountStatus === 'active') {
      return res.status(400).json({ message: 'This email is already verified. Please sign in.' });
    }

    const otpRecord = await EmailOtp.findOne({ userId: user._id, consumedAt: null }).sort({ createdAt: -1 });
    if (!otpRecord) {
      return res.status(400).json({ message: 'No active OTP found. Please request a new verification code.' });
    }

    if (otpRecord.expiresAt.getTime() < Date.now()) {
      otpRecord.consumedAt = new Date();
      await otpRecord.save();
      return res.status(400).json({ message: 'This OTP has expired. Please click Resend OTP to get a new code.' });
    }

    if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
      otpRecord.consumedAt = new Date();
      await otpRecord.save();
      return res.status(429).json({
        message: 'Maximum verification attempts exceeded. Please request a new OTP.',
      });
    }

    const expectedHash = hashOtp(email, otp);
    if (!safeCompareHex(otpRecord.otpHash, expectedHash)) {
      otpRecord.attempts += 1;
      const remaining = Math.max(0, OTP_MAX_ATTEMPTS - otpRecord.attempts);
      if (remaining === 0) {
        otpRecord.consumedAt = new Date();
      }
      await otpRecord.save();
      return res.status(400).json({
        message: remaining > 0
          ? `Incorrect OTP. ${remaining} attempt(s) remaining.`
          : 'Incorrect OTP. Maximum attempts reached; please request a new OTP.',
      });
    }

    // Valid OTP — consume immediately to prevent reuse
    const now = new Date();
    otpRecord.consumedAt = now;
    await otpRecord.save();

    user.emailVerified = true;
    user.emailVerifiedAt = now;
    user.accountStatus = 'active';
    user.status = 'active';
    user.isOnline = true;
    user.lastLoginAt = now;
    user.lastSeenAt = now;
    await user.save();

    res.json({
      message: 'Email verified successfully! Your account is now active.',
      user: formatUserResponse(user, { isOnline: true, lastLoginAt: now, lastSeenAt: now }),
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

router.post('/verify-otp', handleVerifyOtp);
router.post('/verify-email', handleVerifyOtp);

// @desc    Resend 6-digit email OTP with cooldown and rate limiting
// @route   POST /api/auth/resend-otp
// @access  Public
router.post('/resend-otp', async (req, res) => {
  try {
    if (isProductionEnv() && !isConsoleOtpMode() && !isEmailProviderConfigured()) {
      return res.status(503).json({
        message: 'Email verification service is currently unavailable.',
      });
    }

    const email = String(req.body.email || '').trim().toLowerCase();
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'No account found for this email address.' });
    }

    if (user.emailVerified === true && user.accountStatus === 'active') {
      return res.status(400).json({ message: 'Email is already verified. You can sign in now.' });
    }

    const latestOtp = await EmailOtp.findOne({ userId: user._id }).sort({ createdAt: -1 });
    const nowMs = Date.now();

    if (latestOtp) {
      const elapsedMs = nowMs - new Date(latestOtp.lastSentAt).getTime();
      if (elapsedMs < OTP_RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsedMs) / 1000);
        return res.status(429).json({
          message: `Please wait ${waitSec} seconds before requesting another OTP.`,
          retryAfterSeconds: waitSec,
        });
      }
    }

    const windowStart = new Date(nowMs - OTP_RATE_WINDOW_MS);
    const recentCount = await EmailOtp.countDocuments({
      userId: user._id,
      createdAt: { $gte: windowStart },
    });

    if (recentCount >= OTP_MAX_RESENDS_PER_WINDOW) {
      return res.status(429).json({
        message: 'Too many OTP requests. Please wait 15 minutes before trying again.',
      });
    }

    await createAndSendOtpForUser(user, recentCount);

    res.json({
      success: true,
      email: user.email,
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
      message: 'A new 6-digit verification code has been sent to your email.',
    });
  } catch (error) {
    console.error('Resend OTP error:', error.message);
    res.status(502).json({ message: 'Failed to send verification email. Please try again shortly.' });
  }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const ipKey = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const rlKey = `login:${ipKey}:${email}`;

    const rl = await checkPersistentRateLimit(rlKey, 10, OTP_RATE_WINDOW_MS);
    if (!rl.allowed) {
      return res.status(429).json({
        message: `Too many login attempts. Please try again in ${rl.retryAfterSec} seconds.`,
      });
    }

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Please enter both email and password.' });
    }

    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.status === 'disabled' || user.accountStatus === 'disabled') {
      return res.status(403).json({ message: 'This account has been disabled.' });
    }

    // Block unverified users from logging in
    if (user.emailVerified === false || user.accountStatus === 'pending_verification') {
      return res.status(403).json({
        message: 'Email verification is required before signing in. Please verify your email with the 6-digit OTP.',
        requiresVerification: true,
        email: user.email,
      });
    }

    // Single-Admin enforcement: reject any unauthorized admin account
    if (user.role === 'admin' && !isDesignatedAdminUser(user)) {
      return res.status(403).json({
        message: 'Unauthorized administrator account. Only the designated System Admin may sign in.',
      });
    }

    await clearPersistentRateLimit(rlKey);

    const now = new Date();
    await User.findByIdAndUpdate(user._id, {
      isOnline: true,
      lastLoginAt: now,
      lastSeenAt: now,
    });

    res.json({
      user: formatUserResponse(user, { isOnline: true, lastLoginAt: now, lastSeenAt: now }),
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Verify current authenticated user
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
  res.json({ user: formatUserResponse(req.user) });
});

// @desc    Change password for authenticated user
// @route   PUT /api/auth/change-password
// @access  Private
router.put('/change-password', protect, async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');
    const confirmPassword = req.body.confirmPassword !== undefined ? String(req.body.confirmPassword) : null;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }

    if (confirmPassword !== null && newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New password and confirmation password do not match.' });
    }

    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      return res.status(400).json({
        message: 'New password must be at least 8 characters long and include both letters and numbers.',
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({ message: 'New password must be different from your current password.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User account not found.' });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }

    // UserSchema pre('save') hook hashes the updated password with bcrypt
    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Could not update password. Please try again.' });
  }
});

// @desc    Heartbeat to maintain online status
// @route   POST /api/auth/heartbeat
// @access  Private
router.post('/heartbeat', protect, async (req, res) => {
  try {
    const now = new Date();
    await User.findByIdAndUpdate(req.user._id, { lastSeenAt: now, isOnline: true });
    res.json({ success: true, lastSeenAt: now, isOnline: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Logout user and mark offline
// @route   POST /api/auth/logout
// @access  Private
router.post('/logout', protect, async (req, res) => {
  try {
    const now = new Date();
    await User.findByIdAndUpdate(req.user._id, { isOnline: false, lastSeenAt: now });
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
