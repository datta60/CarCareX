const crypto = require('crypto');
const express = require('express');
const router = express.Router();
const EmailLog = require('../models/EmailLog');
const User = require('../models/User');
const { protect, admin } = require('../middleware/authMiddleware');
const { sanitizeEmailError } = require('../services/emailService');

function safeCompareSecret(provided, expected) {
  if (!provided || !expected) return false;
  const bufA = Buffer.from(String(provided));
  const bufB = Buffer.from(String(expected));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function normalizeMessageId(rawId) {
  return String(rawId || '').trim().replace(/^<|>$/g, '');
}

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// @desc    Get Email & OTP Monitoring statistics
// @route   GET /api/admin/email-monitoring/stats
// @access  Private/Admin (Designated Admin only)
router.get('/stats', protect, admin, async (req, res) => {
  try {
    const [
      totalOtpEmailsSent,
      successfullySent,
      deliveredEmails,
      failedEmails,
      verifiedAccounts,
      pendingVerification,
    ] = await Promise.all([
      EmailLog.countDocuments({ emailType: 'Registration OTP' }),
      EmailLog.countDocuments({ status: { $in: ['Sent', 'Delivered'] } }),
      EmailLog.countDocuments({ status: 'Delivered' }),
      EmailLog.countDocuments({ status: 'Failed' }),
      User.countDocuments({ emailVerified: { $ne: false } }),
      User.countDocuments({ emailVerified: false }),
    ]);

    res.json({
      totalOtpEmailsSent,
      successfullySent,
      deliveredEmails,
      failedEmails,
      verifiedAccounts,
      pendingVerification,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load email monitoring statistics.' });
  }
});

// @desc    Get paginated Email & OTP activity logs with search & filters
// @route   GET /api/admin/email-monitoring/logs
// @access  Private/Admin (Designated Admin only)
router.get('/logs', protect, admin, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const search = String(req.query.search || '').trim();
    const status = String(req.query.status || 'all').trim();
    const emailType = String(req.query.emailType || 'all').trim();

    const query = {};
    if (search) {
      query.recipientEmail = { $regex: escapeRegex(search), $options: 'i' };
    }
    if (status && status !== 'all' && ['Sent', 'Failed', 'Delivered', 'Unknown'].includes(status)) {
      query.status = status;
    }
    if (emailType && emailType !== 'all' && ['Registration OTP', 'Booking Notification', 'Console Demo OTP', 'Service Invoice'].includes(emailType)) {
      query.emailType = emailType;
    }

    const [total, logs] = await Promise.all([
      EmailLog.countDocuments(query),
      EmailLog.find(query)
        .select('_id recipientEmail emailType sentAt status errorMessage deliveredAt')
        .sort({ sentAt: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    res.json({
      logs,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load email activity logs.' });
  }
});

// @desc    Receive authenticated Brevo delivery/bounce/failure webhook events
// @route   POST /api/admin/email-monitoring/brevo-webhook
// @access  Webhook Secret Protected (BREVO_WEBHOOK_SECRET)
router.post('/brevo-webhook', async (req, res) => {
  const configuredSecret = process.env.BREVO_WEBHOOK_SECRET;
  if (!configuredSecret) {
    return res.status(503).json({ message: 'Brevo webhook verification secret is not configured.' });
  }

  const authHeader = String(req.headers.authorization || '');
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerSecret = String(req.headers['x-brevo-webhook-secret'] || '').trim();
  const providedSecret = bearerToken || headerSecret;

  if (!safeCompareSecret(providedSecret, configuredSecret)) {
    return res.status(401).json({ message: 'Unauthorized webhook signature.' });
  }

  try {
    const payload = req.body || {};
    const eventName = String(payload.event || '').trim().toLowerCase();
    const rawMsgId = payload['message-id'] || payload.messageId || '';
    const normId = normalizeMessageId(rawMsgId);

    if (!eventName || !normId) {
      return res.status(400).json({ message: 'Missing event or message-id in webhook payload.' });
    }

    const logDoc = await EmailLog.findOne({
      $or: [
        { providerMessageId: normId },
        { providerMessageId: `<${normId}>` },
        { providerMessageId: String(rawMsgId).trim() },
      ],
    });

    if (!logDoc) {
      return res.status(200).json({ received: true, matched: false });
    }

    const eventTimestamp = String(payload.ts_event || payload.ts || payload.date || '');
    const dedupeKey = `${eventName}:${normId}:${eventTimestamp}`;
    if (logDoc.processedWebhookEventKeys.includes(dedupeKey)) {
      return res.status(200).json({ received: true, matched: true, duplicate: true });
    }

    if (eventName === 'delivered') {
      logDoc.status = 'Delivered';
      logDoc.deliveredAt = payload.ts_event ? new Date(Number(payload.ts_event) * 1000) : new Date();
      logDoc.errorMessage = null;
    } else if (['hard_bounce', 'soft_bounce', 'blocked', 'invalid_email', 'error', 'deferred'].includes(eventName)) {
      logDoc.status = 'Failed';
      logDoc.errorMessage = sanitizeEmailError(payload.reason || `Brevo event: ${eventName}`);
    }

    logDoc.processedWebhookEventKeys.push(dedupeKey);
    await logDoc.save();

    return res.status(200).json({ received: true, matched: true, status: logDoc.status });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to process webhook event.' });
  }
});

module.exports = router;
