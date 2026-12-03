const PDFDocument = require('pdfkit');

function formatMoneyBDT(value) {
  const num = Number(value || 0);
  if (!Number.isFinite(num)) return 'BDT 0.00';
  return `BDT ${num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatInvoiceDate(dateVal) {
  const d = dateVal ? new Date(dateVal) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

function drawLeftAccentStripe(doc) {
  const x = 14;
  const segments = [
    { y: 40, h: 110, color: '#D9A441' },
    { y: 158, h: 95, color: '#1E5AA8' },
    { y: 261, h: 110, color: '#0F172A' },
    { y: 379, h: 90, color: '#D9A441' },
    { y: 477, h: 115, color: '#1E5AA8' },
    { y: 600, h: 120, color: '#0F172A' },
  ];
  doc.save();
  for (const seg of segments) {
    doc.roundedRect(x, seg.y, 7, seg.h, 3).fill(seg.color);
  }
  doc.restore();
}

function drawTableHeader(doc, y, col) {
  const tableWidth = col.totalEnd - col.slStart;
  doc.save();
  doc.rect(col.slStart, y, tableWidth, 24).fill('#1E5AA8');
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(8.5);
  doc.text('SL', col.slStart + 6, y + 7, { width: col.descStart - col.slStart - 8, align: 'center' });
  doc.text('SERVICE & PARTS DESCRIPTION', col.descStart + 6, y + 7, {
    width: col.unitStart - col.descStart - 10,
    align: 'left',
  });
  doc.text('UNIT PRICE (BDT)', col.unitStart + 4, y + 7, {
    width: col.qtyStart - col.unitStart - 8,
    align: 'right',
  });
  doc.text('QTY', col.qtyStart + 4, y + 7, {
    width: col.totalStart - col.qtyStart - 8,
    align: 'center',
  });
  doc.text('TOTAL (BDT)', col.totalStart + 4, y + 7, {
    width: col.totalEnd - col.totalStart - 10,
    align: 'right',
  });
  doc.restore();
  return y + 24;
}

function drawStamp(doc, cx, cy, workshopName) {
  doc.save();
  doc.circle(cx, cy, 30).lineWidth(2).strokeColor('#B91C1C').stroke();
  doc.circle(cx, cy, 25).lineWidth(0.8).strokeColor('#B91C1C').stroke();

  doc.fillColor('#B91C1C').font('Helvetica-Bold').fontSize(6.5);
  doc.text('VERIFIED SERVICE', cx - 24, cy - 15, { width: 48, align: 'center' });

  doc.fontSize(7.2).text(
    String(workshopName || 'WORKSHOP').slice(0, 18).toUpperCase(),
    cx - 24,
    cy - 4,
    { width: 48, align: 'center' }
  );

  doc.fontSize(6).text('AUTHORIZED', cx - 24, cy + 10, { width: 48, align: 'center' });
  doc.restore();
}

/**
 * Generates a professional multi-page-capable PDF invoice buffer for a finalized appointment.
 * Strictly uses actual invoice/booking/workshop data without hardcoded brand identity.
 */
function generateInvoicePdfBuffer(invoice) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 42,
        bufferPages: true,
        info: {
          Title: `Service Invoice ${invoice.invoiceNumber}`,
          Author: invoice.workshopName || 'CarCareX Partner Workshop',
          Subject: `Service Invoice for Booking #${invoice.bookingRef}`,
        },
      });

      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const leftX = 42;
      const rightEdge = doc.page.width - 42;
      const contentWidth = rightEdge - leftX;

      drawLeftAccentStripe(doc);

      // ── HEADER ─────────────────────────────────────────────
      const headerY = 38;
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(17);
      doc.text(invoice.workshopName || 'Service Workshop', leftX, headerY, {
        width: 280,
      });

      const afterWorkshopNameY = doc.y + 2;
      doc.fillColor('#1E5AA8').font('Helvetica-Bold').fontSize(9.5);
      doc.text('Vehicle Service & Diagnostic Center', leftX, afterWorkshopNameY, { width: 280 });

      doc.fillColor('#334155').font('Helvetica').fontSize(8.5);
      doc.text(invoice.workshopAddress || '', leftX, doc.y + 3, { width: 280 });
      if (invoice.workshopPhone) {
        doc.text(`Phone: ${invoice.workshopPhone}`, leftX, doc.y + 2, { width: 280 });
      }
      const leftHeaderBottom = doc.y;

      // Right-hand INVOICE title
      doc.fillColor('#1E5AA8').font('Helvetica-Bold').fontSize(25);
      doc.text('INVOICE', rightEdge - 200, headerY, { width: 200, align: 'right' });
      doc.rect(rightEdge - 165, headerY + 30, 165, 3).fill('#D9A441');
      doc.fillColor('#475569').font('Helvetica-Oblique').fontSize(8.5);
      doc.text(
        'Dealer-level diagnosis, genuine parts & transparent billing',
        rightEdge - 210,
        headerY + 38,
        { width: 210, align: 'right' }
      );

      let y = Math.max(leftHeaderBottom, headerY + 64) + 14;
      doc.moveTo(leftX, y).lineTo(rightEdge, y).lineWidth(0.75).strokeColor('#CBD5E1').stroke();
      y += 10;

      // ── 3-COLUMN METADATA STRIP ────────────────────────────
      const colW = contentWidth / 3;
      const c1 = leftX;
      const c2 = leftX + colW + 4;
      const c3 = leftX + colW * 2 + 8;

      const drawMetaField = (x, topY, label, value, w) => {
        doc.fillColor('#B45309').font('Helvetica-Bold').fontSize(7.5).text(label, x, topY, { width: w });
        doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(9).text(String(value || 'N/A'), x, topY + 10, {
          width: w,
        });
        return doc.y;
      };

      const r1a = drawMetaField(c1, y, 'INVOICE NUMBER', invoice.invoiceNumber, colW - 8);
      const r1b = drawMetaField(
        c2,
        y,
        'VEHICLE MODEL / YEAR',
        `${invoice.vehicleMakeModel || 'Vehicle'}${invoice.vehicleYear ? ` (${invoice.vehicleYear})` : ''}`,
        colW - 8
      );
      const r1c = drawMetaField(c3, y, 'INVOICE TO (CLIENT NAME)', invoice.customerName, colW - 8);

      const row2Y = Math.max(r1a, r1b, r1c) + 8;
      const r2a = drawMetaField(c1, row2Y, 'INVOICE DATE', formatInvoiceDate(invoice.invoiceDate), colW - 8);
      const r2b = drawMetaField(
        c2,
        row2Y,
        'REG. NO & MILEAGE',
        `${invoice.registrationNumber || 'N/A'}  |  ${Number(invoice.currentMileage || 0).toLocaleString()} km`,
        colW - 8
      );
      const r2c = drawMetaField(
        c3,
        row2Y,
        'CLIENT PHONE & ADDRESS',
        `${invoice.customerPhone || 'N/A'}\n${invoice.customerAddress || 'N/A'}`,
        colW - 8
      );

      y = Math.max(r2a, r2b, r2c) + 10;
      doc.moveTo(leftX, y).lineTo(rightEdge, y).lineWidth(0.75).strokeColor('#CBD5E1').stroke();
      y += 10;

      // ── JOB & DIAGNOSIS SUMMARY ────────────────────────────
      doc.save();
      const diagBoxY = y;
      doc.fillColor('#1E5AA8').font('Helvetica-Bold').fontSize(8.5).text('JOB & DIAGNOSIS SUMMARY', leftX, y);
      y = doc.y + 4;

      const writeJobLine = (label, val) => {
        doc.fillColor('#334155').font('Helvetica-Bold').fontSize(8).text(`${label}: `, leftX + 6, y, {
          continued: true,
        });
        doc.fillColor('#0F172A').font('Helvetica').fontSize(8).text(String(val || 'N/A'), {
          width: contentWidth - 12,
        });
        y = doc.y + 2;
      };

      writeJobLine('Diagnosis', invoice.diagnosisSummary);
      writeJobLine('Work Performed', invoice.workPerformed);
      writeJobLine('Parts Replaced / Serviced', invoice.partsReplaced);
      doc.roundedRect(leftX, diagBoxY - 3, contentWidth, y - diagBoxY + 5, 4)
        .lineWidth(0.6)
        .strokeColor('#E2E8F0')
        .stroke();
      doc.restore();
      y += 10;

      // ── SERVICE & PARTS TABLE ──────────────────────────────
      const col = {
        slStart: leftX,
        descStart: leftX + 34,
        unitStart: leftX + contentWidth - 200,
        qtyStart: leftX + contentWidth - 110,
        totalStart: leftX + contentWidth - 75,
        totalEnd: rightEdge,
      };

      y = drawTableHeader(doc, y, col);

      const items = Array.isArray(invoice.items) ? invoice.items : [];
      items.forEach((item, idx) => {
        doc.font('Helvetica').fontSize(8.5);
        const descWidth = col.unitStart - col.descStart - 12;
        const textH = doc.heightOfString(String(item.description || ''), { width: descWidth });
        const rowH = Math.max(22, textH + 10);

        if (y + rowH > doc.page.height - 95) {
          doc.addPage();
          drawLeftAccentStripe(doc);
          doc.fillColor('#1E5AA8').font('Helvetica-Bold').fontSize(10).text(
            `${invoice.workshopName} — Invoice ${invoice.invoiceNumber} (Continued)`,
            leftX,
            34
          );
          y = drawTableHeader(doc, 54, col);
        }

        doc.save();
        if (idx % 2 === 1) {
          doc.rect(col.slStart, y, contentWidth, rowH).fill('#F8FAFC');
        }
        doc.rect(col.slStart, y, contentWidth, rowH).lineWidth(0.5).strokeColor('#CBD5E1').stroke();

        // Vertical column dividers
        for (const vx of [col.descStart, col.unitStart, col.qtyStart, col.totalStart]) {
          doc.moveTo(vx, y).lineTo(vx, y + rowH).lineWidth(0.5).strokeColor('#CBD5E1').stroke();
        }

        const textTop = y + 6;
        doc.fillColor('#0F172A').font('Helvetica').fontSize(8.5);
        doc.text(String(idx + 1), col.slStart + 4, textTop, {
          width: col.descStart - col.slStart - 8,
          align: 'center',
        });
        doc.text(String(item.description || ''), col.descStart + 6, textTop, {
          width: descWidth,
          align: 'left',
        });
        doc.text(formatMoneyBDT(item.unitPrice), col.unitStart + 4, textTop, {
          width: col.qtyStart - col.unitStart - 8,
          align: 'right',
        });
        doc.text(String(item.quantity), col.qtyStart + 4, textTop, {
          width: col.totalStart - col.qtyStart - 8,
          align: 'center',
        });
        doc.font('Helvetica-Bold').text(formatMoneyBDT(item.rowTotal), col.totalStart + 4, textTop, {
          width: col.totalEnd - col.totalStart - 10,
          align: 'right',
        });
        doc.restore();

        y += rowH;
      });

      y += 14;

      // Ensure bottom summary + signature block fits cleanly on current page
      if (y + 195 > doc.page.height - 45) {
        doc.addPage();
        drawLeftAccentStripe(doc);
        y = 44;
      }

      // ── PAYMENT & TOTALS SECTION ───────────────────────────
      const leftBlockW = contentWidth * 0.56;
      const rightBlockX = leftX + leftBlockW + 18;
      const rightBlockW = rightEdge - rightBlockX;

      const summaryStartY = y;

      // Left: Payment Method + Terms
      doc.fillColor('#1E5AA8').font('Helvetica-Bold').fontSize(9).text('PAYMENT METHOD', leftX, y);
      const methods = ['Cash', 'Card', 'Bank Transfer', 'bKash', 'Nagad', 'Unpaid'];
      const methodLine = methods
        .map((m) => `${m === invoice.paymentMethod ? '[X]' : '[ ]'} ${m}`)
        .join('   ');
      doc.fillColor('#0F172A').font('Helvetica').fontSize(8).text(methodLine, leftX, doc.y + 4, {
        width: leftBlockW,
      });
      if (invoice.transactionRef) {
        doc.fillColor('#334155').font('Helvetica-Bold').fontSize(8).text(
          `Ref / Transaction ID: ${invoice.transactionRef}`,
          leftX,
          doc.y + 4,
          { width: leftBlockW }
        );
      }

      doc.fillColor('#1E5AA8').font('Helvetica-Bold').fontSize(9).text(
        'TERMS & WARRANTY NOTE',
        leftX,
        doc.y + 10,
        { width: leftBlockW }
      );
      doc.fillColor('#334155').font('Helvetica').fontSize(8).text(
        invoice.termsAndWarranty || 'All genuine parts carry applicable manufacturer warranty.',
        leftX,
        doc.y + 3,
        { width: leftBlockW }
      );
      const leftSummaryEndY = doc.y;

      // Right: Subtotal, VAT, Discount, Grand Total
      let ry = summaryStartY;
      const drawSummaryRow = (label, valText, bold = false) => {
        doc.fillColor('#334155')
          .font(bold ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(9)
          .text(label, rightBlockX, ry, { width: rightBlockW * 0.48, align: 'left' });
        doc.fillColor('#0F172A')
          .font(bold ? 'Helvetica-Bold' : 'Helvetica')
          .fontSize(9)
          .text(valText, rightBlockX + rightBlockW * 0.48, ry, {
            width: rightBlockW * 0.52,
            align: 'right',
          });
        ry += 16;
        doc.moveTo(rightBlockX, ry - 4).lineTo(rightEdge, ry - 4).lineWidth(0.5).strokeColor('#CBD5E1').stroke();
      };

      drawSummaryRow('Sub Total', formatMoneyBDT(invoice.subtotal));
      drawSummaryRow('VAT / Tax', formatMoneyBDT(invoice.vatAmount));
      drawSummaryRow('Discount', `- ${formatMoneyBDT(invoice.discount)}`);

      ry += 2;
      doc.rect(rightBlockX, ry, rightBlockW, 24).fill('#1E5AA8');
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(10).text('Grand Total', rightBlockX + 8, ry + 6, {
        width: rightBlockW * 0.45,
      });
      doc.text(formatMoneyBDT(invoice.grandTotal), rightBlockX + rightBlockW * 0.45, ry + 6, {
        width: rightBlockW * 0.55 - 8,
        align: 'right',
      });
      const rightSummaryEndY = ry + 28;

      // ── THANK YOU & AUTHORIZED SIGNATURE ───────────────────
      const footerTopY = Math.max(leftSummaryEndY, rightSummaryEndY) + 22;

      doc.fillColor('#1E5AA8').font('Helvetica-Bold').fontSize(9.5).text(
        `Thank You For Trusting ${invoice.workshopName}!`,
        leftX,
        footerTopY,
        { width: leftBlockW }
      );
      doc.fillColor('#334155').font('Helvetica').fontSize(8).text(
        [
          invoice.workshopAddress,
          invoice.workshopPhone ? `Hotline: ${invoice.workshopPhone}` : null,
          `Booking Ref: #${invoice.bookingRef}`,
          `Assigned Technician: ${invoice.assignedTechnicianName}`,
        ]
          .filter(Boolean)
          .join('\n'),
        leftX,
        doc.y + 4,
        { width: leftBlockW }
      );

      // Stamp + Signature on right
      const sigCenterX = rightBlockX + rightBlockW / 2;
      drawStamp(doc, sigCenterX, footerTopY + 18, invoice.workshopName);

      const sigLineY = footerTopY + 56;
      doc.moveTo(rightBlockX + 12, sigLineY).lineTo(rightEdge - 12, sigLineY).lineWidth(0.8).strokeColor('#475569').stroke();
      doc.fillColor('#B45309').font('Helvetica-Bold').fontSize(8.5).text(
        'Authorized Signature',
        rightBlockX,
        sigLineY + 4,
        { width: rightBlockW, align: 'center' }
      );
      doc.fillColor('#1E5AA8').font('Helvetica-Bold').fontSize(7.5).text(
        `${invoice.assignedTechnicianName} — ${invoice.workshopName}`,
        rightBlockX,
        sigLineY + 15,
        { width: rightBlockW, align: 'center' }
      );

      // ── PAGE FOOTER ON ALL PAGES ───────────────────────────
      const range = doc.bufferedPageRange();
      for (let i = 0; i < range.count; i++) {
        doc.switchToPage(i);
        const bottomY = doc.page.height - 28;
        doc.fillColor('#64748B').font('Helvetica').fontSize(7.5);
        doc.text(`${invoice.workshopName} — Service Invoice`, leftX, bottomY, {
          width: contentWidth * 0.7,
          align: 'left',
          lineBreak: false,
        });
        doc.text(`Page ${i + 1} of ${range.count}`, rightEdge - 100, bottomY, {
          width: 100,
          align: 'right',
          lineBreak: false,
        });
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = {
  generateInvoicePdfBuffer,
  formatMoneyBDT,
  formatInvoiceDate,
};
