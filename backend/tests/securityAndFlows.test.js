process.env.NODE_ENV = 'test';
process.env.OTP_DELIVERY_MODE = 'email';
process.env.JWT_SECRET = 'test_jwt_secret_for_local_suite';
process.env.ADMIN_EMAIL = 'Speed Auto Care60@gmail.com';
process.env.INITIAL_ADMIN_PASSWORD = 'TestAdminSecurePass!2026';

const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../server');
const User = require('../models/User');
const EmailOtp = require('../models/EmailOtp');
const Appointment = require('../models/Appointment');
const { setTestEmailTransport } = require('../services/emailService');
const { bootstrapDesignatedAdmin } = require('../config/adminConfig');

let mongod;
let server;
let baseUrl;
let sentEmails = [];
let shouldFailEmail = false;

async function req(method, path, body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function extractOtp(emailObj) {
  const match = String(emailObj?.text || '').match(/\b(\d{6})\b/);
  return match ? match[1] : null;
}

async function runTests() {
  const results = [];
  const test = async (name, fn) => {
    try {
      await fn();
      results.push({ name, passed: true });
      console.log(`PASS: ${name}`);
    } catch (err) {
      results.push({ name, passed: false, error: err.message });
      console.error(`FAIL: ${name} -> ${err.message}`);
    }
  };

  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());

  setTestEmailTransport(async (mail) => {
    if (shouldFailEmail) {
      throw new Error('Simulated Resend API outage');
    }
    sentEmails.push(mail);
    return { id: `mock_${sentEmails.length}`, provider: 'test-transport' };
  });

  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });

  let ownerToken = '';
  let techToken = '';
  let adminToken = '';
  let ownerUserId = '';
  let techUserId = '';
  let vehicleId = '';
  let bookingId1 = '';
  let bookingId2 = '';

  // ── A. EMAIL VERIFICATION TESTS ──────────────────────────
  await test('A1. Reject invalid email format on registration', async () => {
    const res = await req('POST', '/api/auth/register', {
      name: 'Invalid User',
      email: 'not-an-email',
      phone: '01711111111',
      password: 'Password123!',
      role: 'owner',
    });
    assert.strictEqual(res.status, 400);
  });

  await test('A2. Register valid Owner -> unverified + sends 6-digit hashed OTP', async () => {
    sentEmails = [];
    const res = await req('POST', '/api/auth/register', {
      name: 'Test Owner',
      email: 'owner1@example.com',
      phone: '01711111111',
      password: 'Password123!',
      role: 'owner',
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.requiresVerification, true);
    assert.strictEqual(res.data.token, undefined);
    assert.strictEqual(sentEmails.length, 1);
    const otp = extractOtp(sentEmails[0]);
    assert.ok(/^\d{6}$/.test(otp), 'Expected 6-digit OTP in email');

    const dbUser = await User.findOne({ email: 'owner1@example.com' });
    assert.strictEqual(dbUser.emailVerified, false);
    assert.strictEqual(dbUser.accountStatus, 'pending_verification');
    ownerUserId = String(dbUser._id);

    const otpDoc = await EmailOtp.findOne({ userId: dbUser._id });
    assert.ok(otpDoc.otpHash && otpDoc.otpHash !== otp, 'OTP must be hashed, not plain text');
  });

  await test('A3. Reject duplicate email registration', async () => {
    const res = await req('POST', '/api/auth/register', {
      name: 'Dup Owner',
      email: 'owner1@example.com',
      phone: '01711111112',
      password: 'Password123!',
      role: 'owner',
    });
    assert.strictEqual(res.status, 400);
  });

  await test('A4. Block login before email verification', async () => {
    const res = await req('POST', '/api/auth/login', {
      email: 'owner1@example.com',
      password: 'Password123!',
    });
    assert.strictEqual(res.status, 403);
    assert.strictEqual(res.data.requiresVerification, true);
  });

  await test('A5. Reject incorrect OTP and decrement remaining attempts', async () => {
    const res = await req('POST', '/api/auth/verify-otp', {
      email: 'owner1@example.com',
      otp: '000000',
    });
    assert.strictEqual(res.status, 400);
    assert.ok(res.data.message.includes('attempt'));
  });

  await test('A6. Enforce resend OTP cooldown (60s)', async () => {
    const res = await req('POST', '/api/auth/resend-otp', {
      email: 'owner1@example.com',
    });
    assert.strictEqual(res.status, 429);
  });

  await test('A7. Resend OTP after cooldown invalidates old OTP and issues new OTP', async () => {
    const oldOtp = extractOtp(sentEmails[sentEmails.length - 1]);
    await EmailOtp.updateMany({ email: 'owner1@example.com' }, { $set: { lastSentAt: new Date(Date.now() - 65000) } });

    const resendRes = await req('POST', '/api/auth/resend-otp', {
      email: 'owner1@example.com',
    });
    assert.strictEqual(resendRes.status, 200);
    const newOtp = extractOtp(sentEmails[sentEmails.length - 1]);
    assert.ok(/^\d{6}$/.test(newOtp));

    // Old OTP must no longer work (unless random collision)
    if (oldOtp !== newOtp) {
      const oldVerify = await req('POST', '/api/auth/verify-otp', {
        email: 'owner1@example.com',
        otp: oldOtp,
      });
      assert.strictEqual(oldVerify.status, 400);
    }
  });

  await test('A8. Reject expired OTP', async () => {
    const activeOtp = extractOtp(sentEmails[sentEmails.length - 1]);
    await EmailOtp.updateMany({ email: 'owner1@example.com', consumedAt: null }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
    const res = await req('POST', '/api/auth/verify-otp', {
      email: 'owner1@example.com',
      otp: activeOtp,
    });
    assert.strictEqual(res.status, 400);
    assert.ok(res.data.message.toLowerCase().includes('expired'));
  });

  await test('A9. Verify with valid fresh OTP -> activates account & prevents OTP reuse', async () => {
    await EmailOtp.updateMany({ email: 'owner1@example.com' }, { $set: { lastSentAt: new Date(Date.now() - 65000) } });
    const resendRes = await req('POST', '/api/auth/resend-otp', { email: 'owner1@example.com' });
    assert.strictEqual(resendRes.status, 200);
    const validOtp = extractOtp(sentEmails[sentEmails.length - 1]);

    const verifyRes = await req('POST', '/api/auth/verify-otp', {
      email: 'owner1@example.com',
      otp: validOtp,
    });
    assert.strictEqual(verifyRes.status, 200);
    assert.ok(verifyRes.data.token);
    assert.strictEqual(verifyRes.data.user.emailVerified, true);

    const reuseRes = await req('POST', '/api/auth/verify-otp', {
      email: 'owner1@example.com',
      otp: validOtp,
    });
    assert.strictEqual(reuseRes.status, 400);
  });

  await test('A10. Login succeeds after email verification', async () => {
    const res = await req('POST', '/api/auth/login', {
      email: 'owner1@example.com',
      password: 'Password123!',
    });
    assert.strictEqual(res.status, 200);
    assert.ok(res.data.token);
    ownerToken = res.data.token;
  });

  // ── B. BOOKING ACCEPTANCE EMAIL TESTS ────────────────────
  await test('B1. Register & verify Service Technician + Owner creates vehicle & booking', async () => {
    const regTech = await req('POST', '/api/auth/register', {
      name: 'Reza Technician',
      email: 'tech1@example.com',
      phone: '01811111111',
      password: 'Password123!',
      role: 'center',
    });
    assert.strictEqual(regTech.status, 201);
    const techOtp = extractOtp(sentEmails[sentEmails.length - 1]);
    const verTech = await req('POST', '/api/auth/verify-otp', {
      email: 'tech1@example.com',
      otp: techOtp,
    });
    assert.strictEqual(verTech.status, 200);
    techToken = verTech.data.token;
    techUserId = String(verTech.data.user._id);

    const vehRes = await req('POST', '/api/vehicles', {
      make: 'Honda',
      model: 'Vezel',
      year: 2023,
      licensePlate: 'DHK-GHA-2231',
      vehicleCategory: 'SUV / Crossover',
    }, ownerToken);
    assert.strictEqual(vehRes.status, 201);
    vehicleId = vehRes.data._id;

    const bookRes = await req('POST', '/api/appointments', {
      vehicleId,
      serviceCategoryId: 'ac',
      serviceId: 'ac_master_service',
      problemDescription: 'AC not cooling properly',
      scheduledDate: '2026-12-05',
    }, ownerToken);
    assert.strictEqual(bookRes.status, 201);
    assert.strictEqual(bookRes.data.status, 'Requested');
    bookingId1 = bookRes.data._id;
  });

  await test('B2. Technician sees pending booking and accepts -> saves tech identity & sends branded email', async () => {
    const qRes = await req('GET', '/api/appointments', null, techToken);
    assert.strictEqual(qRes.status, 200);
    assert.ok(qRes.data.some((a) => a._id === bookingId1));

    const beforeEmails = sentEmails.length;
    const accRes = await req('PUT', `/api/appointments/${bookingId1}/status`, {
      status: 'Accepted',
      technicianNotes: 'Bay 2 assigned',
      // Attempt spoofing technician name from frontend — must be ignored!
      acceptedByTechnicianName: 'Fake Tech',
    }, techToken);

    assert.strictEqual(accRes.status, 200);
    assert.strictEqual(accRes.data.status, 'Accepted');
    assert.strictEqual(accRes.data.bookingAccepted, true);
    assert.strictEqual(accRes.data.emailSent, true);
    assert.strictEqual(accRes.data.confirmationEmailSent, true);
    assert.strictEqual(String(accRes.data.acceptedByTechnicianId), techUserId);
    assert.strictEqual(accRes.data.acceptedByTechnicianName, 'Reza Technician');
    assert.ok(accRes.data.acceptedAt);
    assert.strictEqual(accRes.data.acceptanceEmailStatus, 'sent');
    assert.ok(accRes.data.acceptanceEmailSentAt);

    assert.strictEqual(sentEmails.length, beforeEmails + 1);
    const mail = sentEmails[sentEmails.length - 1];
    assert.strictEqual(mail.to, 'owner1@example.com');
    const expectedOrderId = String(bookingId1).slice(-8).toUpperCase();
    assert.strictEqual(mail.subject, `Car Service Booking Confirmed - Speed Auto Care (#${expectedOrderId})`);
    assert.ok(mail.text.includes('Reza Technician'));
    assert.ok(mail.text.includes(expectedOrderId));
    assert.ok(mail.text.includes('DHK-GHA-2231'));
    assert.ok(mail.text.includes('Booking Summary:'));
  });

  await test('B3. Repeated acceptance is rejected (409) and sends no duplicate email', async () => {
    const beforeEmails = sentEmails.length;
    const dupRes = await req('PUT', `/api/appointments/${bookingId1}/status`, {
      status: 'Accepted',
    }, techToken);
    assert.strictEqual(dupRes.status, 409);
    assert.strictEqual(dupRes.data.message, 'This booking has already been accepted by another technician.');
    assert.strictEqual(sentEmails.length, beforeEmails);
  });

  await test('B4. Provider failure preserves Accepted status, returns emailSent:false, & retry succeeds without duplicates', async () => {
    const bookRes2 = await req('POST', '/api/appointments', {
      vehicleId,
      serviceCategoryId: 'ac',
      serviceId: 'ac_master_service',
      problemDescription: 'Second booking for retry test',
      scheduledDate: '2026-12-06',
    }, ownerToken);
    assert.strictEqual(bookRes2.status, 201);
    bookingId2 = bookRes2.data._id;

    shouldFailEmail = true;
    const accRes2 = await req('PUT', `/api/appointments/${bookingId2}/status`, {
      status: 'Accepted',
    }, techToken);
    shouldFailEmail = false;

    assert.strictEqual(accRes2.status, 200);
    assert.strictEqual(accRes2.data.status, 'Accepted');
    assert.strictEqual(accRes2.data.bookingAccepted, true);
    assert.strictEqual(accRes2.data.emailSent, false);
    assert.strictEqual(accRes2.data.confirmationEmailSent, false);
    assert.strictEqual(accRes2.data.acceptanceEmailStatus, 'failed');
    assert.ok(accRes2.data.acceptanceEmailError.includes('Simulated Resend API outage'));

    const retryRes = await req('POST', `/api/appointments/${bookingId2}/retry-acceptance-email`, {}, techToken);
    assert.strictEqual(retryRes.status, 200);
    assert.strictEqual(retryRes.data.appointment.acceptanceEmailStatus, 'sent');
    assert.strictEqual(retryRes.data.appointment.confirmationEmailSent, true);

    // Second retry must be blocked (409)
    const retryDup = await req('POST', `/api/appointments/${bookingId2}/retry-acceptance-email`, {}, techToken);
    assert.strictEqual(retryDup.status, 409);
  });

  await test('B5. Concurrent two-technician acceptance: only one wins, one gets 409, only 1 email sent, & all 6 stages work', async () => {
    // Register & verify a second technician
    const regTech2 = await req('POST', '/api/auth/register', {
      name: 'Second Technician',
      email: 'tech2@example.com',
      phone: '01822222222',
      password: 'Password123!',
      role: 'center',
    });
    assert.strictEqual(regTech2.status, 201);
    const tech2Otp = extractOtp(sentEmails[sentEmails.length - 1]);
    const verTech2 = await req('POST', '/api/auth/verify-otp', {
      email: 'tech2@example.com',
      otp: tech2Otp,
    });
    assert.strictEqual(verTech2.status, 200);
    const tech2Token = verTech2.data.token;

    const bookRes3 = await req('POST', '/api/appointments', {
      vehicleId,
      serviceCategoryId: 'ac',
      serviceId: 'ac_master_service',
      problemDescription: 'Concurrent race test booking',
      scheduledDate: '2026-12-08',
    }, ownerToken);
    assert.strictEqual(bookRes3.status, 201);
    const bookingId3 = bookRes3.data._id;

    // Owner cannot accept booking (403)
    const ownerAccept = await req('PUT', `/api/appointments/${bookingId3}/status`, { status: 'Accepted' }, ownerToken);
    assert.strictEqual(ownerAccept.status, 403);

    const emailsBefore = sentEmails.length;
    const [r1, r2] = await Promise.all([
      req('PUT', `/api/appointments/${bookingId3}/status`, { status: 'Accepted' }, techToken),
      req('PUT', `/api/appointments/${bookingId3}/status`, { status: 'Accepted' }, tech2Token),
    ]);

    const statuses = [r1.status, r2.status].sort();
    assert.deepStrictEqual(statuses, [200, 409], 'Exactly one technician must succeed (200) and one get 409');
    assert.strictEqual(sentEmails.length, emailsBefore + 1, 'Only 1 confirmation email may be sent');

    // Verify remaining 4 stages of 6-stage workflow work
    const winnerToken = r1.status === 200 ? techToken : tech2Token;
    for (const stage of ['Inspection', 'In Progress', 'Ready for Pickup', 'Completed']) {
      const stRes = await req('PUT', `/api/appointments/${bookingId3}/status`, { status: stage }, winnerToken);
      assert.strictEqual(stRes.status, 200);
      assert.strictEqual(stRes.data.status, stage);
    }

    // B6: Retry concurrency, assigned-technician-only guard, and failed retry state preservation
    const bookRes4 = await req('POST', '/api/appointments', {
      vehicleId,
      serviceCategoryId: 'ac',
      serviceId: 'ac_master_service',
      problemDescription: 'Concurrent retry guard booking',
      scheduledDate: '2026-12-09',
    }, ownerToken);
    assert.strictEqual(bookRes4.status, 201);
    const bookingId4 = bookRes4.data._id;

    shouldFailEmail = true;
    const initAcc4 = await req('PUT', `/api/appointments/${bookingId4}/status`, { status: 'Accepted' }, techToken);
    assert.strictEqual(initAcc4.status, 200);
    assert.strictEqual(initAcc4.data.acceptanceEmailStatus, 'failed');

    // Different technician cannot retry another technician's booking (403)
    const otherTechRetry = await req('POST', `/api/appointments/${bookingId4}/retry-acceptance-email`, {}, tech2Token);
    assert.strictEqual(otherTechRetry.status, 403);

    // Failed retry preserves Accepted status and original technician assignment
    const failedRetry = await req('POST', `/api/appointments/${bookingId4}/retry-acceptance-email`, {}, techToken);
    assert.strictEqual(failedRetry.status, 502);
    assert.strictEqual(failedRetry.data.appointment.status, 'Accepted');
    assert.strictEqual(String(failedRetry.data.appointment.acceptedByTechnicianId), techUserId);
    assert.strictEqual(failedRetry.data.appointment.acceptanceEmailStatus, 'failed');
    shouldFailEmail = false;

    // Two simultaneous retries: exactly 1 succeeds (200), 1 gets 409, and only 1 email is sent
    const retryEmailsBefore = sentEmails.length;
    const [ret1, ret2] = await Promise.all([
      req('POST', `/api/appointments/${bookingId4}/retry-acceptance-email`, {}, techToken),
      req('POST', `/api/appointments/${bookingId4}/retry-acceptance-email`, {}, techToken),
    ]);
    const retryStatuses = [ret1.status, ret2.status].sort();
    assert.deepStrictEqual(retryStatuses, [200, 409], 'Concurrent retries must allow exactly one 200 and reject duplicate with 409');
    assert.strictEqual(sentEmails.length, retryEmailsBefore + 1, 'Concurrent retries must send only 1 email');

    // Subsequent retry after confirmationEmailSent=true must return 409
    const postSentRetry = await req('POST', `/api/appointments/${bookingId4}/retry-acceptance-email`, {}, techToken);
    assert.strictEqual(postSentRetry.status, 409);
  });

  // ── C. SINGLE ADMIN SECURITY TESTS ───────────────────────
  await test('C1. Reject public registration with role=admin or designated admin email', async () => {
    const r1 = await req('POST', '/api/auth/register', {
      name: 'Hacker Admin',
      email: 'hacker@example.com',
      phone: '01900000000',
      password: 'Password123!',
      role: 'admin',
    });
    assert.strictEqual(r1.status, 403);

    const r2 = await req('POST', '/api/auth/register', {
      name: 'Fake Designated',
      email: 'Speed Auto Care60@gmail.com',
      phone: '01900000000',
      password: 'Password123!',
      role: 'owner',
    });
    assert.strictEqual(r2.status, 403);
  });

  await test('C2. Bootstrap designated Admin (Speed Auto Care60@gmail.com) can log in and access Admin APIs', async () => {
    await bootstrapDesignatedAdmin();
    const loginRes = await req('POST', '/api/auth/login', {
      email: 'Speed Auto Care60@gmail.com',
      password: process.env.INITIAL_ADMIN_PASSWORD,
    });
    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginRes.data.user.role, 'admin');
    adminToken = loginRes.data.token;

    const usersRes = await req('GET', '/api/users', null, adminToken);
    assert.strictEqual(usersRes.status, 200);
    assert.ok(Array.isArray(usersRes.data));
  });

  await test('C3. Owner and Technician cannot access Admin APIs (403)', async () => {
    const ownerAttempt = await req('GET', '/api/users', null, ownerToken);
    const techAttempt = await req('GET', '/api/users/stats', null, techToken);
    assert.strictEqual(ownerAttempt.status, 403);
    assert.strictEqual(techAttempt.status, 403);
  });

  await test('C4. Unauthorized admin account in DB is rejected at login & admin middleware', async () => {
    const rogue = await User.create({
      name: 'Rogue Admin',
      email: 'rogueadmin@example.com',
      phone: '01911111111',
      password: 'Password123!',
      role: 'admin',
      emailVerified: true,
      accountStatus: 'active',
    });
    const loginAttempt = await req('POST', '/api/auth/login', {
      email: 'rogueadmin@example.com',
      password: 'Password123!',
    });
    assert.strictEqual(loginAttempt.status, 403);

    // Role promotion endpoint is blocked
    const promoAttempt = await req('PUT', `/api/users/${ownerUserId}/role`, { role: 'admin' }, adminToken);
    assert.strictEqual(promoAttempt.status, 403);
    await rogue.deleteOne();
  });

  await test('C5. Designated Admin cannot be deleted', async () => {
    const adminDoc = await User.findOne({ email: 'Speed Auto Care60@gmail.com' });
    const delSelf = await req('DELETE', `/api/users/${adminDoc._id}`, null, adminToken);
    assert.strictEqual(delSelf.status, 400);
  });

  await test('C6. Change Password: wrong current, weak new, valid update, and login with new password', async () => {
    const wrongCur = await req('PUT', '/api/auth/change-password', {
      currentPassword: 'WrongCurrentPassword1',
      newPassword: 'NewStrongPassword2026',
      confirmPassword: 'NewStrongPassword2026',
    }, adminToken);
    assert.strictEqual(wrongCur.status, 401);

    const weakPw = await req('PUT', '/api/auth/change-password', {
      currentPassword: process.env.INITIAL_ADMIN_PASSWORD,
      newPassword: 'short',
      confirmPassword: 'short',
    }, adminToken);
    assert.strictEqual(weakPw.status, 400);

    const updatedPassword = 'UpdatedAdminPass!2026';
    const okChange = await req('PUT', '/api/auth/change-password', {
      currentPassword: process.env.INITIAL_ADMIN_PASSWORD,
      newPassword: updatedPassword,
      confirmPassword: updatedPassword,
    }, adminToken);
    assert.strictEqual(okChange.status, 200);
    assert.strictEqual(okChange.data.success, true);

    const oldLogin = await req('POST', '/api/auth/login', {
      email: 'Speed Auto Care60@gmail.com',
      password: process.env.INITIAL_ADMIN_PASSWORD,
    });
    assert.strictEqual(oldLogin.status, 401);

    const newLogin = await req('POST', '/api/auth/login', {
      email: 'Speed Auto Care60@gmail.com',
      password: updatedPassword,
    });
    assert.strictEqual(newLogin.status, 200);
    assert.ok(newLogin.data.token);
    adminToken = newLogin.data.token;
  });

  // ── D. REGRESSION TESTS ──────────────────────────────────
  await test('D1. Existing regression endpoints (vehicles, alerts, messages, catalogue) work', async () => {
    const vehs = await req('GET', '/api/vehicles', null, ownerToken);
    assert.strictEqual(vehs.status, 200);
    assert.ok(vehs.data.length >= 1);

    const cat = await req('GET', '/api/catalogue/services');
    assert.strictEqual(cat.status, 200);

    const msg = await req('POST', '/api/messages', { text: 'Hello workshop' }, ownerToken);
    assert.strictEqual(msg.status, 201);

    const alert = await req('POST', '/api/alerts', {
      appointmentId: bookingId1,
      title: 'Low Coolant',
      message: 'Coolant reservoir cracked',
      recommendedAction: 'Approve replacement',
    }, techToken);
    assert.strictEqual(alert.status, 201);
  });

  await test('D2. Persistent MongoDB rate limiter blocks excessive failed login attempts (429)', async () => {
    const RateLimit = require('../models/RateLimit');
    const targetEmail = 'ratelimit_target@example.com';
    // Trigger 10 failed login attempts
    for (let i = 0; i < 10; i++) {
      const r = await req('POST', '/api/auth/login', {
        email: targetEmail,
        password: 'WrongPassword!',
      });
      assert.strictEqual(r.status, 401);
    }
    // 11th attempt must be blocked by persistent RateLimit in MongoDB
    const blocked = await req('POST', '/api/auth/login', {
      email: targetEmail,
      password: 'WrongPassword!',
    });
    assert.strictEqual(blocked.status, 429);
    const rlDoc = await RateLimit.findOne({ key: new RegExp(targetEmail) });
    assert.ok(rlDoc && rlDoc.hits >= 10, 'RateLimit record should persist in MongoDB');
  });

  await test('D3. Production fails safely (503) and creates no unverified user if BREVO_API_KEY is missing', async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevProvider = process.env.EMAIL_PROVIDER;
    const prevKey = process.env.BREVO_API_KEY;
    setTestEmailTransport(null);

    try {
      process.env.NODE_ENV = 'production';
      process.env.EMAIL_PROVIDER = 'brevo';
      delete process.env.BREVO_API_KEY;

      const blockedEmail = 'prod_no_email@example.com';
      const res = await req('POST', '/api/auth/register', {
        name: 'Prod Blocked User',
        email: blockedEmail,
        phone: '01722222222',
        password: 'Password123!',
        role: 'owner',
      });
      assert.strictEqual(res.status, 503);
      const userInDb = await User.findOne({ email: blockedEmail });
      assert.strictEqual(userInDb, null, 'No unverified user should be created when production email is unconfigured');
    } finally {
      process.env.NODE_ENV = prevNodeEnv;
      if (prevProvider !== undefined) process.env.EMAIL_PROVIDER = prevProvider;
      else delete process.env.EMAIL_PROVIDER;
      if (prevKey !== undefined) process.env.BREVO_API_KEY = prevKey;
    }
  });

  await test('D4. Dev-only OTP mode registers without Brevo, never leaks OTP in API response, and logs OTP in dev terminal', async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevProvider = process.env.EMAIL_PROVIDER;
    const prevKey = process.env.BREVO_API_KEY;
    const origInfo = console.info;
    let capturedDevOtp = null;

    try {
      process.env.NODE_ENV = 'development';
      process.env.EMAIL_PROVIDER = 'dev';
      delete process.env.BREVO_API_KEY;

      console.info = (...args) => {
        const line = args.join(' ');
        const m = line.match(/\[DEV OTP MODE\].*?(\d{6})/);
        if (m) capturedDevOtp = m[1];
      };

      const devEmail = 'dev_otp_user@example.com';
      const regRes = await req('POST', '/api/auth/register', {
        name: 'Dev User',
        email: devEmail,
        phone: '01733333333',
        password: 'Password123!',
        role: 'owner',
      });
      assert.strictEqual(regRes.status, 201);
      assert.strictEqual(regRes.data.requiresVerification, true);
      assert.strictEqual(JSON.stringify(regRes.data).includes(capturedDevOtp), false, 'OTP must never appear in API response');
      assert.ok(/^\d{6}$/.test(capturedDevOtp), 'Dev OTP must be logged to local dev terminal');

      const verifyRes = await req('POST', '/api/auth/verify-otp', {
        email: devEmail,
        otp: capturedDevOtp,
      });
      assert.strictEqual(verifyRes.status, 200);
      assert.ok(verifyRes.data.token);
      assert.strictEqual(verifyRes.data.user.emailVerified, true);
    } finally {
      console.info = origInfo;
      process.env.NODE_ENV = prevNodeEnv;
      if (prevProvider !== undefined) process.env.EMAIL_PROVIDER = prevProvider;
      else delete process.env.EMAIL_PROVIDER;
      if (prevKey !== undefined) process.env.BREVO_API_KEY = prevKey;
    }
  });

  await test('D5. Brevo API payload uses 2221684@iub.edu.bd / Speed Auto Care Support & Technician In Progress sends notification', async () => {
    const prevProvider = process.env.EMAIL_PROVIDER;
    const prevKey = process.env.BREVO_API_KEY;
    const origFetch = global.fetch;
    const brevoCalls = [];

    try {
      setTestEmailTransport(null);
      process.env.EMAIL_PROVIDER = 'brevo';
      process.env.BREVO_API_KEY = 'xkeysib-test-placeholder';

      global.fetch = async (url, opts) => {
        if (String(url) === 'https://api.brevo.com/v3/smtp/email') {
          brevoCalls.push({ url, opts, body: JSON.parse(opts.body) });
          return {
            ok: true,
            status: 201,
            json: async () => ({ messageId: '<brevo-test-123@brevo.com>' }),
          };
        }
        return origFetch(url, opts);
      };

      const startRes = await req('PUT', `/api/appointments/${bookingId1}/status`, {
        status: 'In Progress',
        technicianNotes: 'Bay 2 work started',
      }, techToken);
      assert.strictEqual(startRes.status, 200);
      assert.strictEqual(startRes.data.status, 'In Progress');

      // Allow fire-and-forget notification promise to settle
      await new Promise((r) => setTimeout(r, 80));
      assert.strictEqual(brevoCalls.length, 1);
      assert.strictEqual(brevoCalls[0].opts.headers['api-key'], 'xkeysib-test-placeholder');
      assert.deepStrictEqual(brevoCalls[0].body.sender, {
        email: '2221684@iub.edu.bd',
        name: 'Speed Auto Care Support',
      });
      assert.strictEqual(brevoCalls[0].body.to[0].email, 'owner1@example.com');
      assert.ok(brevoCalls[0].body.subject.includes('Started'));
      assert.ok(brevoCalls[0].body.textContent.includes('Reza Technician'));
      assert.ok(brevoCalls[0].body.textContent.includes('Status: IN PROGRESS'));
    } finally {
      global.fetch = origFetch;
      if (prevProvider !== undefined) process.env.EMAIL_PROVIDER = prevProvider;
      else delete process.env.EMAIL_PROVIDER;
      if (prevKey !== undefined) process.env.BREVO_API_KEY = prevKey;
      else delete process.env.BREVO_API_KEY;
    }
  });

  await test('E1. Email & OTP Monitoring: logs Sent/Failed without OTPs, enforces Admin-only, filters, paginates, and handles Brevo webhooks', async () => {
    const EmailLog = require('../models/EmailLog');
    const prevWebhookSecret = process.env.BREVO_WEBHOOK_SECRET;
    process.env.BREVO_WEBHOOK_SECRET = 'test_brevo_webhook_secret_2026';

    try {
      // 1. Create a failed OTP log scenario via simulated failure
      setTestEmailTransport(async () => {
        throw new Error('Brevo error with secret xkeysib-secret123 and code 999888');
      });
      const failEmail = 'failed_otp_log@example.com';
      const failReg = await req('POST', '/api/auth/register', {
        name: 'Fail Log User',
        email: failEmail,
        phone: '01744444444',
        password: 'Password123!',
        role: 'owner',
      });
      assert.strictEqual(failReg.status, 201);

      // 2. Create a successful OTP log via Brevo mock with explicit messageId
      const successEmail = 'webhook_otp_log@example.com';
      setTestEmailTransport(async () => ({ id: '<msg-webhook-001@brevo.com>', provider: 'brevo' }));
      const okReg = await req('POST', '/api/auth/register', {
        name: 'Webhook Log User',
        email: successEmail,
        phone: '01755555555',
        password: 'Password123!',
        role: 'owner',
      });
      assert.strictEqual(okReg.status, 201);

      // 3. Normal users (Owner & Technician) must be denied access (403)
      const ownerStats = await req('GET', '/api/admin/email-monitoring/stats', null, ownerToken);
      const techLogs = await req('GET', '/api/admin/email-monitoring/logs', null, techToken);
      assert.strictEqual(ownerStats.status, 403);
      assert.strictEqual(techLogs.status, 403);

      // 4. Designated Admin can fetch stats and paginated/filtered logs
      const statsRes = await req('GET', '/api/admin/email-monitoring/stats', null, adminToken);
      assert.strictEqual(statsRes.status, 200);
      assert.ok(statsRes.data.totalOtpEmailsSent >= 2);
      assert.ok(statsRes.data.failedEmails >= 1);
      assert.ok(typeof statsRes.data.verifiedAccounts === 'number');
      assert.ok(typeof statsRes.data.pendingVerification === 'number');

      const failedLogsRes = await req('GET', '/api/admin/email-monitoring/logs?status=Failed&emailType=Registration%20OTP&page=1&limit=5', null, adminToken);
      assert.strictEqual(failedLogsRes.status, 200);
      assert.ok(failedLogsRes.data.logs.some((l) => l.recipientEmail === failEmail));
      const serialized = JSON.stringify(failedLogsRes.data);
      assert.strictEqual(serialized.includes('xkeysib-secret123'), false, 'API key must be redacted in logs');
      assert.strictEqual(serialized.includes('999888'), false, 'OTP/6-digit code must never appear in logs');

      // Pagination check
      const pageRes = await req('GET', '/api/admin/email-monitoring/logs?page=1&limit=2', null, adminToken);
      assert.strictEqual(pageRes.status, 200);
      assert.ok(pageRes.data.logs.length <= 2);
      assert.ok(pageRes.data.totalPages >= 1);

      // 5. Brevo Webhook security & deduplication
      const unauthWebhook = await req('POST', '/api/admin/email-monitoring/brevo-webhook', {
        event: 'delivered',
        'message-id': 'msg-webhook-001@brevo.com',
      });
      assert.strictEqual(unauthWebhook.status, 401);

      const whRes1 = await fetch(`${baseUrl}/api/admin/email-monitoring/brevo-webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer test_brevo_webhook_secret_2026',
        },
        body: JSON.stringify({
          event: 'delivered',
          'message-id': '<msg-webhook-001@brevo.com>',
          ts_event: 1796000000,
        }),
      });
      const whData1 = await whRes1.json();
      assert.strictEqual(whRes1.status, 200);
      assert.strictEqual(whData1.status, 'Delivered');

      // Duplicate webhook event must be deduplicated cleanly
      const whRes2 = await fetch(`${baseUrl}/api/admin/email-monitoring/brevo-webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer test_brevo_webhook_secret_2026',
        },
        body: JSON.stringify({
          event: 'delivered',
          'message-id': '<msg-webhook-001@brevo.com>',
          ts_event: 1796000000,
        }),
      });
      const whData2 = await whRes2.json();
      assert.strictEqual(whRes2.status, 200);
      assert.strictEqual(whData2.duplicate, true);

      const matchingLogs = await EmailLog.find({ recipientEmail: successEmail });
      assert.strictEqual(matchingLogs.length, 1);
      assert.strictEqual(matchingLogs[0].status, 'Delivered');
    } finally {
      if (prevWebhookSecret !== undefined) process.env.BREVO_WEBHOOK_SECRET = prevWebhookSecret;
      else delete process.env.BREVO_WEBHOOK_SECRET;
    }
  });

  await test('F1. Console OTP mode (OTP_DELIVERY_MODE=console): logs to terminal only, never stores OTP in EmailLog, never counts as Delivered', async () => {
    const EmailLog = require('../models/EmailLog');
    const prevMode = process.env.OTP_DELIVERY_MODE;
    const prevKey = process.env.BREVO_API_KEY;
    const origInfo = console.info;
    let demoOtp = null;

    try {
      process.env.OTP_DELIVERY_MODE = 'console';
      delete process.env.BREVO_API_KEY;
      setTestEmailTransport(async () => {
        throw new Error('Brevo should NOT be called for registration OTP when OTP_DELIVERY_MODE=console');
      });

      console.info = (...args) => {
        const line = args.join(' ');
        const m = line.match(/\[Speed Auto Care DEMO OTP\] Recipient: ([^|]+) \| OTP: (\d{6}) \| Expires in: 5 minutes/);
        if (m) demoOtp = m[2];
      };

      const beforeStats = await req('GET', '/api/admin/email-monitoring/stats', null, adminToken);
      const demoEmail = 'console_demo_student@example.com';
      const regRes = await req('POST', '/api/auth/register', {
        name: 'Console Demo User',
        email: demoEmail,
        phone: '01766666666',
        password: 'Password123!',
        role: 'owner',
      });
      assert.strictEqual(regRes.status, 201);
      assert.strictEqual(regRes.data.requiresVerification, true);
      assert.ok(/^\d{6}$/.test(demoOtp), 'Expected 6-digit OTP in [Speed Auto Care DEMO OTP] terminal output');
      assert.strictEqual(JSON.stringify(regRes.data).includes(demoOtp), false, 'OTP must never appear in API response');

      // Verify EmailLog records Console Demo OTP without OTP value and without counting as Sent/Delivered
      const logDoc = await EmailLog.findOne({ recipientEmail: demoEmail });
      assert.ok(logDoc);
      assert.strictEqual(logDoc.emailType, 'Console Demo OTP');
      assert.strictEqual(logDoc.status, 'Unknown');
      assert.strictEqual(JSON.stringify(logDoc.toObject()).includes(demoOtp), false, 'OTP must never be stored in EmailLog');

      const afterStats = await req('GET', '/api/admin/email-monitoring/stats', null, adminToken);
      assert.strictEqual(afterStats.data.deliveredEmails, beforeStats.data.deliveredEmails, 'Console OTP must not count as delivered');
      assert.strictEqual(afterStats.data.successfullySent, beforeStats.data.successfullySent, 'Console OTP must not count as sent email');

      // Unverified user cannot access protected routes
      const unauthLogin = await req('POST', '/api/auth/login', {
        email: demoEmail,
        password: 'Password123!',
      });
      assert.strictEqual(unauthLogin.status, 403);

      // Wrong OTP rejected, correct OTP verifies, reuse rejected
      const wrongVerify = await req('POST', '/api/auth/verify-otp', { email: demoEmail, otp: '000000' });
      assert.strictEqual(wrongVerify.status, 400);

      const okVerify = await req('POST', '/api/auth/verify-otp', { email: demoEmail, otp: demoOtp });
      assert.strictEqual(okVerify.status, 200);
      assert.ok(okVerify.data.token);

      const reuseVerify = await req('POST', '/api/auth/verify-otp', { email: demoEmail, otp: demoOtp });
      assert.strictEqual(reuseVerify.status, 400);
    } finally {
      console.info = origInfo;
      if (prevMode !== undefined) process.env.OTP_DELIVERY_MODE = prevMode;
      else delete process.env.OTP_DELIVERY_MODE;
      if (prevKey !== undefined) process.env.BREVO_API_KEY = prevKey;
    }
  });

  await test('F2. No silent fallback to console OTP in production when Brevo fails or is unconfigured', async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevMode = process.env.OTP_DELIVERY_MODE;
    const prevProvider = process.env.EMAIL_PROVIDER;
    const prevKey = process.env.BREVO_API_KEY;
    const origInfo = console.info;
    let demoLogPrinted = false;

    try {
      process.env.NODE_ENV = 'production';
      delete process.env.OTP_DELIVERY_MODE;
      process.env.EMAIL_PROVIDER = 'brevo';
      process.env.BREVO_API_KEY = 'xkeysib-fake-for-failure-test';
      setTestEmailTransport(async () => {
        throw new Error('Brevo outage');
      });
      console.info = (...args) => {
        if (args.join(' ').includes('[Speed Auto Care DEMO OTP]')) demoLogPrinted = true;
      };

      const res = await req('POST', '/api/auth/register', {
        name: 'No Fallback User',
        email: 'no_silent_fallback@example.com',
        phone: '01777777777',
        password: 'Password123!',
        role: 'owner',
      });
      assert.strictEqual(res.status, 502);
      assert.strictEqual(demoLogPrinted, false, 'Must NEVER silently fall back to console OTP');
    } finally {
      console.info = origInfo;
      process.env.NODE_ENV = prevNodeEnv;
      if (prevMode !== undefined) process.env.OTP_DELIVERY_MODE = prevMode;
      else delete process.env.OTP_DELIVERY_MODE;
      if (prevProvider !== undefined) process.env.EMAIL_PROVIDER = prevProvider;
      else delete process.env.EMAIL_PROVIDER;
      if (prevKey !== undefined) process.env.BREVO_API_KEY = prevKey;
      else delete process.env.BREVO_API_KEY;
    }
  });

  await test('F3. Gmail SMTP OTP mode (OTP_DELIVERY_MODE=gmail) sends OTP via Gmail without Brevo and fails safely if unconfigured', async () => {
    const EmailLog = require('../models/EmailLog');
    const prevNodeEnv = process.env.NODE_ENV;
    const prevMode = process.env.OTP_DELIVERY_MODE;
    const prevProvider = process.env.EMAIL_PROVIDER;
    const prevKey = process.env.BREVO_API_KEY;
    const prevGmailUser = process.env.GMAIL_USER;
    const prevGmailPass = process.env.GMAIL_APP_PASSWORD;

    try {
      process.env.NODE_ENV = 'production';
      process.env.OTP_DELIVERY_MODE = 'gmail';
      delete process.env.EMAIL_PROVIDER;
      delete process.env.BREVO_API_KEY;
      delete process.env.GMAIL_USER;
      delete process.env.GMAIL_APP_PASSWORD;

      // Missing Gmail credentials in production must fail safely (503)
      const unconfRes = await req('POST', '/api/auth/register', {
        name: 'Gmail Unconfigured',
        email: 'gmail_unconf@example.com',
        phone: '01788888881',
        password: 'Password123!',
        role: 'owner',
      });
      assert.strictEqual(unconfRes.status, 503);

      // Configured Gmail credentials without BREVO_API_KEY must send via gmail-smtp
      process.env.GMAIL_USER = 'Speed Auto Care.support@gmail.com';
      process.env.GMAIL_APP_PASSWORD = 'test-app-password-16';
      const captured = [];
      setTestEmailTransport(async (payload) => {
        captured.push(payload);
        return { id: '<gmail-otp-123@gmail.com>', provider: 'gmail-smtp' };
      });

      const okRes = await req('POST', '/api/auth/register', {
        name: 'Gmail OTP User',
        email: 'gmail_otp_user@example.com',
        phone: '01788888882',
        password: 'Password123!',
        role: 'owner',
      });
      assert.strictEqual(okRes.status, 201);
      assert.strictEqual(okRes.data.requiresVerification, true);
      assert.strictEqual(okRes.data.emailSent, true);
      assert.strictEqual(captured.length, 1);
      assert.strictEqual(captured[0].provider, 'gmail-smtp');
      assert.strictEqual(captured[0].to, 'gmail_otp_user@example.com');

      const otpMatch = captured[0].text.match(/\b(\d{6})\b/);
      assert.ok(otpMatch, 'Gmail OTP email must contain a 6-digit OTP');

      const logDoc = await EmailLog.findOne({ recipientEmail: 'gmail_otp_user@example.com', emailType: 'Registration OTP' }).sort({ createdAt: -1 });
      assert.ok(logDoc, 'EmailLog must record Registration OTP');
      assert.strictEqual(logDoc.provider, 'gmail-smtp');
      assert.strictEqual(logDoc.status, 'Sent');
      assert.strictEqual(JSON.stringify(logDoc.toObject()).includes(otpMatch[1]), false, 'OTP must never be stored in EmailLog');
    } finally {
      setTestEmailTransport(null);
      process.env.NODE_ENV = prevNodeEnv;
      if (prevMode !== undefined) process.env.OTP_DELIVERY_MODE = prevMode;
      else delete process.env.OTP_DELIVERY_MODE;
      if (prevProvider !== undefined) process.env.EMAIL_PROVIDER = prevProvider;
      else delete process.env.EMAIL_PROVIDER;
      if (prevKey !== undefined) process.env.BREVO_API_KEY = prevKey;
      else delete process.env.BREVO_API_KEY;
      if (prevGmailUser !== undefined) process.env.GMAIL_USER = prevGmailUser;
      else delete process.env.GMAIL_USER;
      if (prevGmailPass !== undefined) process.env.GMAIL_APP_PASSWORD = prevGmailPass;
      else delete process.env.GMAIL_APP_PASSWORD;
    }
  });

  await test('F4. Google Apps Script HTTPS relay sends OTP & Booking Confirmation without SMTP ports and redacts secrets', async () => {
    const EmailLog = require('../models/EmailLog');
    const RateLimit = require('../models/RateLimit');
    await RateLimit.deleteMany({ key: /^reg:/ });
    const prevNodeEnv = process.env.NODE_ENV;
    const prevMode = process.env.OTP_DELIVERY_MODE;
    const prevUrl = process.env.GMAIL_APPS_SCRIPT_URL;
    const prevSecret = process.env.GMAIL_APPS_SCRIPT_SECRET;
    const origFetch = global.fetch;
    const calls = [];

    try {
      setTestEmailTransport(null);
      process.env.NODE_ENV = 'production';
      process.env.OTP_DELIVERY_MODE = 'gmail';
      process.env.GMAIL_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbTestDeploy123/exec';
      process.env.GMAIL_APPS_SCRIPT_SECRET = 'apps_script_super_secret_xyz';

      global.fetch = async (url, opts) => {
        if (!String(url).startsWith('https://script.google.com/')) {
          return origFetch(url, opts);
        }
        calls.push({ url: String(url), body: JSON.parse(opts.body) });
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ ok: true, messageId: 'gas-msg-001' }),
        };
      };

      const regRes = await req('POST', '/api/auth/register', {
        name: 'Apps Script User',
        email: 'gas_user@example.com',
        phone: '01799999991',
        password: 'Password123!',
        role: 'owner',
      });
      assert.strictEqual(regRes.status, 201);
      assert.strictEqual(regRes.data.emailSent, true);
      assert.strictEqual(calls.length, 1);
      assert.strictEqual(calls[0].url, 'https://script.google.com/macros/s/AKfycbTestDeploy123/exec');
      assert.strictEqual(calls[0].body.secret, 'apps_script_super_secret_xyz');
      assert.strictEqual(calls[0].body.to, 'gas_user@example.com');
      assert.ok(/\b\d{6}\b/.test(calls[0].body.textBody), 'Apps Script payload must contain 6-digit OTP');

      const logDoc = await EmailLog.findOne({ recipientEmail: 'gas_user@example.com', emailType: 'Registration OTP' }).sort({ createdAt: -1 });
      assert.ok(logDoc);
      assert.strictEqual(logDoc.provider, 'gmail-apps-script');
      assert.strictEqual(logDoc.status, 'Sent');

      // Error redaction check
      const { sanitizeEmailError } = require('../services/emailService');
      const sanitized = sanitizeEmailError('Failed at https://script.google.com/macros/s/AKfycbTestDeploy123/exec with apps_script_super_secret_xyz');
      assert.strictEqual(sanitized.includes('AKfycbTestDeploy123'), false);
      assert.strictEqual(sanitized.includes('apps_script_super_secret_xyz'), false);
    } finally {
      global.fetch = origFetch;
      setTestEmailTransport(null);
      process.env.NODE_ENV = prevNodeEnv;
      if (prevMode !== undefined) process.env.OTP_DELIVERY_MODE = prevMode;
      else delete process.env.OTP_DELIVERY_MODE;
      if (prevUrl !== undefined) process.env.GMAIL_APPS_SCRIPT_URL = prevUrl;
      else delete process.env.GMAIL_APPS_SCRIPT_URL;
      if (prevSecret !== undefined) process.env.GMAIL_APPS_SCRIPT_SECRET = prevSecret;
      else delete process.env.GMAIL_APPS_SCRIPT_SECRET;
    }
  });

  await test('G1. Hybrid & EV catalogue, offers endpoint, written quote approval, and completion warranty work', async () => {
    const catRes = await req('GET', '/api/catalogue/services');
    assert.strictEqual(catRes.status, 200);
    const hybridCat = catRes.data.find((c) => c.id === 'hybrid_ev');
    assert.ok(hybridCat && hybridCat.services.length >= 3, 'Hybrid & EV category must be included');

    const offersRes = await req('GET', '/api/catalogue/offers');
    assert.strictEqual(offersRes.status, 200);
    assert.ok(Array.isArray(offersRes.data) && offersRes.data.length >= 4, 'Service offers must be returned');

    // Technician sends written quote, non-owner cannot approve, owner approves, then completes with warranty
    const quoteRes = await req('PUT', `/api/appointments/${bookingId1}/quote`, {
      quoteAmount: 22500,
      quoteNotes: 'Hybrid battery cell balancing & fan cleaning',
    }, techToken);
    assert.strictEqual(quoteRes.status, 200);
    assert.strictEqual(quoteRes.data.quoteAmount, 22500);
    assert.strictEqual(quoteRes.data.quoteApproved, false);

    const techApprove = await req('PUT', `/api/appointments/${bookingId1}/approve-quote`, {}, techToken);
    assert.strictEqual(techApprove.status, 403, 'Technician must not approve own quote');

    const ownerApprove = await req('PUT', `/api/appointments/${bookingId1}/approve-quote`, {}, ownerToken);
    assert.strictEqual(ownerApprove.status, 200);
    assert.strictEqual(ownerApprove.data.quoteApproved, true);

    const completeRes = await req('PUT', `/api/appointments/${bookingId1}/status`, {
      status: 'Completed',
      warrantyMonths: 6,
    }, techToken);
    assert.strictEqual(completeRes.status, 200);
    assert.strictEqual(completeRes.data.warrantyMonths, 6);
    assert.ok(completeRes.data.completedAt);
  });

  // ── H. INVOICE GENERATION, PDF, GMAIL & SECURITY TESTS ───
  let invoiceId1 = '';
  let invoiceId2 = '';
  let bookingId3 = '';
  let bookingId4 = '';
  let otherOwnerToken = '';
  let otherTechToken = '';

  await test('H1. Technician finalizes job with multiple rows -> backend calculates totals, generates PDF & emails Owner', async () => {
    const Invoice = require('../models/Invoice');

    // Create a fresh booking and accept it as techUserId
    const bRes = await req('POST', '/api/appointments', {
      vehicleId,
      serviceType: 'Hybrid Battery Health & Oil Service',
      problemDescription: 'Full hybrid inspection & fluid change',
    }, ownerToken);
    assert.strictEqual(bRes.status, 201);
    bookingId3 = bRes.data._id;

    const accRes = await req('PUT', `/api/appointments/${bookingId3}/status`, {
      status: 'Accepted',
    }, techToken);
    assert.strictEqual(accRes.status, 200);

    sentEmails = [];
    // Restore test transport in case G1/F left it null
    setTestEmailTransport(async (mail) => {
      if (shouldFailEmail) {
        throw new Error('Simulated SMTP outage');
      }
      sentEmails.push(mail);
      return { id: `mock_inv_${sentEmails.length}`, provider: 'gmail-smtp' };
    });

    const finRes = await req('POST', `/api/invoices/finalize/${bookingId3}`, {
      diagnosisSummary: 'Engine oil degraded, hybrid fan dusty',
      workPerformed: '5W-30 oil change and hybrid cooling fan service',
      partsReplaced: '5W-30 Oil 4L, OEM Oil Filter',
      invoiceDate: '2026-12-03',
      customerPhone: '01711111111',
      customerAddress: 'House 10, Road 4, Banani, Dhaka',
      vehicleMakeModel: 'Toyota Prius',
      vehicleYear: 2019,
      registrationNumber: 'DHAKA-METRO-GA-11-2233',
      currentMileage: 54200,
      items: [
        { description: '5W-30 Synthetic Oil (4L)', unitPrice: 4500, quantity: 1, rowTotal: 999999 },
        { description: 'OEM Oil Filter', unitPrice: 850, quantity: 2, rowTotal: 1 },
        { description: 'Hybrid Cooling Fan Cleaning Labor', unitPrice: 1800, quantity: 1 },
      ],
      vatAmount: 400,
      discount: 200,
      subtotal: 1, // Tampered client value must be ignored
      grandTotal: 1, // Tampered client value must be ignored
      paymentMethod: 'bKash',
      transactionRef: 'BKX998877',
      termsAndWarranty: '6-month workmanship warranty on hybrid fan cleaning.',
      assignedTechnicianName: 'Test Tech',
      workshopName: 'Dhaka Hybrid Center',
      workshopAddress: 'Plot 24, Pragati Sarani, Dhaka',
      workshopPhone: '+8801700000000',
      recipientEmail: 'attacker@evil.example', // Must be ignored!
    }, techToken);

    assert.strictEqual(finRes.status, 201);
    assert.strictEqual(finRes.data.emailSent, true);
    assert.strictEqual(finRes.data.emailStatus, 'sent');
    assert.strictEqual(finRes.data.appointment.status, 'Completed');

    const inv = finRes.data.invoice;
    invoiceId1 = inv._id;
    assert.ok(inv.invoiceNumber.startsWith('INV-'));
    // 4500*1 + 850*2 + 1800*1 = 8000; + 400 - 200 = 8200
    assert.strictEqual(inv.subtotal, 8000);
    assert.strictEqual(inv.vatAmount, 400);
    assert.strictEqual(inv.discount, 200);
    assert.strictEqual(inv.grandTotal, 8200);
    assert.strictEqual(inv.currency, 'BDT');
    assert.strictEqual(inv.emailRecipient, 'owner1@example.com');

    assert.strictEqual(sentEmails.length, 1);
    assert.strictEqual(sentEmails[0].from, 'CarCareX <carcarex.support@gmail.com>');
    assert.strictEqual(sentEmails[0].to, 'owner1@example.com');
    assert.ok(sentEmails[0].subject.includes('Your CarCareX Service Invoice - Booking #'));
    assert.strictEqual(sentEmails[0].attachments.length, 1);
    assert.strictEqual(sentEmails[0].attachments[0].contentType, 'application/pdf');
    assert.ok(sentEmails[0].attachments[0].content.slice(0, 5).toString() === '%PDF-');

    const dbInv = await Invoice.findById(invoiceId1);
    assert.ok(dbInv);
  });

  await test('H2. Duplicate invoice prevention, negative/invalid financial validation, and technician authorization', async () => {
    // Duplicate finalize on already completed booking3 -> 409
    const dupRes = await req('POST', `/api/invoices/finalize/${bookingId3}`, {
      diagnosisSummary: 'Dup',
      workPerformed: 'Dup',
      partsReplaced: 'Dup',
      customerPhone: '01711111111',
      customerAddress: 'Dhaka',
      vehicleYear: 2019,
      currentMileage: 1000,
      items: [{ description: 'Item', unitPrice: 100, quantity: 1 }],
      paymentMethod: 'Cash',
      termsAndWarranty: 'Warranty',
      workshopName: 'Workshop',
      workshopAddress: 'Dhaka',
    }, techToken);
    assert.strictEqual(dupRes.status, 409);

    // Create another booking & accept by tech1
    const b4 = await req('POST', '/api/appointments', {
      vehicleId,
      serviceType: 'Brake Service',
      problemDescription: 'Brake squeak',
    }, ownerToken);
    bookingId4 = b4.data._id;
    await req('PUT', `/api/appointments/${bookingId4}/status`, { status: 'Accepted' }, techToken);

    // Register a second technician and second owner
    const tech2User = await User.create({
      name: 'Other Tech',
      email: 'othertech@example.com',
      phone: '01722222222',
      password: 'Password123!',
      role: 'center',
      emailVerified: true,
      accountStatus: 'active',
    });
    const loginT2 = await req('POST', '/api/auth/login', {
      email: 'othertech@example.com',
      password: 'Password123!',
    });
    otherTechToken = loginT2.data.token;

    await User.create({
      name: 'Other Owner',
      email: 'otherowner@example.com',
      phone: '01733333333',
      password: 'Password123!',
      role: 'owner',
      emailVerified: true,
      accountStatus: 'active',
    });
    const loginO2 = await req('POST', '/api/auth/login', {
      email: 'otherowner@example.com',
      password: 'Password123!',
    });
    otherOwnerToken = loginO2.data.token;
    assert.ok(tech2User && otherTechToken && otherOwnerToken);

    // Owner cannot finalize -> 403
    const ownerFin = await req('POST', `/api/invoices/finalize/${bookingId4}`, {}, ownerToken);
    assert.strictEqual(ownerFin.status, 403);

    // Unassigned technician cannot finalize -> 403
    const otherTechFin = await req('POST', `/api/invoices/finalize/${bookingId4}`, {
      diagnosisSummary: 'Test',
      workPerformed: 'Test',
      partsReplaced: 'Test',
      customerPhone: '01711111111',
      customerAddress: 'Dhaka',
      vehicleYear: 2019,
      currentMileage: 5000,
      items: [{ description: 'Pads', unitPrice: 1000, quantity: 1 }],
      paymentMethod: 'Cash',
      termsAndWarranty: 'Standard',
      workshopName: 'Workshop',
      workshopAddress: 'Dhaka',
    }, otherTechToken);
    assert.strictEqual(otherTechFin.status, 403);

    // Negative unit price rejected -> 400
    const negRes = await req('POST', `/api/invoices/finalize/${bookingId4}`, {
      diagnosisSummary: 'Test',
      workPerformed: 'Test',
      partsReplaced: 'Test',
      customerPhone: '01711111111',
      customerAddress: 'Dhaka',
      vehicleYear: 2019,
      currentMileage: 5000,
      items: [{ description: 'Pads', unitPrice: -500, quantity: 1 }],
      paymentMethod: 'Cash',
      termsAndWarranty: 'Standard',
      workshopName: 'Workshop',
      workshopAddress: 'Dhaka',
    }, techToken);
    assert.strictEqual(negRes.status, 400);

    // Discount > subtotal+vat rejected -> 400
    const discRes = await req('POST', `/api/invoices/finalize/${bookingId4}`, {
      diagnosisSummary: 'Test',
      workPerformed: 'Test',
      partsReplaced: 'Test',
      customerPhone: '01711111111',
      customerAddress: 'Dhaka',
      vehicleYear: 2019,
      currentMileage: 5000,
      items: [{ description: 'Pads', unitPrice: 1000, quantity: 1 }],
      vatAmount: 0,
      discount: 1500,
      paymentMethod: 'Cash',
      termsAndWarranty: 'Standard',
      workshopName: 'Workshop',
      workshopAddress: 'Dhaka',
    }, techToken);
    assert.strictEqual(discRes.status, 400);
  });

  await test('H3. Owner can download own PDF invoice; another Owner receives 403', async () => {
    const listRes = await req('GET', '/api/invoices', null, ownerToken);
    assert.strictEqual(listRes.status, 200);
    assert.ok(listRes.data.some((i) => i._id === invoiceId1));

    const pdfRes = await fetch(`${baseUrl}/api/invoices/${invoiceId1}/pdf`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.strictEqual(pdfRes.status, 200);
    assert.ok((pdfRes.headers.get('content-type') || '').includes('application/pdf'));
    const buf = Buffer.from(await pdfRes.arrayBuffer());
    assert.ok(buf.slice(0, 5).toString() === '%PDF-', 'Response must be a valid PDF binary');

    const otherView = await req('GET', `/api/invoices/${invoiceId1}`, null, otherOwnerToken);
    assert.strictEqual(otherView.status, 403);

    const otherPdf = await fetch(`${baseUrl}/api/invoices/${invoiceId1}/pdf`, {
      headers: { Authorization: `Bearer ${otherOwnerToken}` },
    });
    assert.strictEqual(otherPdf.status, 403);
  });

  await test('H4. SMTP failure/timeout preserves job completion & invoice, and concurrent retry sends once', async () => {
    setTestEmailTransport(async () => {
      const err = new Error('Connection timed out');
      err.code = 'ETIMEDOUT';
      throw err;
    });

    const finFail = await req('POST', `/api/invoices/finalize/${bookingId4}`, {
      diagnosisSummary: 'Front brake pads worn',
      workPerformed: 'Replaced front brake pads',
      partsReplaced: 'OEM Front Brake Pads',
      customerPhone: '01711111111',
      customerAddress: 'Dhaka',
      vehicleYear: 2019,
      currentMileage: 55000,
      items: [{ description: 'Front Brake Pad Replacement', unitPrice: 3200, quantity: 1 }],
      vatAmount: 0,
      discount: 0,
      paymentMethod: 'Cash',
      termsAndWarranty: '3 months warranty',
      workshopName: 'Dhaka Hybrid Center',
      workshopAddress: 'Plot 24, Dhaka',
    }, techToken);

    assert.strictEqual(finFail.status, 201);
    assert.strictEqual(finFail.data.emailSent, false);
    assert.strictEqual(finFail.data.emailStatus, 'failed');
    assert.strictEqual(finFail.data.appointment.status, 'Completed');
    assert.strictEqual(finFail.data.invoice.emailUncertain, true);
    invoiceId2 = finFail.data.invoice._id;

    // Owner can still download PDF even though email failed
    const pdfRes = await fetch(`${baseUrl}/api/invoices/${invoiceId2}/pdf`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.strictEqual(pdfRes.status, 200);

    // Concurrent retry protection: only one succeeds, the other gets 409
    sentEmails = [];
    setTestEmailTransport(async (mail) => {
      await new Promise((r) => setTimeout(r, 40));
      sentEmails.push(mail);
      return { id: `mock_retry_${sentEmails.length}`, provider: 'gmail-smtp' };
    });

    const [r1, r2] = await Promise.all([
      req('POST', `/api/invoices/${invoiceId2}/retry-email`, {}, techToken),
      req('POST', `/api/invoices/${invoiceId2}/retry-email`, {}, techToken),
    ]);
    const statuses = [r1.status, r2.status].sort();
    assert.deepStrictEqual(statuses, [200, 409]);
    assert.strictEqual(sentEmails.length, 1);

    setTestEmailTransport(null);
  });

  await new Promise((r) => server.close(r));
  await mongoose.disconnect();
  await mongod.stop();

  const failed = results.filter((r) => !r.passed);
  console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} tests passed.`);
  if (failed.length > 0) {
    process.exit(1);
  }
}

runTests().catch(async (err) => {
  console.error('Test runner fatal error:', err);
  if (server) server.close();
  await mongoose.disconnect().catch(() => {});
  if (mongod) await mongod.stop().catch(() => {});
  process.exit(1);
});
