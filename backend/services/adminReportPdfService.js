const PDFDocument = require('pdfkit');

function formatDateTime(val) {
  if (!val) return 'Not recorded';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return 'Not recorded';
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isSameLocalDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function drawPageHeader(doc, title, generatedAtStr) {
  doc.save();
  doc.rect(0, 0, doc.page.width, 64).fill('#0B1120');
  doc.rect(0, 64, doc.page.width, 3).fill('#D19500');
  doc
    .fillColor('#FFFFFF')
    .font('Helvetica-Bold')
    .fontSize(15)
    .text('SPEED AUTO CARE — SYSTEM ADMIN REPORT', 36, 18);
  doc
    .fillColor('#CBD5E1')
    .font('Helvetica')
    .fontSize(8.5)
    .text(`${title}  |  Generated: ${generatedAtStr}`, 36, 40);
  doc.restore();
  doc.y = 82;
}

function ensureSpace(doc, neededHeight, subtitle, generatedAtStr) {
  if (doc.y + neededHeight > doc.page.height - 46) {
    doc.addPage();
    drawPageHeader(doc, subtitle, generatedAtStr);
  }
}

function drawSectionHeading(doc, text) {
  doc.moveDown(0.35);
  const y = doc.y;
  doc.save();
  doc.rect(36, y, doc.page.width - 72, 20).fill('#0F172A');
  doc.rect(36, y, 3, 20).fill('#D19500');
  doc
    .fillColor('#FFFFFF')
    .font('Helvetica-Bold')
    .fontSize(9.5)
    .text(text, 46, y + 5, { width: doc.page.width - 92 });
  doc.restore();
  doc.y = y + 26;
}

/**
 * Generate a comprehensive System Admin PDF report covering:
 * - Who is online now & who was active today
 * - Customer vehicle orders & completion breakdown per owner (e.g. 1/2 Completed)
 * - Full user directory
 */
function generateAdminReportPdfBuffer({ users = [], vehicles = [], appointments = [] }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 36,
      info: {
        Title: 'Speed Auto Care — System Admin Report',
        Author: 'Speed Auto Care Admin',
      },
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const now = new Date();
    const generatedAtStr = formatDateTime(now);
    const ONLINE_TIMEOUT_MS = 90 * 1000;

    // Index vehicles & appointments by owner ID
    const vehiclesByOwner = new Map();
    for (const v of vehicles) {
      const oid = String(v.owner || '');
      if (!oid) continue;
      if (!vehiclesByOwner.has(oid)) vehiclesByOwner.set(oid, []);
      vehiclesByOwner.get(oid).push(v);
    }

    const ordersByOwner = new Map();
    for (const appt of appointments) {
      const oid = String(appt.owner?._id || appt.owner || '');
      if (!oid) continue;
      if (!ordersByOwner.has(oid)) ordersByOwner.set(oid, []);
      ordersByOwner.get(oid).push(appt);
    }

    // Enrich users
    const enrichedUsers = users.map((u) => {
      const uid = String(u._id);
      const lastSeen = u.lastSeenAt ? new Date(u.lastSeenAt) : null;
      const lastLogin = u.lastLoginAt ? new Date(u.lastLoginAt) : null;
      const isOnlineNow = Boolean(
        u.isOnline && lastSeen && now.getTime() - lastSeen.getTime() <= ONLINE_TIMEOUT_MS
      );
      const activeToday = Boolean(
        isOnlineNow ||
          (lastSeen && !Number.isNaN(lastSeen.getTime()) && isSameLocalDay(lastSeen, now)) ||
          (lastLogin && !Number.isNaN(lastLogin.getTime()) && isSameLocalDay(lastLogin, now))
      );

      const userVehicles = vehiclesByOwner.get(uid) || [];
      const userOrders = ordersByOwner.get(uid) || [];
      const completedOrders = userOrders.filter((o) => o.status === 'Completed');
      const pendingOrders = userOrders.filter(
        (o) => o.status !== 'Completed' && o.status !== 'Cancelled'
      );

      return {
        ...u,
        uid,
        isOnlineNow,
        activeToday,
        userVehicles,
        userOrders,
        completedOrders,
        pendingOrders,
      };
    });

    const onlineNowUsers = enrichedUsers.filter((u) => u.isOnlineNow);
    const activeTodayUsers = enrichedUsers.filter((u) => u.activeToday);
    const totalCompletedOrders = appointments.filter((a) => a.status === 'Completed').length;
    const totalPendingOrders = appointments.filter(
      (a) => a.status !== 'Completed' && a.status !== 'Cancelled'
    ).length;
    const ownersWithOrders = enrichedUsers.filter(
      (u) => u.userOrders.length > 0 || u.userVehicles.length > 0
    );

    const subtitle = 'Active Users & Vehicle Order Completion Summary';
    drawPageHeader(doc, subtitle, generatedAtStr);

    // KPI Summary Strip
    const kpis = [
      { label: 'Total Users', value: String(enrichedUsers.length) },
      { label: 'Online Now', value: String(onlineNowUsers.length) },
      { label: 'Active Today', value: String(activeTodayUsers.length) },
      { label: 'Vehicles', value: String(vehicles.length) },
      { label: 'Total Orders', value: String(appointments.length) },
      { label: 'Completed', value: String(totalCompletedOrders) },
      { label: 'Pending/Active', value: String(totalPendingOrders) },
    ];

    const boxGap = 6;
    const usableW = doc.page.width - 72;
    const boxW = (usableW - boxGap * (kpis.length - 1)) / kpis.length;
    const kpiY = doc.y;
    kpis.forEach((k, idx) => {
      const x = 36 + idx * (boxW + boxGap);
      doc.save();
      doc.roundedRect(x, kpiY, boxW, 40, 4).fillAndStroke('#F8FAFC', '#CBD5E1');
      doc
        .fillColor('#64748B')
        .font('Helvetica-Bold')
        .fontSize(6.5)
        .text(k.label.toUpperCase(), x + 4, kpiY + 7, { width: boxW - 8, align: 'center' });
      doc
        .fillColor('#0F172A')
        .font('Helvetica-Bold')
        .fontSize(12)
        .text(k.value, x + 4, kpiY + 19, { width: boxW - 8, align: 'center' });
      doc.restore();
    });
    doc.y = kpiY + 50;

    // SECTION 1: Active Users (Online Now & Active Today)
    drawSectionHeading(
      doc,
      `1. ACTIVE USERS — ONLINE NOW (${onlineNowUsers.length}) & ACTIVE TODAY (${activeTodayUsers.length})`
    );

    if (activeTodayUsers.length === 0) {
      doc
        .fillColor('#475569')
        .font('Helvetica')
        .fontSize(9)
        .text('No users have recorded activity today yet.', 40);
      doc.moveDown(0.5);
    } else {
      for (const u of activeTodayUsers) {
        ensureSpace(doc, 24, subtitle, generatedAtStr);
        const y = doc.y;
        const badge = u.isOnlineNow ? 'ONLINE NOW' : 'ACTIVE TODAY';
        const badgeColor = u.isOnlineNow ? '#15803D' : '#B45309';
        const lastActivity = formatDateTime(u.lastSeenAt || u.lastLoginAt);
        doc
          .fillColor(badgeColor)
          .font('Helvetica-Bold')
          .fontSize(8)
          .text(`[${badge}]`, 40, y, { width: 72 });
        doc
          .fillColor('#0F172A')
          .font('Helvetica-Bold')
          .fontSize(8.5)
          .text(`${u.name || 'User'} (${u.role || 'owner'})`, 114, y, { width: 175 });
        doc
          .fillColor('#475569')
          .font('Helvetica')
          .fontSize(8)
          .text(`${u.email || ''}  |  Last active: ${lastActivity}`, 292, y, {
            width: doc.page.width - 332,
          });
        doc.y = y + 16;
      }
    }

    // SECTION 2: Vehicle Orders & Completion Status per Customer
    drawSectionHeading(
      doc,
      `2. VEHICLE ORDERS & COMPLETION STATUS BY CUSTOMER (${ownersWithOrders.length} Customers)`
    );

    if (ownersWithOrders.length === 0) {
      doc
        .fillColor('#475569')
        .font('Helvetica')
        .fontSize(9)
        .text('No vehicle orders recorded yet.', 40);
      doc.moveDown(0.5);
    } else {
      for (const owner of ownersWithOrders) {
        const orderLines = owner.userOrders.map((ord) => {
          const v = ord.vehicle || {};
          const vName = [v.year, v.make, v.model].filter(Boolean).join(' ') || 'Vehicle';
          const plate = v.licensePlate ? ` (${v.licensePlate})` : '';
          const svc = ord.serviceName || ord.serviceType || 'Service';
          const isDone = ord.status === 'Completed';
          return {
            isDone,
            status: ord.status || 'Requested',
            text: `${vName}${plate} — ${svc}`,
          };
        });

        const blockHeight = 28 + Math.max(1, orderLines.length) * 14;
        ensureSpace(doc, blockHeight + 8, subtitle, generatedAtStr);

        const startY = doc.y;
        doc.save();
        doc
          .roundedRect(36, startY, usableW, blockHeight, 4)
          .fillAndStroke('#F8FAFC', '#CBD5E1');
        doc.restore();

        const completedCount = owner.completedOrders.length;
        const totalCount = owner.userOrders.length;
        const pendingCount = owner.pendingOrders.length;
        const summaryTag =
          totalCount === 0
            ? `${owner.userVehicles.length} Vehicle(s) | No Orders Yet`
            : `${totalCount} Order(s): ${completedCount} Completed, ${pendingCount} Not Completed`;

        doc
          .fillColor('#0F172A')
          .font('Helvetica-Bold')
          .fontSize(9)
          .text(
            `${owner.name || 'Customer'}  (${owner.email || 'No email'} | ${owner.phone || 'No phone'})`,
            44,
            startY + 6,
            { width: usableW - 190 }
          );

        doc
          .fillColor(completedCount === totalCount && totalCount > 0 ? '#15803D' : '#B45309')
          .font('Helvetica-Bold')
          .fontSize(8)
          .text(summaryTag, 36 + usableW - 184, startY + 7, {
            width: 176,
            align: 'right',
          });

        let lineY = startY + 22;
        if (orderLines.length === 0) {
          doc
            .fillColor('#64748B')
            .font('Helvetica')
            .fontSize(8)
            .text('Registered vehicle(s), no service bookings submitted.', 48, lineY);
        } else {
          for (const line of orderLines) {
            doc
              .fillColor(line.isDone ? '#15803D' : '#C83720')
              .font('Helvetica-Bold')
              .fontSize(7.5)
              .text(`[${line.status.toUpperCase()}]`, 48, lineY, { width: 92 });
            doc
              .fillColor('#1E293B')
              .font('Helvetica')
              .fontSize(8)
              .text(line.text, 142, lineY, { width: usableW - 116 });
            lineY += 14;
          }
        }

        doc.y = startY + blockHeight + 6;
      }
    }

    // SECTION 3: Full User Directory Summary
    drawSectionHeading(doc, `3. REGISTERED USERS DIRECTORY (${enrichedUsers.length})`);

    // Table header
    const drawDirHeader = () => {
      ensureSpace(doc, 32, subtitle, generatedAtStr);
      const hy = doc.y;
      doc.save();
      doc.rect(36, hy, usableW, 18).fill('#1E293B');
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(7.5);
      doc.text('NAME & PHONE', 42, hy + 5, { width: 130 });
      doc.text('EMAIL', 174, hy + 5, { width: 135 });
      doc.text('ROLE', 312, hy + 5, { width: 52 });
      doc.text('ACTIVITY', 366, hy + 5, { width: 72 });
      doc.text('ORDERS (DONE/TOTAL)', 440, hy + 5, { width: 112, align: 'right' });
      doc.restore();
      doc.y = hy + 20;
    };

    drawDirHeader();

    enrichedUsers.forEach((u, idx) => {
      if (doc.y + 20 > doc.page.height - 46) {
        doc.addPage();
        drawPageHeader(doc, subtitle, generatedAtStr);
        drawDirHeader();
      }
      const ry = doc.y;
      if (idx % 2 === 1) {
        doc.save();
        doc.rect(36, ry, usableW, 16).fill('#F8FAFC');
        doc.restore();
      }
      const activityLabel = u.isOnlineNow
        ? 'Online Now'
        : u.activeToday
        ? 'Active Today'
        : 'Offline';
      const ordersLabel =
        u.userOrders.length > 0
          ? `${u.completedOrders.length}/${u.userOrders.length} Completed`
          : '—';

      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(7.5).text(
        `${u.name || 'User'}`,
        42,
        ry + 4,
        { width: 130, lineBreak: false }
      );
      doc.fillColor('#334155').font('Helvetica').fontSize(7.5).text(
        u.email || '',
        174,
        ry + 4,
        { width: 135, lineBreak: false }
      );
      doc.text((u.role || 'owner').toUpperCase(), 312, ry + 4, { width: 52, lineBreak: false });
      doc
        .fillColor(u.isOnlineNow ? '#15803D' : u.activeToday ? '#B45309' : '#64748B')
        .text(activityLabel, 366, ry + 4, { width: 72, lineBreak: false });
      doc
        .fillColor('#0F172A')
        .text(ordersLabel, 440, ry + 4, { width: 112, align: 'right', lineBreak: false });
      doc.y = ry + 16;
    });

    doc.end();
  });
}

module.exports = {
  generateAdminReportPdfBuffer,
};
