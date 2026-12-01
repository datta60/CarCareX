import { useState, useEffect } from 'react';
import FullPageAutomotiveBackground from './FullPageAutomotiveBackground';

/**
 * Premium Automotive Video Hero Component
 * Features:
 * - Full-page continuous fixed cinematic automotive video background
 * - Frosted-glass luxury hero command bar
 * - Accessible user play/pause toggle and prefers-reduced-motion compliance
 * - Subtle, lightweight SVG car animations tailored to Owner, Technician, and Admin roles
 */
export const AutomotiveHero = ({
  videoSrc,
  posterSrc,
  badgeText = 'Speed Auto Care Platform',
  badgeIcon = 'fa-car',
  roleTag = 'Vehicle Owner',
  title,
  subtitle,
  actions,
  animationType = 'road-drive', // 'road-drive' | 'service-bay' | 'workshop-radar'
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    // Respect user's accessibility preference for reduced motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setIsReducedMotion(true);
      setIsPlaying(false);
    }

    const handleChange = (e) => {
      setIsReducedMotion(e.matches);
      if (e.matches) {
        setIsPlaying(false);
      }
    };

    motionQuery.addEventListener('change', handleChange);
    return () => motionQuery.removeEventListener('change', handleChange);
  }, []);

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  return (
    <>
      {/* Full-Page Fixed Continuous Automotive Video Background */}
      <FullPageAutomotiveBackground
        videoSrc={videoSrc}
        posterSrc={posterSrc}
        isPlaying={isPlaying}
      />

      {/* Frosted Glass Luxury Hero Header */}
      <div className={`automotive-hero-container ${animationType === 'workshop-radar' ? 'admin-command-banner' : ''}`}>
        {animationType === 'workshop-radar' && (
          <div className="admin-cmd-light-sweep" aria-hidden="true" />
        )}
        {/* Subtle Dark Radial Accent Glow */}
        <div className="automotive-hero-overlay" />

        {/* Foreground Hero Content */}
        <div className="automotive-hero-content">
          {/* Top Meta Bar */}
          <div className="automotive-hero-meta-bar">
            <div className="automotive-hero-badges">
              <span className="hero-pill-badge">
                <i className={`fa-solid ${badgeIcon}`}></i> {badgeText}
              </span>
              <span className="hero-role-pill">
                {roleTag}
              </span>
              <span className="hero-live-indicator">
                <span className="pulse-dot"></span> Central Workshop Active
              </span>
            </div>
          </div>

          {/* Main Content Row */}
          <div className="automotive-hero-main-row">
            <div className="automotive-hero-text">
              <h1 className="automotive-hero-title">
                {title}
              </h1>
              {subtitle && (
                <p className="automotive-hero-subtitle">
                  {subtitle}
                </p>
              )}
            </div>

            {actions && (
              <div className="automotive-hero-actions">
                {actions}
              </div>
            )}
          </div>

          {/* Subtle Car Animation Strip */}
          <div className="automotive-hero-animation-strip">
            {animationType === 'road-drive' && (
              <div className="car-anim-road-container">
                <div className="car-anim-road-track">
                  <div className="car-anim-lane-markers"></div>
                </div>
                <div className="car-anim-vehicle owner-cruiser">
                  <svg viewBox="0 0 140 45" className="car-svg">
                    {/* Headlight beam */}
                    <polygon points="125,25 150,15 150,35" fill="rgba(255, 235, 150, 0.25)" className="headlight-beam" />
                    {/* Car Body */}
                    <path d="M 10 32 L 20 32 Q 22 24 30 24 Q 38 24 40 32 L 85 32 Q 87 24 95 24 Q 103 24 105 32 L 122 32 Q 126 32 126 28 L 124 22 Q 120 18 108 17 L 90 10 Q 82 8 68 8 L 42 8 Q 30 8 20 16 L 12 22 Q 8 26 8 30 Z" fill="#D4AB58" />
                    {/* Cabin Windows */}
                    <path d="M 42 10 L 68 10 Q 78 10 84 12 L 96 17 L 40 17 Q 34 17 28 20 L 25 18 Q 32 10 42 10 Z" fill="#1C1B1F" opacity="0.85" />
                    {/* Windshield divider */}
                    <line x1="62" y1="10" x2="62" y2="17" stroke="#D4AB58" strokeWidth="1.5" />
                    {/* Headlight */}
                    <circle cx="123" cy="24" r="2.5" fill="#FFF9D2" className="headlight-glow" />
                    {/* Taillight */}
                    <rect x="7" y="22" width="3" height="5" rx="1.5" fill="#E74C3C" className="taillight-glow" />
                    {/* Front Wheel */}
                    <circle cx="95" cy="32" r="7.5" fill="#1C1B1F" />
                    <circle cx="95" cy="32" r="4.5" fill="#7A7880" />
                    <circle cx="95" cy="32" r="2" fill="#D4AB58" />
                    {/* Rear Wheel */}
                    <circle cx="30" cy="32" r="7.5" fill="#1C1B1F" />
                    <circle cx="30" cy="32" r="4.5" fill="#7A7880" />
                    <circle cx="30" cy="32" r="2" fill="#D4AB58" />
                  </svg>
                </div>
              </div>
            )}

            {animationType === 'service-bay' && (
              <div className="car-anim-bay-container">
                <div className="bay-ramp-line"></div>
                <div className="bay-diagnostic-scanner"></div>
                <div className="bay-lift-posts">
                  <span className="lift-post left-post"></span>
                  <span className="lift-post right-post"></span>
                </div>
                <div className="car-anim-vehicle tech-service-car">
                  <svg viewBox="0 0 130 45" className="car-svg">
                    {/* Inspection Scanner Line */}
                    <line x1="65" y1="2" x2="65" y2="38" stroke="var(--color-gold)" strokeWidth="2" strokeDasharray="3,3" className="scanner-beam" />
                    {/* Car Silhouette */}
                    <path d="M 8 30 L 18 30 Q 20 22 28 22 Q 36 22 38 30 L 80 30 Q 82 22 90 22 Q 98 22 100 30 L 115 30 Q 118 30 118 26 L 115 20 Q 110 16 98 15 L 82 9 Q 74 7 62 7 L 38 7 Q 28 7 18 15 L 10 20 Q 6 24 6 28 Z" fill="#2C2A31" stroke="#D4AB58" strokeWidth="1.2" />
                    {/* Glass */}
                    <path d="M 38 9 L 62 9 Q 72 9 78 11 L 88 15 L 36 15 Q 30 15 24 18 L 22 16 Q 28 9 38 9 Z" fill="#D4AB58" opacity="0.3" />
                    {/* Front Wheel */}
                    <circle cx="90" cy="30" r="7" fill="#1C1B1F" stroke="#D4AB58" strokeWidth="1" />
                    <circle cx="90" cy="30" r="2.5" fill="#D4AB58" />
                    {/* Rear Wheel */}
                    <circle cx="28" cy="30" r="7" fill="#1C1B1F" stroke="#D4AB58" strokeWidth="1" />
                    <circle cx="28" cy="30" r="2.5" fill="#D4AB58" />
                  </svg>
                </div>
              </div>
            )}

            {animationType === 'workshop-radar' && (
              <div className="car-anim-radar-container">
                <div className="radar-grid-line"></div>
                <div className="radar-telemetry-sweep"></div>
                <div className="radar-status-nodes">
                  <span className="radar-node node-1" title="Service Bays Active"><i className="fa-solid fa-warehouse"></i> Bay 1-4 Online</span>
                  <span className="radar-node node-2" title="Diagnostic Scanner Connected"><i className="fa-solid fa-microchip"></i> OBD-II Cloud Active</span>
                  <span className="radar-node node-3" title="Live Fleet Queue"><i className="fa-solid fa-car"></i> Fleet Sync OK</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AutomotiveHero;
