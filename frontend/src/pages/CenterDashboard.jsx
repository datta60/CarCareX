import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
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
  const [appointments, setAppointments] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeAppt, setActiveAppt] = useState(null);
  const [activeAlert, setActiveAlert] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [updating, setUpdating] = useState(false);
  const pollingRef = useRef(null);

  // Status advance notes
  const [techNote, setTechNote] = useState('');

  // Invoice modal fields
  const [diagnosisDetails, setDiagnosisDetails] = useState('');
  const [partsReplaced, setPartsReplaced] = useState('');
  const [laborCharge, setLaborCharge] = useState('3500');
  const [partsCost, setPartsCost] = useState('4500');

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

  const fetchLiveQueue = async () => {
    try {
      const [apptsRes, alertsRes] = await Promise.allSettled([
        API.get('/appointments'),
        API.get('/alerts'),
      ]);
      if (apptsRes.status === 'fulfilled' && Array.isArray(apptsRes.value)) {
        setAppointments(apptsRes.value);
      }
      if (alertsRes.status === 'fulfilled' && Array.isArray(alertsRes.value)) {
        setAlerts(alertsRes.value);
      }
    } catch (_) {}
  };

  const fetchQueueData = async () => {
    setLoading(true);
    try {
      const [apptsRes, alertsRes] = await Promise.allSettled([
        API.get('/appointments'),
        API.get('/alerts'),
      ]);
      if (apptsRes.status === 'fulfilled' && Array.isArray(apptsRes.value)) {
        setAppointments(apptsRes.value);
      }
      if (alertsRes.status === 'fulfilled' && Array.isArray(alertsRes.value)) {
        setAlerts(alertsRes.value);
      }
    } catch {
      showToast?.('Could not load workshop queue', 'error');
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
      showToast?.('Urgent alert sent to vehicle owner!', 'success');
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

  const handleFinalizeInvoice = async (e) => {
    e.preventDefault();
    if (!activeAppt) return;
    setUpdating(true);
    try {
      const totalCost = (parseInt(laborCharge) || 0) + (parseInt(partsCost) || 0);
      const invoiceNote = `Diagnosis: ${diagnosisDetails || 'Full multi-point inspection complete'}. Parts: ${partsReplaced || 'OEM components replaced'}. Total: ৳${totalCost.toLocaleString()}`;

      const updated = await API.put(`/appointments/${activeAppt._id}/status`, {
        status: 'Completed',
        technicianNotes: invoiceNote,
      });

      setAppointments((prev) =>
        prev.map((a) => (a._id === activeAppt._id ? updated : a))
      );
      showToast?.(`Order finalized and completed for ${activeAppt.vehicle?.make}!`, 'success');
      setModalType(null);
      setActiveAppt(null);
    } catch (err) {
      showToast?.(err.message || 'Failed to finalize order', 'error');
    } finally {
      setUpdating(false);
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
        roleTag="Service Technician"
        title={`Workshop Operations — ${user?.name || 'Service Partner'}`}
        subtitle="Manage live workshop bays, dispatch diagnostic alerts to vehicle owners, and update vehicle repair milestones in real-time."
        animationType="service-bay"
        actions={
          <button className="btn btn-secondary" onClick={() => onNavigate('/messages')}>
            <i className="fa-solid fa-comments"></i> Customer Messages
          </button>
        }
      />

      <div className="grid-stats">
        <StatCard icon="fa-clock"           number={pendingCount}    label="Pending Queue"      accentColor="var(--color-warning)" />
        <StatCard icon="fa-screwdriver-wrench" number={inProgressCount} label="In Workshop"        accentColor="var(--color-gold)" />
        <StatCard icon="fa-triangle-exclamation" number={openAlertsCount} label="Open Urgent Alerts" accentColor="var(--color-danger)" />
        <StatCard icon="fa-circle-check"    number={completedCount}  label="Completed Orders"   accentColor="var(--color-success)" />
      </div>

      {/* Active Service Jobs */}
      <div className="glass-card" style={{ marginTop: '24px' }}>
        <h2 className="section-title">
          <i className="fa-solid fa-clipboard-list"></i> Active Service Jobs
        </h2>

        <div style={{ width: '100%', overflowX: 'auto', marginTop: '16px' }}>
          <table className="data-table tech-jobs-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Problem / Service</th>
                <th>Current Status</th>
                <th>Actions</th>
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
                        <div style={{ maxWidth: '220px', fontSize: '0.83rem', fontWeight: 600 }}>{a.problemDescription}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-graphite)', marginTop: '2px' }}>{a.serviceName || a.serviceType}</div>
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
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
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
                              onClick={() => {
                                setActiveAppt(a);
                                setDiagnosisDetails('');
                                setPartsReplaced('');
                                setModalType('invoice');
                              }}
                            >
                              <i className="fa-solid fa-file-invoice-dollar"></i> Finalize
                            </button>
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
            <i className="fa-solid fa-triangle-exclamation" style={{ color: '#c0392b' }}></i> Issued Urgent Alerts
          </h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>
            {openAlertsCount} active unresolved alert(s)
          </span>
        </div>

        <div style={{ overflowX: 'auto', marginTop: '16px' }}>
          {safeAlerts.length === 0 ? (
            <p style={{ color: 'var(--color-muted)', fontSize: '0.86rem', textAlign: 'center', padding: '20px' }}>
              No urgent alerts issued yet. Use "Send Alert" on any active service job above if a critical condition is discovered.
            </p>
          ) : (
            <div style={{ width: '100%', overflowX: 'auto' }}>
              <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle / Customer</th>
                  <th>Alert Title & Issue</th>
                  <th>Recommended Action</th>
                  <th>Status</th>
                  <th>Customer Read</th>
                  <th>Action</th>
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
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                          {vInfo.licensePlate || 'N/A'} · {oInfo.name || 'Owner'}
                        </div>
                      </td>
                      <td>
                        <strong style={{ color: isOpenAlert ? '#c0392b' : 'var(--color-charcoal)' }}>{al.title}</strong>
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
        title={`Finalize Job & Invoice: ${activeAppt?.vehicle?.make} ${activeAppt?.vehicle?.model}`}
      >
        <form onSubmit={handleFinalizeInvoice}>
          <div className="form-group">
            <label>Diagnosis Summary</label>
            <textarea
              className="form-control"
              rows={2}
              placeholder="e.g. Multi-point inspection completed. Oil and filters replaced."
              value={diagnosisDetails}
              onChange={(e) => setDiagnosisDetails(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Parts Replaced / Serviced</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 5W-30 Synthetic Oil (4L), Oil Filter, Air Filter"
              value={partsReplaced}
              onChange={(e) => setPartsReplaced(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Labor Charge (৳)</label>
              <input
                type="number"
                className="form-control"
                value={laborCharge}
                onChange={(e) => setLaborCharge(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Parts Cost (৳)</label>
              <input
                type="number"
                className="form-control"
                value={partsCost}
                onChange={(e) => setPartsCost(e.target.value)}
              />
            </div>
          </div>
          <div style={{ padding: '12px', background: 'var(--color-gold-bg)', borderRadius: 'var(--radius-sm)', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ color: 'var(--color-charcoal)' }}>Total Invoice:</strong>
            <strong style={{ fontSize: '1.2rem', color: 'var(--color-gold)' }}>
              ৳{((parseInt(laborCharge) || 0) + (parseInt(partsCost) || 0)).toLocaleString()}
            </strong>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => { setModalType(null); setActiveAppt(null); }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={updating}>
              <i className="fa-solid fa-clipboard-check"></i> {updating ? 'Finalizing...' : 'Finalize & Complete Job'}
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
