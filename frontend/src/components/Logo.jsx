import React from 'react';

/**
 * Official CarCareX Brand Logo Component
 * Incorporates the sleek modern sports-car silhouette, metallic chrome "CarCare" wordmark,
 * and prominent metallic-gold dynamic "X" from the official brand identity.
 *
 * @param {('xs'|'sm'|'md'|'lg'|'xl')} size - Size preset
 * @param {('dark'|'light')} theme - Color theme (dark for dark/video backgrounds, light for light backgrounds)
 * @param {boolean} iconOnly - Whether to render icon-only mode
 * @param {string} className - Optional custom CSS class
 * @param {React.CSSProperties} style - Optional inline styles
 */
export const Logo = ({
  size = 'md',
  theme = 'dark',
  iconOnly = false,
  className = '',
  style = {},
}) => {
  // Preset heights (maintaining ~2.21:1 aspect ratio for Speed Auto Care transparent logo)
  const sizeConfig = {
    xs: { height: 38, width: 84, iconSize: 28 },
    sm: { height: 54, width: 119, iconSize: 36 },
    md: { height: 62, width: 137, iconSize: 44 },
    lg: { height: 74, width: 163, iconSize: 56 },
    xl: { height: 90, width: 199, iconSize: 72 },
  }[size] || { height: 62, width: 137, iconSize: 44 };

  const logoSrc = '/speed-autocare-logo.png';
  const pngFallback = '/carcarex-logo-dark.png';

  const logoHeight = iconOnly ? sizeConfig.iconSize : sizeConfig.height;
  const logoWidth = iconOnly ? sizeConfig.iconSize : sizeConfig.width;

  return (
    <div
      className={`carcarex-brand-logo ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        lineHeight: 1,
        userSelect: 'none',
        ...style,
      }}
    >
      <img
        src={logoSrc}
        onError={(e) => {
          if (e.target.src !== pngFallback) {
            e.target.src = pngFallback;
          }
        }}
        alt="Speed Auto Care"
        width={logoWidth}
        height={logoHeight}
        style={{
          height: `${logoHeight}px`,
          width: iconOnly ? `${logoHeight}px` : 'auto',
          maxWidth: '100%',
          objectFit: 'contain',
          display: 'block',
          filter: theme === 'dark' ? 'drop-shadow(0 0 1.5px rgba(255,255,255,0.78)) drop-shadow(0 2px 6px rgba(0,0,0,0.5))' : 'none',
        }}
        loading="eager"
        decoding="async"
      />
    </div>
  );
};

export default Logo;
