export const StatusTracker = ({ appointment }) => {
  if (!appointment) return null;

  const STAGES = [
    'Requested',
    'Accepted',
    'Inspection',
    'In Progress',
    'Ready for Pickup',
    'Completed',
  ];

  const currentStatus = appointment.status || 'Requested';
  const activeIndex = STAGES.indexOf(currentStatus);
  const widthPercentage = activeIndex >= 0 ? (activeIndex / (STAGES.length - 1)) * 90 + 5 : 5;

  const getStageIcon = (stage) => {
    switch (stage) {
      case 'Accepted':       return 'fa-handshake';
      case 'Inspection':     return 'fa-magnifying-glass-chart';
      case 'In Progress':    return 'fa-screwdriver-wrench';
      case 'Ready for Pickup': return 'fa-car-side';
      case 'Completed':      return 'fa-circle-check';
      default:               return 'fa-calendar'; // Requested
    }
  };

  const badgeClass = currentStatus.toLowerCase().replace(/\s+/g, '-');

  const vehicleInfo = (appointment.vehicle && typeof appointment.vehicle === 'object')
    ? appointment.vehicle
    : {};
  const vehicleName = vehicleInfo.make
    ? `${vehicleInfo.year ? vehicleInfo.year + ' ' : ''}${vehicleInfo.make} ${vehicleInfo.model}`
    : (appointment.vehicleCategory || 'Service Vehicle');
  const licensePlate = vehicleInfo.licensePlate ? `(${vehicleInfo.licensePlate})` : '';

  return (
    <div className="status-tracker-container glass-card" style={{ marginBottom: '20px' }}>
      <div className="tracker-title">
        <span>
          <i className="fa-solid fa-satellite-dish" style={{ marginRight: '8px' }}></i>
          Live Tracking:{' '}
          <strong>{vehicleName}</strong> {licensePlate}
        </span>
        <span className={`badge badge-${badgeClass}`}>{appointment.status}</span>
      </div>

      {appointment.problemDescription && (
        <div className="tracker-problem-box">
          <i className="fa-solid fa-circle-info" style={{ color: 'var(--color-gold)', marginRight: '6px' }}></i>
          <span>{appointment.problemDescription}</span>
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
              <div className="step-title">{stage}</div>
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
