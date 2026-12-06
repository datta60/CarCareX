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
  bgImage,
  cardTheme,
  rightMedia,
  onClick,
  title,
}) => {
  const bg = accentColor ? `${accentColor}22` : 'var(--color-gold-bg)';
  const color = accentColor || 'var(--color-gold)';
  const gradId = `spark-${String(label || icon).replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`;
  const themeClass = cardTheme ? `stat-card-glossy stat-theme-${cardTheme}` : '';
  const isClickable = typeof onClick === 'function';

  return (
    <div
      className={`glass-card stat-card ${themeClass} ${className}`.trim()}
      style={{ '--stat-accent': color, ...(isClickable ? { cursor: 'pointer' } : {}), ...style }}
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      title={title}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
    >
      {bgImage && (
        <div className="stat-card-bg-wrap" aria-hidden="true">
          <img src={bgImage} alt="" className="stat-card-bg-img" loading="lazy" />
          <div className="stat-card-bg-scrim" />
          <div className="stat-card-gloss-sheen" />
        </div>
      )}
      {!bgImage && cardTheme && (
        <div className="stat-card-bg-wrap" aria-hidden="true">
          <div className="stat-card-bg-scrim" />
          <div className="stat-card-gloss-sheen" />
        </div>
      )}
      {rightMedia}
      <div className="stat-icon" style={{ background: bg, color, position: 'relative', zIndex: 2 }}>
        <i className={`fa-solid ${icon}`}></i>
      </div>
      <div className="stat-card-body" style={{ position: 'relative', zIndex: 2 }}>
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
