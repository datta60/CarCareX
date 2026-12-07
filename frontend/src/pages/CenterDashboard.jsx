import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import API from '../api/client';
import StatCard from '../components/StatCard';
import Modal from '../components/Modal';
import AutomotiveHero from '../components/AutomotiveHero';

// Stages enum matching backend
const STAGES = ['Requested', 'Accepted', 'Inspection', 'In Progress', 'Ready for Pickup', 'Completed'];

const getNextStage = (current) => {
  const idx = STAGES.indexOf(current);
  if (idx === -1 || idx === STAGES.length - 1) return null;
  return STAGES[idx + 1];
};

export const CenterDashboard = ({ onNavigate, showToast }) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState(() => API.getCached('center_appointments') || []);
  const [alerts, setAlerts] = useState(() => API.getCached('center_alerts') || []);
  const [loading, setLoading] = useState(() => !(API.getCached('center_appointments') || API.getCached('center_alerts')));
  const [activeAppt, setActiveAppt] = useState(null);
  const [activeAlert, setActiveAlert] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [updating, setUpdating] = useState(false);
  const pollingRef = useRef(null);

  // Status advance notes
  const [techNote, setTechNote] = useState('');

  // Invoice modal fields
  const [invoicesByAppt, setInvoicesByAppt] = useState({});
  const [diagnosisDetails, setDiagnosisDetails] = useState('');
  const [workPerformed, setWorkPerformed] = useState('');
  const [partsReplaced, setPartsReplaced] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [vehicleMakeModel, setVehicleMakeModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [currentMileage, setCurrentMileage] = useState('');
  const [invoiceItems, setInvoiceItems] = useState([{ description: '', unitPrice: '', quantity: '1' }]);
  const [vatAmount, setVatAmount] = useState('0');
  const [discountAmount, setDiscountAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [transactionRef, setTransactionRef] = useState('');
  const [termsAndWarranty, setTermsAndWarranty] = useState(
    'All genuine parts carry applicable manufacturer warranty. Please verify vehicle items and test drive report before delivery.'
  );
  const [assignedTechnicianName, setAssignedTechnicianName] = useState('');
  const [workshopName, setWorkshopName] = useState('');
  const [workshopAddress, setWorkshopAddress] = useState('');
  const [workshopPhone, setWorkshopPhone] = useState('');

  // Written quote modal fields
  const [quoteAmountInput, setQuoteAmountInput] = useState('');
  const [quoteNotesInput, setQuoteNotesInput] = useState('');

  // Urgent Alert form fields
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertAction, setAlertAction] = useState('');
  const [resolutionNote, setResolutionNote] = useState('');

  useEffect(() => {
    fetchQueueData();
    // Poll every 5 seconds for new requests and alert status
    pollingRef.current = setInterval(() => {
      fetchLiveQueue();
    }, 5000);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  const mapInvoicesByAppt = (list) => {
    const map = {};
    if (Array.isArray(list)) {
      list.forEach((inv) => {
        if (inv?.appointment) map[String(inv.appointment)] = inv;
      });
    }
    return map;
  };

  const fetchLiveQueue = async () => {
    try {
      const [apptsRes, alertsRes, invRes] = await Promise.allSettled([
        API.get('/appointments'),
        API.get('/alerts'),
        API.get('/invoices'),
      ]);
      if (apptsRes.status === 'fulfilled' && Array.isArray(apptsRes.value)) {
        setAppointments(apptsRes.value);
        API.setCached('center_appointments', apptsRes.value);
      }
      if (alertsRes.status === 'fulfilled' && Array.isArray(alertsRes.value)) {
        setAlerts(alertsRes.value);
        API.setCached('center_alerts', alertsRes.value);
      }
      if (invRes.status === 'fulfilled' && Array.isArray(invRes.value)) {
        const mapped = mapInvoicesByAppt(invRes.value);
        setInvoicesByAppt(mapped);
        API.setCached('center_invoices_map', mapped);
      }
    } catch (_) {}
  };

  const fetchQueueData = async () => {
    const hasCache = Boolean(API.getCached('center_appointments') || API.getCached('center_alerts'));
    if (!hasCache) setLoading(true);
    try {
      const [apptsRes, alertsRes, invRes] = await Promise.allSettled([
        API.get('/appointments'),
        API.get('/alerts'),
        API.get('/invoices'),
      ]);
      if (apptsRes.status === 'fulfilled' && Array.isArray(apptsRes.value)) {
        setAppointments(apptsRes.value);
        API.setCached('center_appointments', apptsRes.value);
      }
      if (alertsRes.status === 'fulfilled' && Array.isArray(alertsRes.value)) {
        setAlerts(alertsRes.value);
        API.setCached('center_alerts', alertsRes.value);
      }
      if (invRes.status === 'fulfilled' && Array.isArray(invRes.value)) {
        const mapped = mapInvoicesByAppt(invRes.value);
        setInvoicesByAppt(mapped);
        API.setCached('center_invoices_map', mapped);
      }
    } catch {
      if (!hasCache) showToast?.('Could not load workshop queue', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdvanceStatus = async (appt, newStatus) => {
    setUpdating(true);
    try {
      const updated = await API.put(`/appointments/${appt._id}/status`, {
        status: newStatus,
        technicianNotes: techNote.trim() || undefined,
      });
      setAppointments((prev) =>
        prev.map((a) => (a._id === appt._id ? updated : a))
      );
      if (newStatus === 'Accepted') {
        if (updated.emailSent === true || updated.acceptanceEmailStatus === 'sent') {
          showToast?.('Booking accepted successfully. Confirmation email sent to the customer.', 'success');
        } else if (updated.emailSent === false || updated.acceptanceEmailStatus === 'failed') {
          showToast?.('Booking accepted successfully, but the confirmation email could not be sent. Please contact the administrator.', 'warning');
        } else {
          showToast?.('Booking accepted!', 'success');
        }
      } else {
        showToast?.(`Job status updated to "${newStatus}"`, 'success');
      }
      setModalType(null);
      setActiveAppt(null);
      setTechNote('');
    } catch (err) {
      if (err?.status === 409) {
        showToast?.('This booking has already been accepted by another technician.', 'warning');
        setModalType(null);
        setActiveAppt(null);
        fetchDashboardData(false);
      } else {
        showToast?.(err.message || 'Failed to update status', 'error');
      }
    } finally {
      setUpdating(false);
    }
  };

  const handleRetryAcceptanceEmail = async (appt) => {
    setUpdating(true);
    try {
      const res = await API.post(`/appointments/${appt._id}/retry-acceptance-email`);
      if (res?.appointment) {
        setAppointments((prev) =>
          prev.map((a) => (a._id === appt._id ? res.appointment : a))
        );
      }
      showToast?.(res?.message || 'Confirmation email sent!', 'success');
    } catch (err) {
      if (err?.data?.appointment) {
        setAppointments((prev) =>
          prev.map((a) => (a._id === appt._id ? err.data.appointment : a))
        );
      }
      showToast?.(err.message || 'Failed to retry confirmation email', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    if (!activeAppt) return;
    if (!alertTitle.trim() || !alertMessage.trim() || !alertAction.trim()) {
      showToast?.('Title, issue description, and recommended action are required', 'warning');
      return;
    }
    setUpdating(true);
    try {
      const newAlert = await API.post('/alerts', {
        appointmentId: activeAppt._id,
        title: alertTitle.trim(),
        message: alertMessage.trim(),
        recommendedAction: alertAction.trim(),
      });
      setAlerts(prev => [newAlert, ...prev]);
      if (newAlert?.emailSent === false) {
        showToast?.('Urgent alert saved on website, but email delivery failed.', 'warning');
      } else {
        showToast?.('Urgent alert sent & emailed to vehicle owner!', 'success');
      }
      setModalType(null);
      setActiveAppt(null);
      setAlertTitle('');
      setAlertMessage('');
      setAlertAction('');
    } catch (err) {
      showToast?.(err.message || 'Failed to send urgent alert', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleResolveAlert = async (e) => {
    e.preventDefault();
    if (!activeAlert) return;
    setUpdating(true);
    try {
      const updated = await API.put(`/alerts/${activeAlert._id}/resolve`, {
        resolutionNote: resolutionNote.trim(),
      });
      setAlerts(prev => prev.map(a => a._id === activeAlert._id ? updated : a));
      showToast?.('Urgent alert resolved successfully', 'success');
      setModalType(null);
      setActiveAlert(null);
      setResolutionNote('');
    } catch (err) {
      showToast?.(err.message || 'Failed to resolve alert', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleSendQuote = async (e) => {
    e.preventDefault();
    if (!activeAppt) return;
    setUpdating(true);
    try {
      const updated = await API.put(`/appointments/${activeAppt._id}/quote`, {
        quoteAmount: Number(quoteAmountInput),
        quoteNotes: quoteNotesInput,
      });
      setAppointments((prev) => prev.map((a) => (a._id === activeAppt._id ? updated : a)));
      showToast?.('Written quote sent to vehicle owner for approval!', 'success');
      setModalType(null);
      setActiveAppt(null);
    } catch (err) {
      showToast?.(err.message || 'Failed to send written quote', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const openFinalizeModal = (appt) => {
    setActiveAppt(appt);
    setDiagnosisDetails('');
    setWorkPerformed(appt.serviceName || appt.serviceType || '');
    setPartsReplaced('');
    setInvoiceDate(new Date().toISOString().slice(0, 10));
    setCustomerPhone(appt.owner?.phone || '');
    setCustomerAddress('');
    setVehicleMakeModel([appt.vehicle?.make, appt.vehicle?.model].filter(Boolean).join(' '));
    setVehicleYear(appt.vehicle?.year ? String(appt.vehicle.year) : String(new Date().getFullYear()));
    setRegistrationNumber(appt.vehicle?.licensePlate || '');
    setCurrentMileage(appt.vehicle?.mileage != null ? String(appt.vehicle.mileage) : '');
    const defaultPrice = appt.quoteAmount || appt.estimatedCost || appt.estimatedPriceMin || '';
    setInvoiceItems([
      {
        description: appt.serviceName || appt.serviceType || 'Vehicle Service & Inspection',
        unitPrice: defaultPrice ? String(defaultPrice) : '',
        quantity: '1',
      },
    ]);
    setVatAmount('0');
    setDiscountAmount('0');
    setPaymentMethod('Cash');
    setTransactionRef('');
    setTermsAndWarranty(
      'All genuine parts carry applicable manufacturer warranty. Please verify vehicle items and test drive report before delivery.'
    );
    setAssignedTechnicianName(user?.name || appt.acceptedByTechnicianName || '');
    setWorkshopName(appt.workshop || 'Speed Auto Care Workshop');
    setWorkshopAddress('House No # 2542, 100 Feet Road, Notunbazar, Dhaka-1212');
    setWorkshopPhone('+880 1316-992803');
    setModalType('invoice');
  };

  const handleInvoiceItemChange = (index, field, value) => {
    setInvoiceItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleAddInvoiceItem = () => {
    setInvoiceItems((prev) => [...prev, { description: '', unitPrice: '', quantity: '1' }]);
  };

  const handleRemoveInvoiceItem = (index) => {
    setInvoiceItems((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev));
  };

  const invoiceSubtotal = invoiceItems.reduce((sum, item) => {
    const unit = Number(item.unitPrice) || 0;
    const qty = Number(item.quantity) || 0;
    return sum + Math.max(0, unit) * Math.max(0, qty);
  }, 0);
  const invoiceVat = Math.max(0, Number(vatAmount) || 0);
  const invoiceDiscount = Math.max(0, Number(discountAmount) || 0);
  const invoiceGrandTotal = Math.max(0, invoiceSubtotal + invoiceVat - invoiceDiscount);

  const buildFinalizePayload = (skipEmail = false) => ({
    diagnosisSummary: diagnosisDetails || '',
    workPerformed,
    partsReplaced,
    invoiceDate,
    customerPhone,
    customerAddress,
    vehicleMakeModel,
    vehicleYear: Number(vehicleYear),
    registrationNumber,
    currentMileage: Number(currentMileage),
    items: invoiceItems.map((it) => ({
      description: it.description,
      unitPrice: Number(it.unitPrice),
      quantity: Number(it.quantity),
    })),
    vatAmount: Number(vatAmount) || 0,
    discount: Number(discountAmount) || 0,
    paymentMethod,
    transactionRef: transactionRef.trim() || null,
    termsAndWarranty,
    assignedTechnicianName,
    workshopName,
    workshopAddress,
    workshopPhone: workshopPhone.trim() || '',
    skipEmail,
  });

  const handleFinalizeInvoice = async (e) => {
    e.preventDefault();
    if (!activeAppt) return;
    setUpdating(true);
    try {
      const existingInv = invoicesByAppt[String(activeAppt._id)];
      if (existingInv?._id) {
        const retryRes = await API.post(`/invoices/${existingInv._id}/retry-email`, {});
        if (retryRes.invoice) {
          setInvoicesByAppt((prev) => ({
            ...prev,
            [String(activeAppt._id)]: retryRes.invoice,
          }));
        }
        showToast?.(retryRes.message || 'Job details emailed to customer!', 'success');
        setModalType(null);
        setActiveAppt(null);
        return;
      }

      let res;
      try {
        res = await API.post(`/invoices/finalize/${activeAppt._id}`, buildFinalizePayload(false));
      } catch (postErr) {
        if (postErr?.status === 409) {
          const existing = await API.get(`/invoices/by-appointment/${activeAppt._id}`);
          if (existing?._id) {
            setInvoicesByAppt((prev) => ({ ...prev, [String(activeAppt._id)]: existing }));
            if (existing.emailStatus === 'failed') {
              const retryRes = await API.post(`/invoices/${existing._id}/retry-email`, {});
              if (retryRes.invoice) {
                setInvoicesByAppt((prev) => ({ ...prev, [String(activeAppt._id)]: retryRes.invoice }));
              }
              showToast?.(retryRes.message || 'Job details emailed to customer!', 'success');
            } else {
              showToast?.('Invoice already finalized & emailed to customer.', 'info');
            }
            setModalType(null);
            setActiveAppt(null);
            return;
          }
        }
        throw postErr;
      }
      const updatedAppt = res.appointment;
      const createdInvoice = res.invoice;

      if (updatedAppt) {
        setAppointments((prev) =>
          prev.map((a) => (a._id === activeAppt._id ? updatedAppt : a))
        );
      }
      if (createdInvoice) {
        setInvoicesByAppt((prev) => ({
          ...prev,
          [String(activeAppt._id)]: createdInvoice,
        }));
      }

      if (res.emailSent) {
        showToast?.(
          `Job completed, invoice ${createdInvoice?.invoiceNumber || ''} created & emailed to ${createdInvoice?.emailRecipient}!`,
          'success'
        );
      } else {
        showToast?.(
          res.warning || 'Job completed & invoice saved, but email delivery failed. You can retry sending.',
          'warning'
        );
      }
      setModalType(null);
      setActiveAppt(null);
    } catch (err) {
      showToast?.(err.message || 'Failed to finalize job & invoice', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleFinalizeAndDownloadPdf = async (e) => {
    const formEl = e?.currentTarget?.form;
    if (formEl && !formEl.reportValidity()) return;
    if (!activeAppt || updating) return;
    setUpdating(true);
    try {
      let targetInv = invoicesByAppt[String(activeAppt._id)];
      if (!targetInv?._id) {
        try {
          const res = await API.post(`/invoices/finalize/${activeAppt._id}`, buildFinalizePayload(true));
          if (res.appointment) {
            setAppointments((prev) =>
              prev.map((a) => (a._id === activeAppt._id ? res.appointment : a))
            );
          }
          if (res.invoice) {
            targetInv = res.invoice;
            setInvoicesByAppt((prev) => ({
              ...prev,
              [String(activeAppt._id)]: res.invoice,
            }));
          }
        } catch (postErr) {
          if (postErr?.status === 409) {
            const existing = await API.get(`/invoices/by-appointment/${activeAppt._id}`);
            if (existing?._id) {
              targetInv = existing;
              setInvoicesByAppt((prev) => ({ ...prev, [String(activeAppt._id)]: existing }));
            } else {
              throw postErr;
            }
          } else {
            throw postErr;
          }
        }
      }
      if (targetInv?._id) {
        await handleDownloadInvoicePdf(targetInv);
        showToast?.(`PDF ${targetInv.invoiceNumber || ''} downloaded!`, 'success');
      }
    } catch (err) {
      showToast?.(err.message || 'Failed to generate & download PDF', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleRetryInvoiceEmail = async (inv) => {
    if (!inv?._id) return;
    setUpdating(true);
    try {
      const res = await API.post(`/invoices/${inv._id}/retry-email`, {});
      if (res.invoice) {
        setInvoicesByAppt((prev) => ({
          ...prev,
          [String(res.invoice.appointment)]: res.invoice,
        }));
      }
      showToast?.(res.message || 'Invoice email sent successfully!', 'success');
    } catch (err) {
      if (err.data?.invoice) {
        setInvoicesByAppt((prev) => ({
          ...prev,
          [String(err.data.invoice.appointment)]: err.data.invoice,
        }));
      }
      showToast?.(err.message || 'Failed to retry invoice email', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleDownloadInvoicePdf = async (inv) => {
    if (!inv?._id) return;
    try {
      const blob = await API.fetchBlob(`/invoices/${inv._id}/pdf`);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${inv.invoiceNumber || 'invoice'}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      showToast?.(err.message || 'Failed to download invoice PDF', 'error');
    }
  };

  const safeAppointments = Array.isArray(appointments) ? appointments : [];
  const safeAlerts = Array.isArray(alerts) ? alerts : [];

  const pendingCount = safeAppointments.filter((a) => a.status === 'Requested').length;
  const inProgressCount = safeAppointments.filter((a) => ['Accepted', 'Inspection', 'In Progress'].includes(a.status)).length;
  const readyCount = safeAppointments.filter((a) => a.status === 'Ready for Pickup').length;
  const completedCount = safeAppointments.filter((a) => a.status === 'Completed').length;
  const openAlertsCount = safeAlerts.filter(a => a.status === 'open').length;

  if (loading) {
    return (
      <div className="spinner-container" style={{ paddingTop: '80px' }}>
        <div className="spinner"></div>
        <span>Loading workshop queue...</span>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      {/* Automotive Cinematic Video Hero */}
      <AutomotiveHero
        videoSrc="/videos/technician-garage.mp4"
        posterSrc="/posters/technician-poster.jpg"
        badgeText="Speed Auto Care Workshop Hub"
        badgeIcon="fa-screwdriver-wrench"
        roleTag={t('Service Technician', 'সার্ভিস টেকনিশিয়ান')}
        title={t(`Workshop Operations — ${user?.name || 'Service Partner'}`, `ওয়ার্কশপ কার্যক্রম — ${user?.name || 'সার্ভিস পার্টনার'}`)}
        subtitle={t(
          'Manage live workshop bays, dispatch diagnostic alerts to vehicle owners, and update vehicle repair milestones in real-time.',
          'লাইভ ওয়ার্কশপ বে পরিচালনা করুন, গাড়ির মালিকদের জরুরি সতর্কতা পাঠান এবং রিয়েল-টাইমে মেরামতের অগ্রগতি আপডেট করুন।'
        )}
        animationType="service-bay"
        actions={
          <button className="btn btn-secondary" onClick={() => onNavigate('/messages')}>
            <i className="fa-solid fa-comments"></i> {t('Customer Messages', 'গ্রাহকের বার্তা')}
          </button>
        }
      />

      <div className="grid-stats">
        <StatCard icon="fa-clock" number={pendingCount} label={t('Pending Queue', 'অপেক্ষমাণ কিউ')} accentColor="var(--color-warning)" />
        <StatCard icon="fa-screwdriver-wrench" number={inProgressCount} label={t('In Workshop', 'ওয়ার্কশপে চলমান')} accentColor="var(--color-gold)" />
        <StatCard icon="fa-triangle-exclamation" number={openAlertsCount} label={t('Open Urgent Alerts', 'খোলা জরুরি সতর্কতা')} accentColor="var(--color-danger)" />
        <StatCard icon="fa-circle-check" number={completedCount} label={t('Completed Orders', 'সম্পন্ন অর্ডার')} accentColor="var(--color-success)" />
      </div>

      {/* Active Service Jobs */}
      <div className="glass-card" style={{ marginTop: '24px' }}>
        <h2 className="section-title">
          <i className="fa-solid fa-clipboard-list"></i> {t('Active Service Jobs', 'চলমান সার্ভিস কাজসমূহ')}
        </h2>

        <div style={{ width: '100%', overflowX: 'auto', marginTop: '16px' }}>
          <table className="data-table tech-jobs-table">
            <thead>
              <tr>
                <th>{t('Customer', 'গ্রাহক')}</th>
                <th>{t('Vehicle', 'গাড়ি')}</th>
                <th>{t('Problem / Service', 'সমস্যা / সার্ভিস')}</th>
                <th>{t('Current Status', 'বর্তমান অবস্থা')}</th>
                <th>{t('Actions', 'অ্যাকশন')}</th>
              </tr>
            </thead>
            <tbody>
              {safeAppointments.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '28px', color: 'var(--color-muted)' }}>
                    No service requests in the queue.
                  </td>
                </tr>
              ) : (
                safeAppointments.map((a) => {
                  const next = getNextStage(a.status);
                  const ownerInfo = typeof a.owner === 'object' && a.owner !== null ? a.owner : {};
                  const vehicleInfo = typeof a.vehicle === 'object' && a.vehicle !== null ? a.vehicle : {};
                  return (
                    <tr key={a._id}>
                      <td>
                        <strong>{ownerInfo.name || 'Customer'}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                          {ownerInfo.email || ownerInfo.phone || 'N/A'}
                        </div>
                        {ownerInfo.phone && ownerInfo.email && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)' }}>
                            {ownerInfo.phone}
                          </div>
                        )}
                        <div style={{ fontSize: '0.68rem', color: 'var(--color-gold)', marginTop: '2px' }}>
                          ID: {String(a._id).slice(-8).toUpperCase()}
                        </div>
                      </td>
                      <td>
                        <strong>{vehicleInfo.year ? `${vehicleInfo.year} ` : ''}{vehicleInfo.make || 'Vehicle'} {vehicleInfo.model || ''}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                          {vehicleInfo.licensePlate || 'N/A'}
                        </div>
                      </td>
                      <td>
                        <div style={{ maxWidth: '220px', fontSize: '0.83rem', fontWeight: 600, color: '#FFFFFF' }}>{a.problemDescription}</div>
                        <div style={{ fontSize: '0.76rem', color: '#9CA3AF', marginTop: '3px' }}>{a.serviceName || a.serviceType}</div>
                        {a.estimatedPriceDisplay && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-gold)', fontWeight: 600, marginTop: '2px' }}>
                            <i className="fa-solid fa-tag" style={{ marginRight: '4px' }}></i> Est: {a.estimatedPriceDisplay}
                          </div>
                        )}
                        {a.scheduledDate && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)', marginTop: '2px' }}>
                            {new Date(a.scheduledDate).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={`badge badge-${(a.status || 'Requested').toLowerCase().replace(/\s+/g, '-')}`}>
                          {a.status}
                        </span>
                        {a.technicianNotes && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--color-muted)', marginTop: '4px', maxWidth: '140px' }}>
                            {a.technicianNotes.slice(0, 60)}{a.technicianNotes.length > 60 ? '…' : ''}
                          </div>
                        )}
                        {a.acceptedByTechnicianName && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--color-muted)', marginTop: '3px' }}>
                            Tech: {a.acceptedByTechnicianName}
                          </div>
                        )}
                        {a.status !== 'Requested' && a.acceptanceEmailStatus === 'sent' && (
                          <div style={{ fontSize: '0.68rem', color: 'var(--color-success)', marginTop: '3px' }}>
                            <i className="fa-solid fa-envelope-circle-check"></i> Owner Notified
                          </div>
                        )}
                        {a.status !== 'Requested' && a.acceptanceEmailStatus === 'failed' && (
                          <div style={{ marginTop: '4px' }}>
                            <button
                              type="button"
                              className="btn btn-sm btn-secondary"
                              style={{ padding: '2px 7px', fontSize: '0.68rem', borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }}
                              onClick={() => handleRetryAcceptanceEmail(a)}
                              disabled={updating}
                              title={a.acceptanceEmailError || 'Retry sending acceptance email'}
                            >
                              <i className="fa-solid fa-rotate-right"></i> Retry Email
                            </button>
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', minWidth: '220px' }}>
                          {next && next !== 'Completed' && (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setActiveAppt(a);
                                setTechNote('');
                                setModalType('advance-status');
                              }}
                            >
                              <i className="fa-solid fa-arrow-right"></i> Advance to "{next}"
                            </button>
                          )}
                          {a.status !== 'Completed' && (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setActiveAppt(a);
                                setQuoteAmountInput(a.quoteAmount ? String(a.quoteAmount) : '');
                                setQuoteNotesInput(a.quoteNotes || '');
                                setModalType('send-quote');
                              }}
                              title="Send written repair quote to owner"
                            >
                              <i className="fa-solid fa-file-signature"></i> {a.quoteAmount ? `Quote ৳${Number(a.quoteAmount).toLocaleString()}` : 'Send Quote'}
                            </button>
                          )}
                          {a.status !== 'Completed' && (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => openFinalizeModal(a)}
                            >
                              <i className="fa-solid fa-file-invoice-dollar"></i> Finalize
                            </button>
                          )}
                          {a.status === 'Completed' && invoicesByAppt[String(a._id)] && (
                            <>
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleDownloadInvoicePdf(invoicesByAppt[String(a._id)])}
                                title={`Download ${invoicesByAppt[String(a._id)].invoiceNumber}`}
                              >
                                <i className="fa-solid fa-file-pdf"></i> {invoicesByAppt[String(a._id)].invoiceNumber}
                              </button>
                              {invoicesByAppt[String(a._id)].emailStatus === 'failed' && (
                                <button
                                  className="btn btn-sm btn-danger"
                                  disabled={updating}
                                  onClick={() => handleRetryInvoiceEmail(invoicesByAppt[String(a._id)])}
                                  title={invoicesByAppt[String(a._id)].emailError || 'Retry invoice email'}
                                >
                                  <i className="fa-solid fa-rotate-right"></i> Retry Invoice Email
                                </button>
                              )}
                            </>
                          )}
                          {a.status !== 'Completed' && (
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => {
                                setActiveAppt(a);
                                setAlertTitle('');
                                setAlertMessage('');
                                setAlertAction('');
                                setModalType('create-alert');
                              }}
                              title="Send Urgent Alert concerning this vehicle"
                            >
                              <i className="fa-solid fa-triangle-exclamation"></i> Send Alert
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Urgent Alerts Management */}
      <div className="glass-card" style={{ marginTop: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="section-title" style={{ margin: 0 }}>
            <i className="fa-solid fa-triangle-exclamation" style={{ color: '#F87171' }}></i> {t('Issued Urgent Alerts', 'প্রেরিত জরুরি সতর্কতা')}
          </h2>
          <span style={{ fontSize: '0.82rem', color: '#9CA3AF' }}>
            {openAlertsCount} {t('active unresolved alert(s)', 'টি সক্রিয় সতর্কতা')}
          </span>
        </div>

        <div style={{ overflowX: 'auto', marginTop: '16px' }}>
          {safeAlerts.length === 0 ? (
            <p style={{ color: '#9CA3AF', fontSize: '0.86rem', textAlign: 'center', padding: '20px' }}>
              {t('No urgent alerts issued yet. Use "Send Alert" on any active service job above if a critical condition is discovered.', 'এখনও কোনো জরুরি সতর্কতা পাঠানো হয়নি।')}
            </p>
          ) : (
            <div style={{ width: '100%', overflowX: 'auto' }}>
              <table className="data-table">
              <thead>
                <tr>
                  <th>{t('Vehicle / Customer', 'গাড়ি / গ্রাহক')}</th>
                  <th>{t('Alert Title & Issue', 'সতর্কতার শিরোনাম ও সমস্যা')}</th>
                  <th>{t('Recommended Action', 'প্রস্তাবিত পদক্ষেপ')}</th>
                  <th>{t('Status', 'অবস্থা')}</th>
                  <th>{t('Customer Read', 'গ্রাহক দেখেছেন')}</th>
                  <th>{t('Action', 'অ্যাকশন')}</th>
                </tr>
              </thead>
              <tbody>
                {safeAlerts.map((al) => {
                  const isOpenAlert = al.status === 'open';
                  const vInfo = typeof al.vehicle === 'object' && al.vehicle !== null ? al.vehicle : {};
                  const oInfo = typeof al.owner === 'object' && al.owner !== null ? al.owner : {};
                  return (
                    <tr key={al._id}>
                      <td>
                        <strong>{vInfo.make || 'Vehicle'} {vInfo.model || ''}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>
                          {vInfo.licensePlate || 'N/A'} · {oInfo.name || 'Owner'}
                        </div>
                      </td>
                      <td>
                        <strong style={{ color: isOpenAlert ? '#F87171' : '#FFFFFF' }}>{al.title}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: '2px', maxWidth: '240px' }}>
                          {al.message}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.82rem', maxWidth: '200px' }}>
                        {al.recommendedAction}
                      </td>
                      <td>
                        <span className={`badge ${isOpenAlert ? 'badge-danger' : 'badge-completed'}`}>
                          {isOpenAlert ? 'Open' : 'Resolved'}
                        </span>
                        {al.resolutionNote && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--color-muted)', marginTop: '3px' }}>
                            {al.resolutionNote}
                          </div>
                        )}
                      </td>
                      <td>
                        <span style={{ fontSize: '0.78rem', color: al.readByOwner ? 'var(--color-success)' : 'var(--color-muted)', fontWeight: 600 }}>
                          {al.readByOwner ? <><i className="fa-solid fa-check"></i> Read</> : 'Unread'}
                        </span>
                      </td>
                      <td>
                        {isOpenAlert ? (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setActiveAlert(al);
                              setResolutionNote('');
                              setModalType('resolve-alert');
                            }}
                          >
                            <i className="fa-solid fa-circle-check"></i> Resolve Alert
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>
                            <i className="fa-solid fa-check-double"></i> Resolved
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Advance Status Modal */}
      <Modal
        isOpen={modalType === 'advance-status' && !!activeAppt}
        onClose={() => { setModalType(null); setActiveAppt(null); }}
        title={`Advance: ${activeAppt?.vehicle?.make} ${activeAppt?.vehicle?.model}`}
      >
        <div>
          <p style={{ marginBottom: '14px', fontSize: '0.88rem', color: 'var(--color-muted)' }}>
            Moving from <strong>{activeAppt?.status}</strong> → <strong>{getNextStage(activeAppt?.status)}</strong>
          </p>
          <div className="form-group">
            <label>Technician Note (optional)</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="e.g. Completed oil change, brake pads checked — all within spec."
              value={techNote}
              onChange={(e) => setTechNote(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button className="btn btn-secondary" onClick={() => { setModalType(null); setActiveAppt(null); }}>Cancel</button>
            <button
              className="btn btn-primary"
              onClick={() => handleAdvanceStatus(activeAppt, getNextStage(activeAppt.status))}
              disabled={updating}
            >
              {updating ? 'Updating...' : `Confirm → ${getNextStage(activeAppt?.status)}`}
            </button>
          </div>
        </div>
      </Modal>

      {/* Send Urgent Alert Modal */}
      <Modal
        isOpen={modalType === 'create-alert' && !!activeAppt}
        onClose={() => { setModalType(null); setActiveAppt(null); }}
        title={`Issue Urgent Alert: ${activeAppt?.vehicle?.make} ${activeAppt?.vehicle?.model}`}
      >
        <form onSubmit={handleCreateAlert}>
          <div style={{ padding: '10px 14px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #EF4444', borderRadius: 'var(--radius-sm)', marginBottom: '14px', fontSize: '0.82rem', color: '#F5F7FA' }}>
            Customer: <strong>{activeAppt?.owner?.name}</strong> · Vehicle: <strong>{activeAppt?.vehicle?.make} {activeAppt?.vehicle?.model} ({activeAppt?.vehicle?.licensePlate})</strong>
          </div>

          <div className="form-group">
            <label>Alert Title <span style={{ color: '#c0392b' }}>*</span></label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Severe Brake Rotor Scoring Detected"
              value={alertTitle}
              onChange={(e) => setAlertTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Issue / Technical Concern <span style={{ color: '#c0392b' }}>*</span></label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="e.g. During inspection, front right brake pad was found worn to bare metal, causing deep rotor scoring."
              value={alertMessage}
              onChange={(e) => setAlertMessage(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Recommended Next Action <span style={{ color: '#c0392b' }}>*</span></label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Immediate rotor skim or replacement required before operating vehicle on highways."
              value={alertAction}
              onChange={(e) => setAlertAction(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => { setModalType(null); setActiveAppt(null); }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger" disabled={updating}>
              <i className="fa-solid fa-triangle-exclamation"></i> {updating ? 'Sending...' : 'Send Urgent Alert'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Resolve Urgent Alert Modal */}
      <Modal
        isOpen={modalType === 'resolve-alert' && !!activeAlert}
        onClose={() => { setModalType(null); setActiveAlert(null); }}
        title={`Resolve Alert: ${activeAlert?.title}`}
      >
        <form onSubmit={handleResolveAlert}>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginBottom: '14px' }}>
            Resolving this alert marks the critical issue as addressed and clears it from the customer's active urgent count.
          </p>

          <div className="form-group">
            <label>Resolution Note (optional)</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="e.g. Replaced front brake pads and rotors with new OEM parts. System road-tested and safe to drive."
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => { setModalType(null); setActiveAlert(null); }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={updating}>
              <i className="fa-solid fa-circle-check"></i> {updating ? 'Resolving...' : 'Confirm Resolution'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Finalize Invoice Modal */}
      <Modal
        isOpen={modalType === 'invoice' && !!activeAppt}
        onClose={() => { setModalType(null); setActiveAppt(null); }}
        title={`Finalize Job & Invoice: ${activeAppt?.vehicle?.make || ''} ${activeAppt?.vehicle?.model || ''}`}
      >
        <form onSubmit={handleFinalizeInvoice} style={{ maxHeight: '74vh', overflowY: 'auto', paddingRight: '4px' }}>
          {/* Job & Diagnosis */}
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-gold)', marginBottom: '8px' }}>
            Job &amp; Diagnosis
          </div>
          <div className="form-group">
            <label>Diagnosis Summary *</label>
            <textarea
              className="form-control"
              rows={2}
              required
              placeholder="e.g. Multi-point inspection completed. Oil and filters degraded."
              value={diagnosisDetails}
              onChange={(e) => setDiagnosisDetails(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Work Performed *</label>
            <textarea
              className="form-control"
              rows={2}
              required
              placeholder="e.g. Full synthetic oil change, filter replacement, and diagnostic scan."
              value={workPerformed}
              onChange={(e) => setWorkPerformed(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Parts Replaced / Serviced *</label>
            <input
              type="text"
              className="form-control"
              required
              placeholder="e.g. 5W-30 Synthetic Oil (4L), Oil Filter, Air Filter"
              value={partsReplaced}
              onChange={(e) => setPartsReplaced(e.target.value)}
            />
          </div>

          {/* Vehicle & Customer */}
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-gold)', margin: '14px 0 8px' }}>
            Vehicle &amp; Customer
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px' }}>
            <div className="form-group">
              <label>Invoice Number</label>
              <input
                type="text"
                className="form-control"
                value="Auto-generated on finalize"
                readOnly
                disabled
              />
            </div>
            <div className="form-group">
              <label>Invoice Date *</label>
              <input
                type="date"
                className="form-control"
                required
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                style={{ colorScheme: 'dark' }}
              />
            </div>
            <div className="form-group">
              <label>Customer Name</label>
              <input
                type="text"
                className="form-control"
                value={activeAppt?.owner?.name || 'Registered Owner'}
                readOnly
                disabled
              />
            </div>
            <div className="form-group">
              <label>Customer Phone *</label>
              <input
                type="text"
                className="form-control"
                required
                placeholder="+880 1XXX-XXXXXX"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Customer Address *</label>
            <input
              type="text"
              className="form-control"
              required
              placeholder="e.g. House 12, Road 5, Gulshan, Dhaka"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', alignItems: 'end' }}>
            <div className="form-group">
              <label>Vehicle Make &amp; Model *</label>
              <input
                type="text"
                className="form-control"
                required
                value={vehicleMakeModel}
                onChange={(e) => setVehicleMakeModel(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Vehicle Year *</label>
              <input
                type="number"
                min="1950"
                max="2100"
                className="form-control"
                required
                value={vehicleYear}
                onChange={(e) => setVehicleYear(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Registration No. *</label>
              <input
                type="text"
                className="form-control"
                required
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Current Mileage (km) *</label>
              <input
                type="number"
                min="0"
                className="form-control"
                required
                placeholder="e.g. 48250"
                value={currentMileage}
                onChange={(e) => setCurrentMileage(e.target.value)}
              />
            </div>
          </div>

          {/* Service & Parts Invoice Table */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '14px 0 8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-gold)' }}>
              Service &amp; Parts Invoice Table
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddInvoiceItem}>
              <i className="fa-solid fa-plus"></i> Add Row
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
            {invoiceItems.map((item, idx) => {
              const rowTotal = (Math.max(0, Number(item.unitPrice) || 0)) * (Math.max(0, Number(item.quantity) || 0));
              return (
                <div
                  key={idx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(140px, 2fr) minmax(105px, 1fr) 64px minmax(90px, 0.9fr) 34px',
                    gap: '6px',
                    alignItems: 'center',
                  }}
                >
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Service or part description"
                    value={item.description}
                    onChange={(e) => handleInvoiceItemChange(idx, 'description', e.target.value)}
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-control"
                    required
                    placeholder="Unit BDT"
                    value={item.unitPrice}
                    onChange={(e) => handleInvoiceItemChange(idx, 'unitPrice', e.target.value)}
                  />
                  <input
                    type="number"
                    min="1"
                    step="1"
                    className="form-control"
                    required
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => handleInvoiceItemChange(idx, 'quantity', e.target.value)}
                  />
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, textAlign: 'right', color: '#FFFFFF', whiteSpace: 'nowrap' }}>
                    ৳{rowTotal.toLocaleString()}
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    disabled={invoiceItems.length <= 1}
                    onClick={() => handleRemoveInvoiceItem(idx)}
                    title="Remove row"
                    style={{ padding: '4px 6px' }}
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Financial Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="form-group">
              <label>VAT / Tax (BDT)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                value={vatAmount}
                onChange={(e) => setVatAmount(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Discount (BDT)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
              />
            </div>
          </div>

          <div style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#D1D5DB' }}>
              <span>Subtotal:</span>
              <span style={{ color: '#FFFFFF', fontWeight: 600 }}>BDT {invoiceSubtotal.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#D1D5DB' }}>
              <span>VAT / Tax:</span>
              <span style={{ color: '#FFFFFF', fontWeight: 600 }}>BDT {invoiceVat.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#D1D5DB' }}>
              <span>Discount:</span>
              <span style={{ color: '#FFFFFF', fontWeight: 600 }}>- BDT {invoiceDiscount.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '8px', marginTop: '2px' }}>
              <strong style={{ color: '#FFFFFF' }}>Grand Total:</strong>
              <strong style={{ fontSize: '1.15rem', color: '#E0AE4B' }}>
                BDT {invoiceGrandTotal.toLocaleString()}
              </strong>
            </div>
          </div>

          {/* Payment Information */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="form-group">
              <label>Payment Method *</label>
              <select
                className="form-control"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="bKash">bKash</option>
                <option value="Nagad">Nagad</option>
                <option value="Unpaid">Unpaid</option>
              </select>
            </div>
            <div className="form-group">
              <label>Reference / Transaction ID</label>
              <input
                type="text"
                className="form-control"
                placeholder="Optional"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
              />
            </div>
          </div>

          {/* Additional Information */}
          <div className="form-group">
            <label>Terms &amp; Warranty Note *</label>
            <textarea
              className="form-control"
              rows={2}
              required
              value={termsAndWarranty}
              onChange={(e) => setTermsAndWarranty(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
            <div className="form-group">
              <label>Assigned Technician *</label>
              <input
                type="text"
                className="form-control"
                required
                value={assignedTechnicianName}
                onChange={(e) => setAssignedTechnicianName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Workshop Name *</label>
              <input
                type="text"
                className="form-control"
                required
                placeholder="Workshop Name"
                value={workshopName}
                onChange={(e) => setWorkshopName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Workshop Phone</label>
              <input
                type="text"
                className="form-control"
                placeholder="Optional"
                value={workshopPhone}
                onChange={(e) => setWorkshopPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Workshop Address *</label>
            <input
              type="text"
              className="form-control"
              required
              placeholder="Workshop street address & city"
              value={workshopAddress}
              onChange={(e) => setWorkshopAddress(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={() => { setModalType(null); setActiveAppt(null); }}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={updating}
              onClick={handleFinalizeAndDownloadPdf}
            >
              <i className="fa-solid fa-file-pdf"></i> {updating ? 'Preparing PDF...' : 'PDF'}
            </button>
            <button type="submit" className="btn btn-primary" disabled={updating}>
              <i className="fa-solid fa-paper-plane"></i> {updating ? 'Sending Mail...' : 'To Mail'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Written Quote Modal */}
      <Modal
        isOpen={modalType === 'send-quote'}
        onClose={() => { setModalType(null); setActiveAppt(null); }}
        title={`Send Written Quote: ${activeAppt?.vehicle?.make || ''} ${activeAppt?.vehicle?.model || ''}`}
      >
        <form onSubmit={handleSendQuote}>
          <div className="form-group">
            <label>Written Estimate Amount (BDT ৳)</label>
            <input
              type="number"
              min="1"
              required
              className="form-control"
              placeholder="e.g. 18500"
              value={quoteAmountInput}
              onChange={(e) => setQuoteAmountInput(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Scope of Work & Parts Breakdown</label>
            <textarea
              className="form-control"
              rows="3"
              placeholder="e.g. Hybrid battery cell balancing + cooling fan cleaning (6-month warranty included)"
              value={quoteNotesInput}
              onChange={(e) => setQuoteNotesInput(e.target.value)}
            ></textarea>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => { setModalType(null); setActiveAppt(null); }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={updating}>
              <i className="fa-solid fa-paper-plane"></i> {updating ? 'Sending...' : 'Send Quote to Owner'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CenterDashboard;
