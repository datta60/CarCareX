export const StatusTracker = ({ appointment, vehicles = [], onClose }) => {
  if (!appointment) return null;

  const STAGES = [
    'Requested',
    'Accepted',
    'Inspection',
    'In Progress',
    'Ready for Pickup',
    'Completed',
  ];

  // Resolve vehicle data defensively (handles populated object, ID reference, or missing vehicle)
  let resolvedVehicle = null;
  if (appointment.vehicle && typeof appointment.vehicle === 'object') {
    resolvedVehicle = appointment.vehicle;
  } else if (appointment.vehicle && typeof appointment.vehicle === 'string' && Array.isArray(vehicles)) {
    resolvedVehicle = vehicles.find((v) => String(v._id) === String(appointment.vehicle)) || null;
  }

  const vehicleTitle = resolvedVehicle
    ? `${resolvedVehicle.year ? resolvedVehicle.year + ' ' : ''}${resolvedVehicle.make || ''} ${resolvedVehicle.model || ''}`.trim()
    : (appointment.vehicleCategory || appointment.serviceType || 'Service Vehicle');

  const licensePlate = resolvedVehicle?.licensePlate || null;

  // Status normalization handles casing, hyphens, and aliases
  const normalizeStatus = (s) => {
    if (!s) return 'Requested';
    const clean = String(s).trim().toLowerCase().replace(/[-_]/g, ' ');
    if (clean === 'requested' || clean === 'pending' || clean === 'booked') return 'Requested';
    if (clean === 'accepted' || clean === 'confirmed' || clean === 'approved') return 'Accepted';
    if (clean === 'inspection' || clean === 'diagnosing' || clean === 'diagnosis') return 'Inspection';
    if (clean === 'in progress' || clean === 'in repair' || clean === 'progress' || clean === 'servicing') return 'In Progress';
    if (clean === 'ready for pickup' || clean === 'ready' || clean === 'pickup') return 'Ready for Pickup';
    if (clean === 'completed' || clean === 'done' || clean === 'finished') return 'Completed';

    const match = STAGES.find((st) => st.toLowerCase() === clean);
    return match || s;
  };

  const currentStatus = normalizeStatus(appointment.status);
  const rawIndex = STAGES.indexOf(currentStatus);
  const activeIndex = rawIndex >= 0 ? rawIndex : 0;
  const widthPercentage = Math.min(100, Math.max(5, (activeIndex / (STAGES.length - 1)) * 90 + 5));

  const getStageIcon = (stage) => {
    switch (stage) {
      case 'Accepted':         return 'fa-handshake';
      case 'Inspection':       return 'fa-magnifying-glass-chart';
      case 'In Progress':      return 'fa-screwdriver-wrench';
      case 'Ready for Pickup': return 'fa-car-side';
      case 'Completed':        return 'fa-circle-check';
      default:                 return 'fa-calendar-check'; // Requested
    }
  };

  const badgeClass = currentStatus.toLowerCase().replace(/\s+/g, '-');

  // Fallback badge styling for reliable contrast in all themes
  const getBadgeStyle = (status) => {
    switch (status) {
      case 'Accepted':
        return { background: 'rgba(16, 185, 129, 0.18)', color: '#34D399', border: '1px solid rgba(52, 211, 153, 0.4)' };
      case 'Inspection':
        return { background: 'rgba(245, 158, 11, 0.18)', color: '#FBBF24', border: '1px solid rgba(251, 191, 36, 0.4)' };
      case 'In Progress':
        return { background: 'rgba(217, 164, 65, 0.22)', color: '#F2B84B', border: '1px solid rgba(242, 184, 75, 0.5)' };
      case 'Ready for Pickup':
        return { background: 'rgba(217, 164, 65, 0.28)', color: '#FCD34D', border: '1px solid rgba(252, 211, 77, 0.6)' };
      case 'Completed':
        return { background: 'rgba(34, 197, 94, 0.20)', color: '#4ADE80', border: '1px solid rgba(74, 222, 128, 0.4)' };
      default: // Requested
        return { background: 'rgba(59, 130, 246, 0.18)', color: '#60A5FA', border: '1px solid rgba(96, 165, 250, 0.4)' };
    }
  };

  const serviceHeading = appointment.serviceName || appointment.serviceType || null;
  const problemText = appointment.problemDescription || appointment.reportedProblem || null;
  const priceDisplay = appointment.estimatedPriceDisplay || (appointment.estimatedCost ? `৳${appointment.estimatedCost.toLocaleString()}` : null);

  return (
    <div className="status-tracker-container glass-card" style={{ marginBottom: '20px' }}>
      <div className="tracker-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <i className="fa-solid fa-satellite-dish" style={{ color: 'var(--color-gold)' }}></i>
            <span>Live Tracking:</span>
            <strong>{vehicleTitle}</strong>
            {licensePlate && (
              <span style={{ fontSize: '0.82rem', color: 'var(--color-muted)' }}>({licensePlate})</span>
            )}
          </span>
          {serviceHeading && (
            <span style={{ fontSize: '0.78rem', background: 'rgba(255, 255, 255, 0.08)', padding: '2px 8px', borderRadius: '4px', color: '#E2E8F0' }}>
              <i className="fa-solid fa-wrench" style={{ marginRight: '5px', color: 'var(--color-gold)' }}></i>
              {serviceHeading}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className={`badge badge-${badgeClass}`} style={getBadgeStyle(currentStatus)}>
            {appointment.status || currentStatus}
          </span>
          {onClose && (
            <button
              onClick={onClose}
              className="btn btn-sm"
              style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'var(--color-muted)', padding: '3px 8px', fontSize: '0.72rem', cursor: 'pointer' }}
              title="Close live tracker view"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          )}
        </div>
      </div>

      {problemText && (
        <div className="tracker-problem-box" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <i className="fa-solid fa-circle-info" style={{ color: 'var(--color-gold)', flexShrink: 0 }}></i>
            <span>{problemText}</span>
          </div>
          {priceDisplay && (
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-gold-light)' }}>
              Est: {priceDisplay}
            </div>
          )}
        </div>
      )}

      <div className="status-stepper">
        <div className="status-progress-bar" style={{ width: `${widthPercentage}%` }}></div>
        {STAGES.map((stage, idx) => {
          let stateClass = '';
          if (idx < activeIndex) stateClass = 'completed';
          else if (idx === activeIndex) stateClass = 'active';

          return (
            <div key={stage} className={`status-step ${stateClass}`}>
              <div className="step-bubble">
                <i className={`fa-solid ${getStageIcon(stage)}`}></i>
              </div>
              <div className="step-title step-label">{stage}</div>
            </div>
          );
        })}
      </div>

      {appointment.technicianNotes && (
        <div className="tracker-tech-note-box">
          <i className="fa-solid fa-clipboard-user" style={{ color: 'var(--color-gold)', marginRight: '6px' }}></i>
          <strong>Technician Note:</strong> {appointment.technicianNotes}
        </div>
      )}

      {appointment.updatedAt && (
        <div style={{ fontSize: '0.72rem', color: 'var(--color-subtle)', textAlign: 'right', marginTop: '8px' }}>
          Last updated: {new Date(appointment.updatedAt).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default StatusTracker;
