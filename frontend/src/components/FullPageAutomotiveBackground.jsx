import { useEffect } from 'react';

/**
 * FullPageAutomotiveBackground
 *
 * Clean, fast, distraction-free dark automotive gradient backdrop for all
 * authenticated dashboards and pages (no heavy background videos).
 */
export const FullPageAutomotiveBackground = ({ overlayBackground = null }) => {
  useEffect(() => {
    document.body.classList.add('has-dashboard-video');
    return () => {
      document.body.classList.remove('has-dashboard-video');
    };
  }, []);

  return (
    <div
      className="fullpage-video-bg-container"
      aria-hidden="true"
      style={{
        background:
          overlayBackground ||
          'radial-gradient(circle at 18% 15%, rgba(217, 164, 65, 0.12), transparent 42%), radial-gradient(circle at 82% 22%, rgba(56, 189, 248, 0.1), transparent 45%), linear-gradient(180deg, #070b14 0%, #0b1222 52%, #060911 100%)',
      }}
    />
  );
};

export default FullPageAutomotiveBackground;
