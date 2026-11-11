export const StatCard = ({ icon, number, label, accentColor }) => {
  const bg   = accentColor ? `${accentColor}18` : 'var(--color-gold-bg)';
  const color = accentColor || 'var(--color-gold)';

  return (
    <div className="glass-card stat-card">
      <div className="stat-icon" style={{ background: bg, color }}>
        <i className={`fa-solid ${icon}`}></i>
      </div>
      <div>
        <div className="stat-num">{number}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
};

export default StatCard;
