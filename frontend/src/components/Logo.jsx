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
  // Preset heights (maintaining 1024:220 aspect ratio = ~4.65:1 for full logo)
  const sizeConfig = {
    xs: { height: 28, width: 130, iconSize: 28 },
    sm: { height: 38, width: 177, iconSize: 36 },
    md: { height: 46, width: 214, iconSize: 44 },
    lg: { height: 58, width: 270, iconSize: 56 },
    xl: { height: 74, width: 344, iconSize: 72 },
  }[size] || { height: 46, width: 214, iconSize: 44 };

  const isLight = theme === 'light';
  const logoSrc = iconOnly
    ? '/carcarex-icon.svg'
    : isLight
    ? '/carcarex-logo-light.svg'
    : '/carcarex-logo-dark.svg';

  const pngFallback = iconOnly
    ? '/carcarex-icon.png'
    : isLight
    ? '/carcarex-logo-light.png'
    : '/carcarex-logo-dark.png';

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
          // Fallback to transparent PNG if SVG rendering fails in legacy environment
          if (e.target.src !== pngFallback) {
            e.target.src = pngFallback;
          }
        }}
        alt="CarCareX"
        width={logoWidth}
        height={logoHeight}
        style={{
          height: `${logoHeight}px`,
          width: iconOnly ? `${logoHeight}px` : 'auto',
          maxWidth: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
        loading="eager"
        decoding="async"
      />
    </div>
  );
};

export default Logo;
