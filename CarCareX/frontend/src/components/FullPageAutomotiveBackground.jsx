import { useState, useEffect, useRef } from 'react';

/**
 * FullPageAutomotiveBackground
 *
 * Renders a full-screen, continuous, fixed cinematic automotive video background
 * that covers the entire dashboard page behind the hero, stats, tables, tracking,
 * and all other components as the user scrolls.
 *
 * Features subtle electric blue, warm amber, and gold lighting effects.
 */
export const FullPageAutomotiveBackground = ({
  videoSrc,
  posterSrc,
  isPlaying = true,
}) => {
  const videoRef = useRef(null);
  const [videoError, setVideoError] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  // Manage body class for theme switching
  useEffect(() => {
    document.body.classList.add('has-dashboard-video');
    return () => {
      document.body.classList.remove('has-dashboard-video');
    };
  }, []);

  // Respect prefers-reduced-motion accessibility setting
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setIsReducedMotion(true);
    }

    const handleChange = (e) => {
      setIsReducedMotion(e.matches);
    };

    motionQuery.addEventListener('change', handleChange);
    return () => motionQuery.removeEventListener('change', handleChange);
  }, []);

  // Sync play / pause state & ensure muted autoplay
  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.defaultMuted = true;
    videoRef.current.muted = true;
    if (isPlaying && !isReducedMotion && !videoError) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [isPlaying, isReducedMotion, videoError]);

  return (
    <div className="fullpage-video-bg-container" aria-hidden="true">
      {!videoError && !isReducedMotion && videoSrc ? (
        <video
          ref={videoRef}
          className="fullpage-video-bg-video"
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedMetadata={(e) => {
            e.target.defaultMuted = true;
            e.target.muted = true;
            if (isPlaying && !isReducedMotion) {
              e.target.play().catch(() => {});
            }
          }}
          onError={() => {
            console.warn(`[FullPageAutomotiveBackground] Failed to load ${videoSrc}. Falling back to high-res poster.`);
            setVideoError(true);
          }}
        />
      ) : (
        <div
          className="fullpage-video-bg-poster"
          style={{ backgroundImage: `url(${posterSrc})` }}
          role="img"
          aria-label="Automotive Full Page Background"
        />
      )}

      {/* Cinematic Ambient Lighting Effects (Electric Blue & Warm Amber/Gold) */}
      <div className="fullpage-video-bg-lighting" />

      {/* Balanced Transparent Gradient Overlay ensuring text legibility */}
      <div className="fullpage-video-bg-overlay" />

      {/* Soft Cinematic Vignette */}
      <div className="fullpage-video-bg-vignette" />
    </div>
  );
};

export default FullPageAutomotiveBackground;
