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
          'radial-gradient(circle at 18% 15%, rgba(224, 174, 75, 0.06), transparent 42%), linear-gradient(180deg, #03050a 0%, #050810 52%, #020408 100%)',
      }}
    />
  );
};

export default FullPageAutomotiveBackground;
