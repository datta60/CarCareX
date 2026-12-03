import { useState, useEffect, useRef } from 'react';

const HORIZONTAL_TRIPLE_MEDIA = [
  { videoSrc: '/videos/pin-bg-1.mp4', posterSrc: '/posters/pin-bg-1.jpg' },
  { videoSrc: '/videos/pin-bg-4.mp4', posterSrc: '/posters/pin-bg-4.jpg' },
  { videoSrc: '/videos/pin-bg-2.mp4', posterSrc: '/posters/pin-bg-2.jpg' },
];

/**
 * FullPageAutomotiveBackground
 *
 * Renders 3 HD automotive videos arranged horizontally side-by-side in a full-screen,
 * dark-tinted cinematic background behind the dashboard pages.
 */
export const FullPageAutomotiveBackground = ({
  isPlaying = true,
  mediaItems = HORIZONTAL_TRIPLE_MEDIA,
  overlayBackground = null,
}) => {
  const activeMedia = Array.isArray(mediaItems) && mediaItems.length ? mediaItems : HORIZONTAL_TRIPLE_MEDIA;
  const videoRefs = useRef([]);
  const [failedIndices, setFailedIndices] = useState({});
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  useEffect(() => {
    document.body.classList.add('has-dashboard-video');
    return () => {
      document.body.classList.remove('has-dashboard-video');
    };
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setIsReducedMotion(true);
    }

    const handleChange = (e) => setIsReducedMotion(e.matches);
    motionQuery.addEventListener('change', handleChange);
    return () => motionQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      vid.defaultMuted = true;
      vid.muted = true;
      if (isPlaying && !isReducedMotion && !failedIndices[idx]) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [isPlaying, isReducedMotion, failedIndices]);

  return (
    <div className="fullpage-video-bg-container" aria-hidden="true">
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          gridTemplateColumns: `repeat(${activeMedia.length}, minmax(0, 1fr))`,
          width: '100%',
          height: '100%',
          overflow: 'hidden',
        }}
      >
        {activeMedia.map((item, idx) => (
          <div
            key={item.videoSrc}
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              overflow: 'hidden',
              borderRight: idx < activeMedia.length - 1 ? '1px solid rgba(217, 164, 65, 0.14)' : 'none',
            }}
          >
            {!failedIndices[idx] && !isReducedMotion ? (
              <video
                ref={(el) => { videoRefs.current[idx] = el; }}
                src={item.videoSrc}
                poster={item.posterSrc}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => {
                  e.target.defaultMuted = true;
                  e.target.muted = true;
                  if (isPlaying && !isReducedMotion) {
                    e.target.play().catch(() => {});
                  }
                }}
                onError={() => {
                  setFailedIndices((prev) => ({ ...prev, [idx]: true }));
                }}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  filter: 'contrast(1.06) brightness(0.80) saturate(1.05)',
                }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  backgroundImage: `url(${item.posterSrc})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  filter: 'contrast(1.06) brightness(0.76)',
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Cinematic Ambient Lighting Effects */}
      <div className="fullpage-video-bg-lighting" />

      {/* Darkish Transparent Gradient Overlay for HD clarity & high text legibility */}
      <div
        className="fullpage-video-bg-overlay"
        style={{
          background: overlayBackground || 'linear-gradient(180deg, rgba(6, 10, 19, 0.56) 0%, rgba(9, 14, 26, 0.60) 50%, rgba(5, 8, 16, 0.72) 100%)',
        }}
      />

      {/* Soft Cinematic Vignette */}
      <div className="fullpage-video-bg-vignette" />
    </div>
  );
};

export default FullPageAutomotiveBackground;
