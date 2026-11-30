import { useLanguage } from '../context/LanguageContext';

export const StatusTracker = ({ appointment, onApproveQuote }) => {
  const { t } = useLanguage();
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
          <strong>{t('Technician Note:', 'টেকনিশিয়ানের নোট:')}</strong> {appointment.technicianNotes}
        </div>
      )}

      {appointment.quoteAmount > 0 && (
        <div
          style={{
            marginTop: '12px',
            padding: '12px 14px',
            borderRadius: '10px',
            background: appointment.quoteApproved ? 'rgba(34, 197, 94, 0.1)' : 'rgba(217, 164, 65, 0.12)',
            border: `1px solid ${appointment.quoteApproved ? 'rgba(34, 197, 94, 0.4)' : 'rgba(217, 164, 65, 0.45)'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: appointment.quoteApproved ? '#4ade80' : '#F2B84B' }}>
              <i className="fa-solid fa-file-invoice-dollar" style={{ marginRight: '6px' }}></i>
              {t('Written Workshop Quote:', 'লিখিত ওয়ার্কশপ কোটেশন:')} ৳{Number(appointment.quoteAmount).toLocaleString()}
            </div>
            {appointment.quoteNotes && (
              <div style={{ fontSize: '0.8rem', color: '#E2E8F0', marginTop: '3px' }}>
                {appointment.quoteNotes}
              </div>
            )}
          </div>
          {appointment.quoteApproved ? (
            <span className="badge badge-completed">
              <i className="fa-solid fa-circle-check" style={{ marginRight: '4px' }}></i>
              {t('Quote Approved', 'কোটেশন অনুমোদিত')}
            </span>
          ) : (
            onApproveQuote && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onApproveQuote(appointment._id)}
              >
                <i className="fa-solid fa-thumbs-up"></i> {t('Approve Quote', 'কোটেশন অনুমোদন করুন')}
              </button>
            )
          )}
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
