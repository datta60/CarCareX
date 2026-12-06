const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Invoice = require('../models/Invoice');
const Appointment = require('../models/Appointment');
const { protect } = require('../middleware/authMiddleware');
const { generateInvoicePdfBuffer } = require('../services/invoicePdfService');
const { sendInvoiceEmailViaGmail, sanitizeEmailError } = require('../services/emailService');

const VALID_PAYMENT_METHODS = ['Cash', 'Card', 'Bank Transfer', 'bKash', 'Nagad', 'Unpaid'];

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function generateUniqueInvoiceNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `INV-${y}${m}${d}-${rand}`;
}

function isTimeoutError(err) {
  const msg = String(err?.message || '').toLowerCase();
  const code = String(err?.code || '').toUpperCase();
  return (
    code === 'ETIMEDOUT' ||
    code === 'ESOCKET' ||
    code === 'ECONNRESET' ||
    msg.includes('timed out') ||
    msg.includes('timeout')
  );
}

function canAccessInvoice(user, invoice) {
  if (!user || !invoice) return false;
  if (user.role === 'admin' || user.role === 'center') return true;
  if (user.role === 'owner') {
    return String(invoice.owner?._id || invoice.owner) === String(user._id);
  }
  return false;
}

// @desc    Get invoices for the authenticated user
// @route   GET /api/invoices
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'owner' ? { owner: req.user._id } : {};
    const invoices = await Invoice.find(query)
      .sort({ invoiceDate: -1, createdAt: -1 })
      .lean();
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load invoices.' });
  }
});

// @desc    Get invoice by appointment ID
// @route   GET /api/invoices/by-appointment/:appointmentId
// @access  Private
router.get('/by-appointment/:appointmentId', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.appointmentId)) {
      return res.status(400).json({ message: 'Invalid appointment ID.' });
    }
    const invoice = await Invoice.findOne({ appointment: req.params.appointmentId }).lean();
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found for this booking.' });
    }
    if (!canAccessInvoice(req.user, invoice)) {
      return res.status(403).json({ message: 'Not authorized to access this invoice.' });
    }
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load invoice.' });
  }
});

// @desc    Get single invoice by ID
// @route   GET /api/invoices/:id
// @access  Private (Owner of invoice, Center, or Admin)
router.get('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid invoice ID.' });
    }
    const invoice = await Invoice.findById(req.params.id).lean();
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }
    if (!canAccessInvoice(req.user, invoice)) {
      return res.status(403).json({ message: 'Not authorized to access this invoice.' });
    }
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load invoice.' });
  }
});

// @desc    Stream authenticated PDF invoice download/view
// @route   GET /api/invoices/:id/pdf
// @access  Private (Owner of invoice, Center, or Admin)
router.get('/:id/pdf', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid invoice ID.' });
    }
    const invoice = await Invoice.findById(req.params.id).lean();
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found.' });
    }
    if (!canAccessInvoice(req.user, invoice)) {
      return res.status(403).json({ message: 'Not authorized to download this invoice.' });
    }

    const pdfBuffer = await generateInvoicePdfBuffer(invoice);
    const disposition = req.query.view === '1' ? 'inline' : 'attachment';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${disposition}; filename="${invoice.invoiceNumber}.pdf"`);
    res.setHeader('Cache-Control', 'no-store');
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ message: 'Failed to generate invoice PDF.' });
  }
});

// @desc    Finalize job, create invoice in MongoDB, generate PDF, and email Owner via Gmail
// @route   POST /api/invoices/finalize/:appointmentId
// @access  Private (Assigned Service Technician only)
router.post('/finalize/:appointmentId', protect, async (req, res) => {
  try {
    if (req.user.role !== 'center') {
      return res.status(403).json({ message: 'Only service technicians may finalize jobs and issue invoices.' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.appointmentId)) {
      return res.status(400).json({ message: 'Invalid appointment ID.' });
    }

    const appointment = await Appointment.findById(req.params.appointmentId)
      .populate('owner', 'name email phone')
      .populate('vehicle');

    if (!appointment) {
      return res.status(404).json({ message: 'Service booking not found.' });
    }

    if (appointment.status === 'Requested') {
      return res.status(400).json({ message: 'Booking must be accepted before finalizing and issuing an invoice.' });
    }

    if (
      appointment.acceptedByTechnicianId &&
      String(appointment.acceptedByTechnicianId) !== String(req.user._id)
    ) {
      return res.status(403).json({
        message: 'Only the assigned service technician may finalize this booking.',
      });
    }

    const existingInvoice = await Invoice.findOne({ appointment: appointment._id });
    if (appointment.status === 'Completed' || appointment.invoice || existingInvoice) {
      return res.status(409).json({
        message: 'An invoice has already been generated for this booking.',
      });
    }

    const ownerDoc = appointment.owner;
    const vehicleDoc = appointment.vehicle;
    if (!ownerDoc || !ownerDoc.email) {
      return res.status(400).json({ message: 'Registered owner email is missing for this booking.' });
    }

    // Extract & validate required inputs
    const {
      diagnosisSummary,
      workPerformed,
      partsReplaced,
      invoiceDate,
      customerPhone,
      customerAddress,
      vehicleMakeModel,
      vehicleYear,
      registrationNumber,
      currentMileage,
      items,
      vatAmount = 0,
      discount = 0,
      paymentMethod,
      transactionRef,
      termsAndWarranty,
      assignedTechnicianName,
      workshopName,
      workshopAddress,
      workshopPhone,
    } = req.body || {};

    const requiredTextFields = [
      ['diagnosisSummary', diagnosisSummary, 'Diagnosis Summary'],
      ['workPerformed', workPerformed, 'Work Performed'],
      ['partsReplaced', partsReplaced, 'Parts Replaced / Serviced'],
      ['customerPhone', customerPhone || ownerDoc.phone, 'Customer Phone'],
      ['customerAddress', customerAddress, 'Customer Address'],
      ['termsAndWarranty', termsAndWarranty, 'Terms and Warranty Note'],
      ['workshopName', workshopName || appointment.workshop || process.env.WORKSHOP_NAME, 'Workshop Name'],
      ['workshopAddress', workshopAddress || process.env.WORKSHOP_ADDRESS, 'Workshop Address'],
    ];

    for (const [, val, label] of requiredTextFields) {
      if (!String(val || '').trim()) {
        return res.status(400).json({ message: `${label} is required.` });
      }
    }

    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        message: `Invalid payment method. Must be one of: ${VALID_PAYMENT_METHODS.join(', ')}`,
      });
    }

    const parsedYear = Number(vehicleYear ?? vehicleDoc?.year);
    if (!Number.isInteger(parsedYear) || parsedYear < 1950 || parsedYear > 2100) {
      return res.status(400).json({ message: 'Valid Vehicle Year is required.' });
    }

    const parsedMileage = Number(currentMileage);
    if (!Number.isFinite(parsedMileage) || parsedMileage < 0) {
      return res.status(400).json({ message: 'Current Mileage must be a valid non-negative number.' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'At least one service or part line item is required.' });
    }

    const normalizedItems = [];
    for (let i = 0; i < items.length; i += 1) {
      const row = items[i] || {};
      const desc = String(row.description || '').trim();
      const unitPrice = Number(row.unitPrice);
      const quantity = Number(row.quantity);

      if (!desc) {
        return res.status(400).json({ message: `Line item #${i + 1} requires a description.` });
      }
      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        return res.status(400).json({ message: `Line item #${i + 1} unit price must be 0 or greater.` });
      }
      if (!Number.isFinite(quantity) || quantity < 1) {
        return res.status(400).json({ message: `Line item #${i + 1} quantity must be at least 1.` });
      }

      const rowTotal = round2(unitPrice * quantity);
      normalizedItems.push({
        description: desc,
        unitPrice: round2(unitPrice),
        quantity: Math.round(quantity * 100) / 100,
        rowTotal,
      });
    }

    const subtotal = round2(normalizedItems.reduce((acc, r) => acc + r.rowTotal, 0));
    const parsedVat = round2(Number(vatAmount || 0));
    const parsedDiscount = round2(Number(discount || 0));

    if (!Number.isFinite(parsedVat) || parsedVat < 0) {
      return res.status(400).json({ message: 'VAT / Tax must be a non-negative amount.' });
    }
    if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0) {
      return res.status(400).json({ message: 'Discount must be a non-negative amount.' });
    }
    if (parsedDiscount > round2(subtotal + parsedVat)) {
      return res.status(400).json({ message: 'Discount cannot exceed Subtotal plus VAT / Tax.' });
    }

    const grandTotal = round2(subtotal + parsedVat - parsedDiscount);
    const resolvedDate = invoiceDate ? new Date(invoiceDate) : new Date();
    if (Number.isNaN(resolvedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid Invoice Date.' });
    }

    const resolvedMakeModel =
      String(vehicleMakeModel || '').trim() ||
      [vehicleDoc?.make, vehicleDoc?.model].filter(Boolean).join(' ') ||
      'Registered Vehicle';
    const resolvedReg = String(registrationNumber || vehicleDoc?.licensePlate || '').trim() || 'N/A';
    const resolvedTechName =
      String(assignedTechnicianName || req.user.name || appointment.acceptedByTechnicianName || '').trim() ||
      'Assigned Technician';
    const resolvedWorkshopName = String(
      workshopName || appointment.workshop || process.env.WORKSHOP_NAME || 'Service Workshop'
    ).trim();
    const resolvedWorkshopAddress = String(
      workshopAddress || process.env.WORKSHOP_ADDRESS
    ).trim();
    const resolvedWorkshopPhone = String(
      workshopPhone ?? process.env.WORKSHOP_PHONE ?? ''
    ).trim();

    const bookingRef = String(appointment._id).slice(-8).toUpperCase();
    const invoiceNumber = generateUniqueInvoiceNumber();

    let createdInvoice;
    try {
      createdInvoice = await Invoice.create({
        appointment: appointment._id,
        owner: ownerDoc._id,
        vehicle: vehicleDoc?._id || appointment.vehicle,
        technician: req.user._id,
        bookingRef,
        invoiceNumber,
        invoiceDate: resolvedDate,
        diagnosisSummary: String(diagnosisSummary).trim(),
        workPerformed: String(workPerformed).trim(),
        partsReplaced: String(partsReplaced).trim(),
        customerName: ownerDoc.name,
        customerPhone: String(customerPhone || ownerDoc.phone || '').trim(),
        customerAddress: String(customerAddress).trim(),
        vehicleMakeModel: resolvedMakeModel,
        vehicleYear: parsedYear,
        registrationNumber: resolvedReg,
        currentMileage: parsedMileage,
        items: normalizedItems,
        currency: 'BDT',
        subtotal,
        vatAmount: parsedVat,
        discount: parsedDiscount,
        grandTotal,
        paymentMethod,
        transactionRef: transactionRef ? String(transactionRef).trim() : null,
        termsAndWarranty: String(termsAndWarranty).trim(),
        assignedTechnicianName: resolvedTechName,
        workshopName: resolvedWorkshopName,
        workshopAddress: resolvedWorkshopAddress,
        workshopPhone: resolvedWorkshopPhone,
        emailRecipient: ownerDoc.email,
        emailStatus: 'sending',
        emailAttempts: 1,
        lastEmailAttemptAt: new Date(),
      });
    } catch (createErr) {
      if (createErr?.code === 11000) {
        return res.status(409).json({
          message: 'An invoice has already been generated for this booking.',
        });
      }
      throw createErr;
    }

    // Complete the appointment (never rolled back if email fails)
    if (!appointment.acceptedByTechnicianId) {
      appointment.acceptedByTechnicianId = req.user._id;
      appointment.acceptedByTechnicianName = resolvedTechName;
    }
    appointment.status = 'Completed';
    appointment.completedAt = appointment.completedAt || new Date();
    appointment.invoice = createdInvoice._id;
    appointment.invoiceNumber = createdInvoice.invoiceNumber;
    appointment.invoiceTotal = createdInvoice.grandTotal;
    appointment.technicianNotes = `Invoice ${createdInvoice.invoiceNumber} — Diagnosis: ${createdInvoice.diagnosisSummary}. Work: ${createdInvoice.workPerformed}. Total: BDT ${createdInvoice.grandTotal.toLocaleString()}`;
    await appointment.save();

    // Generate PDF & send email (unless skipEmail is explicitly requested for PDF-only download)
    const skipEmail = Boolean(req.body?.skipEmail);
    let emailSent = false;
    let emailStatus = skipEmail ? 'failed' : 'sent';
    let emailError = null;
    let emailUncertain = false;

    if (skipEmail) {
      await Invoice.findByIdAndUpdate(createdInvoice._id, {
        $set: {
          emailStatus: 'failed',
          emailError: 'PDF downloaded without sending email yet.',
          emailUncertain: false,
        },
      });
    } else {
      try {
        const invoiceObj = createdInvoice.toObject();
        let pdfBuffer = null;
        try {
          pdfBuffer = await generateInvoicePdfBuffer(invoiceObj);
        } catch (pdfErr) {
          console.error('Invoice PDF generation warning:', pdfErr.message);
        }
        await sendInvoiceEmailViaGmail({
          to: ownerDoc.email,
          ownerName: ownerDoc.name,
          bookingRef,
          invoiceNumber: createdInvoice.invoiceNumber,
          vehicleDetails: `${resolvedMakeModel} (${parsedYear}) — ${resolvedReg}`,
          serviceSummary: `${createdInvoice.workPerformed} | Parts: ${createdInvoice.partsReplaced}`,
          grandTotal: createdInvoice.grandTotal,
          workshopName: resolvedWorkshopName,
          pdfBuffer,
          invoice: invoiceObj,
        });

        emailSent = true;
        emailStatus = 'sent';
        await Invoice.findByIdAndUpdate(createdInvoice._id, {
          $set: {
            emailStatus: 'sent',
            emailSentAt: new Date(),
            emailError: null,
            emailUncertain: false,
          },
        });
      } catch (mailErr) {
        emailSent = false;
        emailStatus = 'failed';
        emailUncertain = isTimeoutError(mailErr);
        emailError = sanitizeEmailError(mailErr.message || 'Failed to send invoice email');
        await Invoice.findByIdAndUpdate(createdInvoice._id, {
          $set: {
            emailStatus: 'failed',
            emailError,
            emailUncertain,
          },
        });
      }
    }

    const finalInvoice = await Invoice.findById(createdInvoice._id).lean();
    const updatedAppointment = await Appointment.findById(appointment._id)
      .populate('owner', 'name phone email')
      .populate('vehicle')
      .lean();

    res.status(201).json({
      invoice: finalInvoice,
      appointment: updatedAppointment,
      emailSent,
      emailStatus,
      emailError,
      warning: emailSent
        ? null
        : 'Job completed and PDF invoice saved, but email delivery failed. The owner can still download the invoice from their dashboard, or you can retry email.',
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to finalize job and generate invoice.' });
  }
});

// @desc    Retry sending a failed invoice email (atomic claim prevents duplicates)
// @route   POST /api/invoices/:id/retry-email
// @access  Private (Assigned Technician or Admin)
router.post('/:id/retry-email', protect, async (req, res) => {
  try {
    if (req.user.role !== 'center' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to retry invoice email delivery.' });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid invoice ID.' });
    }

    const filter = {
      _id: req.params.id,
      emailStatus: 'failed',
      ...(req.user.role === 'center' ? { technician: req.user._id } : {}),
    };

    const claimed = await Invoice.findOneAndUpdate(
      filter,
      {
        $set: { emailStatus: 'sending', lastEmailAttemptAt: new Date() },
        $inc: { emailAttempts: 1 },
      },
      { returnDocument: 'after' }
    ).lean();

    if (!claimed) {
      const existing = await Invoice.findById(req.params.id).lean();
      if (!existing) {
        return res.status(404).json({ message: 'Invoice not found.' });
      }
      if (req.user.role === 'center' && String(existing.technician) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Only the technician who issued this invoice may retry email delivery.' });
      }
      return res.status(409).json({
        message: 'Invoice email is already sent, currently sending, or not eligible for retry.',
      });
    }

    try {
      let pdfBuffer = null;
      try {
        pdfBuffer = await generateInvoicePdfBuffer(claimed);
      } catch (pdfErr) {
        console.error('Invoice PDF generation warning:', pdfErr.message);
      }
      await sendInvoiceEmailViaGmail({
        to: claimed.emailRecipient,
        ownerName: claimed.customerName,
        bookingRef: claimed.bookingRef,
        invoiceNumber: claimed.invoiceNumber,
        vehicleDetails: `${claimed.vehicleMakeModel} (${claimed.vehicleYear}) — ${claimed.registrationNumber}`,
        serviceSummary: `${claimed.workPerformed} | Parts: ${claimed.partsReplaced}`,
        grandTotal: claimed.grandTotal,
        workshopName: claimed.workshopName,
        pdfBuffer,
        invoice: claimed,
      });

      const updated = await Invoice.findByIdAndUpdate(
        claimed._id,
        {
          $set: {
            emailStatus: 'sent',
            emailSentAt: new Date(),
            emailError: null,
            emailUncertain: false,
          },
        },
        { returnDocument: 'after' }
      ).lean();

      return res.json({
        message: 'Invoice email sent successfully.',
        invoice: updated,
      });
    } catch (mailErr) {
      const safeErr = sanitizeEmailError(mailErr.message || 'Retry failed');
      const updated = await Invoice.findByIdAndUpdate(
        claimed._id,
        {
          $set: {
            emailStatus: 'failed',
            emailError: safeErr,
            emailUncertain: isTimeoutError(mailErr),
          },
        },
        { returnDocument: 'after' }
      ).lean();

      return res.status(502).json({
        message: `Invoice email retry failed: ${safeErr}`,
        invoice: updated,
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to retry invoice email.' });
  }
});

module.exports = router;
