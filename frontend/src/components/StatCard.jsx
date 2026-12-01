export const StatCard = ({
  icon,
  number,
  label,
  accentColor,
  className = '',
  style,
  sparkPoints,
  trendText,
  trendUp = true,
  labelFirst = false,
}) => {
  const bg = accentColor ? `${accentColor}22` : 'var(--color-gold-bg)';
  const color = accentColor || 'var(--color-gold)';
  const gradId = `spark-${String(label || icon).replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`;

  return (
    <div
      className={`glass-card stat-card ${className}`.trim()}
      style={{ '--stat-accent': color, ...style }}
    >
      <div className="stat-icon" style={{ background: bg, color }}>
        <i className={`fa-solid ${icon}`}></i>
      </div>
      <div className="stat-card-body">
        {labelFirst ? (
          <>
            <div className="stat-label">{label}</div>
            <div className="stat-num">{number}</div>
          </>
        ) : (
          <>
            <div className="stat-num">{number}</div>
            <div className="stat-label">{label}</div>
          </>
        )}
        {trendText && (
          <div className={`stat-trend ${trendUp ? 'is-up' : 'is-down'}`}>
            <i className={`fa-solid ${trendUp ? 'fa-arrow-up' : 'fa-arrow-down'}`}></i> {trendText}
          </div>
        )}
      </div>
      {sparkPoints && (
        <svg className="stat-sparkline" viewBox="0 0 110 46" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.45" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={`${sparkPoints} L110,46 L0,46 Z`} fill={`url(#${gradId})`} />
          <path d={sparkPoints} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path
            d={sparkPoints}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.8"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="stat-spark-flow"
          />
        </svg>
      )}
    </div>
  );
};

export default StatCard;
