import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import Modal from '../components/Modal';
import FullPageAutomotiveBackground from '../components/FullPageAutomotiveBackground';

/**
 * Interactive 3D Tilt Glass Card with dynamic cursor-tracked glare.
 */
const TiltGlassCard = ({ children, className = '', glowColor = '#F59E0B', watermark, style, onClick, role, tabIndex, onKeyDown }) => {
  const cardRef = useRef(null);
  const glareRef = useRef(null);

  const handleMouseMove = (e) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const card = cardRef.current;
    const glare = glareRef.current;
    if (!card || !glare) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const maxRotation = 11;
    const rotateY = ((x - centerX) / centerX) * maxRotation;
    const rotateX = ((centerY - y) / centerY) * maxRotation;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.025, 1.025, 1.025)`;

    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;
    glare.style.opacity = '0.20';
    glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.85), transparent 62%)`;
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    const glare = glareRef.current;
    if (card) {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }
    if (glare) {
      glare.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-glass-card pin-glow-card ${className}`.trim()}
      style={{ '--card-glow': glowColor, ...style }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      role={role}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
    >
      {watermark && (
        <span className="pin-card-watermark" aria-hidden="true">{watermark}</span>
      )}
      <div ref={glareRef} className="tilt-glass-glare" aria-hidden="true" />
      <div className="tilt-glass-inner">{children}</div>
    </div>
  );
};

/**
 * Time-Machine Rolling Counter: animates 0 -> target and resets every 4 seconds.
 */
const TimeMachineCounter = ({ target, suffix = '' }) => {
  const [value, setValue] = useState(target);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }

    let rafId;
    const runRoll = () => {
      setIsResetting(true);
      setTimeout(() => setIsResetting(false), 180);
      const duration = 1150;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.max(1, Math.round(eased * target)));
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setValue(target);
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    runRoll();
    const intervalId = setInterval(runRoll, 4000);
    return () => {
      clearInterval(intervalId);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target]);

  return (
    <span className={`time-machine-digits ${isResetting ? 'is-rolling' : ''}`}>
      {value}{suffix}
    </span>
  );
};

const ABOUT_BG_MEDIA = [
  { videoSrc: '/videos/speed-auto-care-hero.mp4', posterSrc: '/posters/speed-auto-care-hero.jpg' },
];

const ABOUT_DARK_OVERLAY = 'linear-gradient(180deg, rgba(5, 8, 16, 0.72) 0%, rgba(7, 11, 22, 0.76) 50%, rgba(4, 7, 14, 0.86) 100%)';

const BASE_IMG = 'https://speedautocarebd.com/assets/images/garage_views';

const WORKSHOP_PHOTOS = [
  { src: `${BASE_IMG}/front_view_of_garage_main.jpeg`, caption: 'Speed Auto Care storefront on Madani Avenue, 100 Feet, Notunbazar, Dhaka' },
  { src: `${BASE_IMG}/front_view_of_garage_from_side_angle.jpeg`, caption: 'Side-angle view of the Speed Auto Care workshop' },
  { src: `${BASE_IMG}/lifted_cars_pic_1.jpeg`, caption: 'Toyota Land Cruiser and Toyota Noah on two-post lifters at Speed Auto Care' },
  { src: `${BASE_IMG}/lifted_cars_pic_2.jpeg`, caption: 'Two vehicles being serviced on lifters under the Speed Auto Care banner' },
  { src: `${BASE_IMG}/car_lifters_with_cars_pic.jpeg`, caption: 'Front view of two cars on the workshop lifters' },
  { src: `${BASE_IMG}/car_lifters_without_car_pic.jpeg`, caption: 'Two-post hydraulic lifters at the Speed Auto Care service bay' },
  { src: `${BASE_IMG}/one_car_lifter_without_car_pic.jpeg`, caption: 'Single hydraulic lifter ready for the next vehicle' },
  { src: `${BASE_IMG}/wheel_balancing_pic.jpeg`, caption: 'Digital wheel balancer machine at Speed Auto Care' },
  { src: `${BASE_IMG}/paint_booth_pic.jpeg`, caption: 'Speed Auto Care paint booth with a vehicle being prepped' },
  { src: `${BASE_IMG}/black_car_painting.jpeg`, caption: 'Black Toyota Land Cruiser Prado mid-prep for paint' },
  { src: `${BASE_IMG}/hybrid_car_battery_pack.jpeg`, caption: 'Hybrid battery pack handled by Speed Auto Care technicians' },
  { src: `${BASE_IMG}/fixing_battery_pack_with_machine_view.jpeg`, caption: 'Hybrid battery pack with inverter assembly during repair' },
  { src: `${BASE_IMG}/fixing_battery_pack_view.jpeg`, caption: 'Two technicians servicing a hybrid battery pack' },
  { src: `${BASE_IMG}/mechanic_working_on_the_hybrid_battery_pack.jpeg`, caption: 'Mechanic removing a hybrid battery pack from a vehicle' },
  { src: `${BASE_IMG}/good_view_of_hybrid_vehicle_battery_pack.jpeg`, caption: 'Speed Auto Care technicians inspecting a hybrid battery pack' },
  { src: `${BASE_IMG}/hybrid_battery_service.jpeg`, caption: 'Hybrid battery service in progress at the workshop' },
  { src: `${BASE_IMG}/electronic_brake_actuator_assembly.jpeg`, caption: 'Electronic brake actuator assembly from a hybrid vehicle' },
  { src: `${BASE_IMG}/team_members_group_pic.jpeg`, caption: 'The Speed Auto Care team at the 100 Feet, Notunbazar, Dhaka workshop' },
];

const WORKSHOP_VIDEOS = [
  { id: '0UGSljYAq9A', title: 'Toyota Square China Hybrid Battery Fitting', meta: 'Hybrid battery replacement walkthrough' },
  { id: 'u6O-uLjw988', title: 'Good Quality Car Paint in Winter', meta: 'Denting and painting booth' },
  { id: 'XVq4aBnKvps', title: 'Winter Hybrid Battery System Servicing', meta: 'Seasonal hybrid care' },
  { id: 'HUdf5MCYjt0', title: 'How to do Hybrid Car Maintenance Easily', meta: 'Workshop walkthrough' },
  { id: 'mryPc8kR4b4', title: 'Hanger Bush & Bar Bush Damage Check', meta: 'Suspension diagnosis' },
  { id: 'nnNh2NCk9P8', title: 'Full Car Foam Wash', meta: 'Detailed exterior wash' },
  { id: '_sI_Ps7JSEk', title: 'Who We Are — Speed Auto Care', meta: 'Workshop introduction' },
];

const darkCardStyle = {
  background: 'rgba(15, 23, 42, 0.90)',
  border: '1px solid rgba(217, 164, 65, 0.35)',
  color: '#F8FAFC',
};

export const AboutPage = ({ onNavigate }) => {
  const { t } = useLanguage();
  const [activeSection, setActiveSection] = useState('overview');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [playingVideoId, setPlayingVideoId] = useState(null);

  const WORKSHOP_SHOWCASE = [
    { title: 'Storefront Bay', subtitle: '100 Feet, Notunbazar', src: `${BASE_IMG}/front_view_of_garage_main.jpeg` },
    { title: 'Hydraulic Lifters', subtitle: 'Two-Post Service Bays', src: `${BASE_IMG}/lifted_cars_pic_1.jpeg` },
    { title: 'Hybrid Battery Lab', subtitle: 'Diagnostics & Cell Care', src: `${BASE_IMG}/hybrid_battery_service.jpeg` },
    { title: 'Paint & Wheel Bay', subtitle: 'Booth & Digital Balancer', src: `${BASE_IMG}/paint_booth_pic.jpeg` },
  ];

  return (
    <div className="container about-editorial-shell" style={{ paddingBottom: '70px', paddingTop: '20px', position: 'relative' }}>
      <FullPageAutomotiveBackground mediaItems={ABOUT_BG_MEDIA} overlayBackground={ABOUT_DARK_OVERLAY} />

      {/* Top Editorial Nav Pill Bar */}
      <div className="glass-card about-top-bar">
        <div className="about-top-badge">
          <i className="fa-solid fa-bolt"></i>
          <span>{t('Hybrid & Electric Specialists • Since 2017', 'হাইব্রিড ও ইলেকট্রিক বিশেষজ্ঞ • ২০১৭ থেকে')}</span>
        </div>

        <div className="about-nav-pills" role="tablist" aria-label="About Sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'overview'}
            className={`about-nav-pill ${activeSection === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveSection('overview')}
          >
            <i className="fa-solid fa-building-shield"></i> {t('Overview', 'পরিচিতি')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'photos'}
            className={`about-nav-pill ${activeSection === 'photos' ? 'active' : ''}`}
            onClick={() => setActiveSection('photos')}
          >
            <i className="fa-solid fa-camera"></i> {t(`Photo Gallery (${WORKSHOP_PHOTOS.length})`, `ছবি (${WORKSHOP_PHOTOS.length})`)}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'videos'}
            className={`about-nav-pill ${activeSection === 'videos' ? 'active' : ''}`}
            onClick={() => setActiveSection('videos')}
          >
            <i className="fa-brands fa-youtube"></i> {t(`Video Gallery (${WORKSHOP_VIDEOS.length})`, `ভিডিও (${WORKSHOP_VIDEOS.length})`)}
          </button>
        </div>

        <div className="about-top-actions">
          <button type="button" className="btn btn-sm btn-primary" onClick={() => onNavigate('/')}>
            <i className="fa-solid fa-calendar-check"></i> {t('Book Now', 'বুক করুন')}
          </button>
        </div>
      </div>

      {activeSection === 'overview' && (
        <div className="about-editorial-stack">
          {/* 1. Editorial Hero Showcase (Formix-inspired in Speed Auto Care Navy/Gold/Blue) */}
          <section className="glass-card about-hero-panel">
            <div className="about-hero-left">
              <div className="about-hero-eyebrow">
                <span>SPEED AUTO CARE</span>
                <span className="about-eyebrow-dot"></span>
                <span>{t('DHAKA WORKSHOP', 'ঢাকা ওয়ার্কশপ')}</span>
              </div>
              <h1 className="about-editorial-h1">
                {t('About', 'আমাদের')} <span className="about-accent-word">Speed Auto Care</span> —{' '}
                {t('built by mechanics, for mechanics.', 'মেকানিকদের হাতে গড়া বিশেষজ্ঞ ওয়ার্কশপ।')}
              </h1>
              <p className="about-hero-desc">
                {t(
                  'A hybrid and electric vehicle specialist workshop on 100 Feet Road, Notunbazar, Dhaka. Dealer-level diagnosis, genuine hybrid battery fitting, brake booster care, and a full denting & painting booth — since 2017.',
                  '১০০ ফিট রোড, নতুনবাজার, ঢাকায় হাইব্রিড ও ইলেকট্রিক গাড়ির বিশেষজ্ঞ ওয়ার্কশপ। ২০১৭ সাল থেকে ডিলার-লেভেল ডায়াগনোসিস, জেনুইন হাইব্রিড ব্যাটারি, ব্রেক বুস্টার ও পেইন্টিং বুথ সেবা।'
                )}
              </p>
              <div className="about-hero-ctas">
                <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
                  {t('Book a Service', 'সার্ভিস বুক করুন')} <i className="fa-solid fa-arrow-up-right-from-square"></i>
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setActiveSection('videos')}>
                  <i className="fa-solid fa-play"></i> {t('Watch Workshop', 'ওয়ার্কশপ ভিডিও')}
                </button>
              </div>
            </div>

            <div className="about-hero-center">
              <div className="about-ceo-frame">
                <div className="about-ceo-halo-video-wrap" aria-hidden="true">
                  <video
                    src="/videos/ceo-motion-bg.mp4"
                    poster="/posters/ceo-motion-bg.jpg"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    className="about-ceo-halo-video"
                  />
                </div>
                <div
                  className="about-founder-portrait-wrap"
                  onClick={() => setSelectedPhoto({ src: `${BASE_IMG}/owner_pic.jpeg`, caption: 'Md Delour Hossen Nion — Founder & CEO, Speed Auto Care' })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedPhoto({ src: `${BASE_IMG}/owner_pic.jpeg`, caption: 'Md Delour Hossen Nion — Founder & CEO, Speed Auto Care' })}
                >
                  <img
                    src={`${BASE_IMG}/owner_pic.jpeg`}
                    alt="Md Delour Hossen Nion — Founder & CEO of Speed Auto Care"
                    className="about-founder-portrait"
                  />
                  <div className="about-portrait-tag">
                    <strong>Md Delour Hossen Nion</strong>
                    <span>Founder &amp; CEO</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="about-hero-right">
              <div className="about-clients-pill">
                <div className="about-mini-avatars">
                  <img src={`${BASE_IMG}/team_members_group_pic.jpeg`} alt="Speed Auto Care Team" />
                  <span className="about-mini-count">14K+</span>
                </div>
                <div>
                  <strong>14,000+</strong>
                  <span>{t('Happy Clients', 'সন্তুষ্ট গ্রাহক')}</span>
                </div>
              </div>

              <TiltGlassCard
                className="about-featured-card"
                onClick={() => setActiveSection('photos')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setActiveSection('photos')}
              >
                <div className="about-featured-label">
                  <span className="pulse-dot"></span> Featured Workshop
                </div>
                <img
                  src={`${BASE_IMG}/front_view_of_garage_main.jpeg`}
                  alt="Speed Auto Care Workshop Storefront"
                  className="about-featured-img"
                />
                <div className="about-featured-meta">
                  <div>
                    <strong>Notunbazar Bay</strong>
                    <span>Madani Avenue, 100 Feet</span>
                  </div>
                  <span className="about-circle-arrow">
                    <i className="fa-solid fa-arrow-up-right-from-square"></i>
                  </span>
                </div>
              </TiltGlassCard>
            </div>
          </section>

          {/* 2. Track Record Horizontal Strip ("What we've done since 2017" — 4s Time Machine + Pin Glow Cards) */}
          <section className="glass-card about-stats-strip">
            <div className="about-stats-strip-head">
              <span>{t('What we’ve done since 2017', '২০১৭ সাল থেকে আমাদের অর্জন')}</span>
              <span className="about-stats-sub">{t('A quick snapshot of our track record', 'আমাদের সেবার সংক্ষিপ্ত পরিসংখ্যান')}</span>
            </div>
            <div className="about-stats-strip-grid">
              {[
                { target: 9, suffix: '+', wm: '9+', glow: '#F5C451', label: t('Years of Experience', 'বছরের অভিজ্ঞতা') },
                { target: 20, suffix: 'K+', wm: '20K', glow: '#94A3B8', label: t('Cars Serviced', 'গাড়ি সার্ভিস') },
                { target: 35, suffix: '+', wm: '35+', glow: '#E07A5F', label: t('Service Categories', 'সার্ভিস ক্যাটাগরি') },
                { target: 14, suffix: 'K+', wm: '14K', glow: '#38BDF8', label: t('Happy Clients', 'সন্তুষ্ট গ্রাহক') },
              ].map((stat) => (
                <TiltGlassCard
                  key={stat.label}
                  className="about-strip-stat pin-stat-box"
                  glowColor={stat.glow}
                  watermark={stat.wm}
                >
                  <div className="about-strip-num">
                    <TimeMachineCounter target={stat.target} suffix={stat.suffix} />
                  </div>
                  <div className="about-strip-label">{stat.label}</div>
                </TiltGlassCard>
              ))}
            </div>
          </section>

          {/* 3. Who We Are — Pin Bottom-Glow 3D Glass Bento Grid with Colorful Emoji/Icon Badges */}
          <section className="about-bento-section">
            <div className="about-section-head">
              <div>
                <div className="about-kicker">{t('WHO WE ARE', 'আমরা কারা')}</div>
                <h2 className="about-section-h2">
                  {t('Precision hybrid care that', 'হাইব্রিড ও ইলেকট্রিক গাড়ির')} <span className="about-accent-word">{t('keeps Dhaka moving.', 'নির্ভরযোগ্য সমাধান।')}</span>
                </h2>
              </div>
              <p className="about-section-lead">
                {t(
                  'Speed Auto Care started vehicle repair operations at the beginning of 2017, mastering Toyota, Honda, Lexus, Nissan and Mazda hybrid systems under one roof.',
                  '২০১৭ সালের শুরু থেকে টয়োটা, হোন্ডা, লেক্সাস, নিসান ও মাজদার আধুনিক হাইব্রিড ও ইলেকট্রিক গাড়ির সম্পূর্ণ সেবা দিয়ে আসছি।'
                )}
              </p>
            </div>

            <div className="about-bento-grid">
              {[
                {
                  num: '01',
                  emoji: '🎯',
                  accent: '#F5C451',
                  title: t('Our Aim', 'আমাদের লক্ষ্য'),
                  desc: 'Deliver a consistently high standard of service and, wherever possible, exceed what our customers expect from a Dhaka workshop.',
                  cta: 'Explore services',
                  onCta: () => onNavigate('/services'),
                },
                {
                  num: '02',
                  emoji: '👁️',
                  accent: '#CBD5E1',
                  title: t('Our Vision', 'আমাদের ভিশন'),
                  desc: 'To be Bangladesh’s market leader in hybrid and electric vehicle service — solving every kind of vehicle problem under one roof.',
                  cta: 'Inside our workshop',
                  onCta: () => setActiveSection('photos'),
                },
                {
                  num: '03',
                  emoji: '🤝',
                  accent: '#E07A5F',
                  title: t('Our Mission', 'আমাদের মিশন'),
                  desc: 'Keep people moving, without disruption. Reliable, hassle-free service — with warranties, manufacturer-spec parts, and honest pricing.',
                  cta: 'Genuine parts',
                  onCta: () => onNavigate('/parts'),
                },
                {
                  num: '04',
                  emoji: '⚡',
                  accent: '#38BDF8',
                  title: t('Hybrid & EV Mastery', 'হাইব্রিড ও ইভি দক্ষতা'),
                  desc: 'Advanced capabilities for Toyota, Honda, Lexus, Nissan & Mazda — hybrid battery refurbishment, inverter cooling, and ABS brake boosters.',
                  cta: 'View packages',
                  onCta: () => onNavigate('/offers'),
                },
                {
                  num: '05',
                  emoji: '🛠️',
                  accent: '#A78BFA',
                  title: t('Dealer-Level Facility', 'ডিলার-লেভেল ওয়ার্কশপ'),
                  desc: 'Purpose-built bay on Madani Avenue equipped with two-post hydraulic lifters, a full denting & painting booth, digital wheel balancer, and scanners.',
                  cta: 'Watch real jobs',
                  onCta: () => setActiveSection('videos'),
                },
              ].map((card) => (
                <TiltGlassCard
                  key={card.num}
                  className="glass-card about-bento-card"
                  glowColor={card.accent}
                  watermark={card.num}
                >
                  <div className="about-bento-top">
                    <div
                      className="about-bento-emoji-badge"
                      style={{
                        background: `${card.accent}24`,
                        borderColor: `${card.accent}66`,
                        boxShadow: `0 0 18px ${card.accent}33`,
                      }}
                    >
                      <span role="img" aria-hidden="true">{card.emoji}</span>
                    </div>
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                  <span
                    className="about-bento-link"
                    style={{ color: card.accent }}
                    onClick={card.onCta}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && card.onCta()}
                  >
                    {card.cta} <i className="fa-solid fa-arrow-right"></i>
                  </span>
                </TiltGlassCard>
              ))}

              {/* 6th Accent Quote Card with 3D Tilt */}
              <TiltGlassCard className="about-bento-quote-card" glowColor="#FDE68A" watermark="SAC">
                <div className="about-quote-mark">“</div>
                <p className="about-quote-highlight">
                  Customer satisfaction, transparency, and honest service are at the core of everything we do at Speed Auto Care.
                </p>
                <div className="about-quote-author">— Md Delour Hossen Nion, Founder &amp; CEO</div>
              </TiltGlassCard>
            </div>
          </section>

          {/* 4. Our Workshop in 100 Feet, Notunbazar, Dhaka (Equal-Size Uncropped Frames + Pin Glow Cards) */}
          <section className="glass-card about-workshop-section">
            <div className="about-section-head" style={{ marginBottom: '18px' }}>
              <div>
                <div className="about-kicker">100 FEET, NOTUNBAZAR, DHAKA</div>
                <h2 className="about-section-h2" style={{ marginBottom: '4px' }}>
                  Our Workshop in <span className="about-accent-word">Notunbazar, Dhaka</span>
                </h2>
                <p style={{ margin: 0, color: '#CBD5E1', fontSize: '0.88rem' }}>
                  A purpose-built hybrid and electric vehicle facility on Madani Avenue — equipped with two-post lifters, a paint booth and dealer-level diagnostic tools.
                </p>
              </div>
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => setActiveSection('photos')}>
                {t(`All ${WORKSHOP_PHOTOS.length} Photos`, `সব ${WORKSHOP_PHOTOS.length}টি ছবি`)} <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>

            <div className="about-storefront-duo">
              {[
                { src: `${BASE_IMG}/front_view_of_garage_main.jpeg`, caption: 'Speed Auto Care storefront on Madani Avenue, 100 Feet, Notunbazar, Dhaka', glow: '#F5C451' },
                { src: `${BASE_IMG}/front_view_of_garage_from_side_angle.jpeg`, caption: 'Side-angle view of the Speed Auto Care workshop', glow: '#38BDF8' },
              ].map((img) => (
                <TiltGlassCard
                  key={img.src}
                  className="about-storefront-card"
                  glowColor={img.glow}
                  onClick={() => setSelectedPhoto(img)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedPhoto(img)}
                >
                  <div className="about-photo-frame about-photo-frame-duo">
                    <img src={img.src} alt={img.caption} loading="lazy" />
                  </div>
                  <div className="about-storefront-caption">{img.caption}</div>
                </TiltGlassCard>
              ))}
            </div>

            <div className="about-showcase-strip">
              {WORKSHOP_SHOWCASE.map((item, idx) => {
                const glows = ['#F5C451', '#CBD5E1', '#10B981', '#E07A5F'];
                return (
                  <TiltGlassCard
                    key={item.title}
                    className="about-showcase-card"
                    glowColor={glows[idx % glows.length]}
                    onClick={() => setSelectedPhoto({ src: item.src, caption: `${item.title} — ${item.subtitle}` })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedPhoto({ src: item.src, caption: `${item.title} — ${item.subtitle}` })}
                  >
                    <div className="about-photo-frame about-photo-frame-quad">
                      <img src={item.src} alt={item.title} loading="lazy" />
                    </div>
                    <div className="about-showcase-foot">
                      <div>
                        <strong>{item.title}</strong>
                        <span>{item.subtitle}</span>
                      </div>
                      <span className="about-circle-arrow">
                        <i className="fa-solid fa-arrow-up-right-from-square"></i>
                      </span>
                    </div>
                  </TiltGlassCard>
                );
              })}
            </div>
          </section>

          {/* 5. Meet the Team — Full 3-Paragraph Founder Message + Team Group Photo */}
          <section className="glass-card about-team-section">
            <div className="about-section-head" style={{ marginBottom: '16px' }}>
              <div>
                <div className="about-kicker">MEET THE TEAM</div>
                <h2 className="about-section-h2" style={{ marginBottom: '4px' }}>
                  Leadership &amp; <span className="about-accent-word">Workshop Specialists</span>
                </h2>
                <p style={{ margin: 0, color: '#CBD5E1', fontSize: '0.88rem' }}>
                  Our founder leads an experienced team of mechanics, hybrid battery specialists, diagnostic technicians and paint-booth specialists at the workshop in Notunbazar, Dhaka — if you visit, he’s probably there too.
                </p>
              </div>
            </div>

            <div className="about-founder-full-card">
              <img
                src={`${BASE_IMG}/owner_pic.jpeg`}
                alt="Md Delour Hossen Nion, Founder & CEO of Speed Auto Care"
                className="about-founder-full-img"
              />
              <div className="about-founder-full-body">
                <span className="badge badge-confirmed" style={{ marginBottom: '8px', display: 'inline-block' }}>Founder &amp; CEO</span>
                <h3 style={{ margin: '0 0 10px', fontSize: '1.3rem', color: '#F8FAFC' }}>Md Delour Hossen Nion</h3>
                <blockquote className="about-founder-full-quote">
                  <p>
                    “As the owner of Speed Auto Care, my mission is to deliver professional, reliable, and high-quality car service solutions in Bangladesh. We specialize in advanced auto repair, hybrid vehicle servicing, engine diagnostics, and complete vehicle maintenance — ensuring every customer receives expert care they can trust.
                  </p>
                  <p>
                    At Speed Auto Care, we combine modern technology with skilled technicians to provide accurate diagnostics and long-lasting repair solutions. Whether it’s routine maintenance, hybrid battery servicing, brake systems, or engine performance issues, our goal is to keep your vehicle running smoothly and safely.
                  </p>
                  <p style={{ marginBottom: 0 }}>
                    Customer satisfaction, transparency, and honest service are at the core of everything we do. We aim to be recognized as one of the most trusted auto repair workshops in Bangladesh by delivering consistent quality and building long-term relationships with our clients.”
                  </p>
                </blockquote>
              </div>
            </div>

            <div
              className="about-team-group-wrap"
              onClick={() => setSelectedPhoto({ src: `${BASE_IMG}/team_members_group_pic.jpeg`, caption: 'The Speed Auto Care team at the 100 Feet, Notunbazar, Dhaka workshop' })}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedPhoto({ src: `${BASE_IMG}/team_members_group_pic.jpeg`, caption: 'The Speed Auto Care team at the 100 Feet, Notunbazar, Dhaka workshop' })}
            >
              <img
                src={`${BASE_IMG}/team_members_group_pic.jpeg`}
                alt="The Speed Auto Care team at 100 Feet, Notunbazar, Dhaka"
                loading="lazy"
                className="about-team-group-img"
              />
              <div className="about-team-group-caption">
                <i className="fa-solid fa-users" style={{ color: '#F2B84B' }}></i>
                <span>The Speed Auto Care Team — House #2542, 100 Feet Road, Madani Avenue, Notunbazar, Dhaka</span>
              </div>
            </div>
          </section>

          {/* 6. Ready to Book CTA + Contact & Footer Card */}
          <section className="glass-card about-cta-footer">
            <div className="about-cta-banner">
              <div>
                <h2 style={{ margin: '0 0 6px', color: '#F8FAFC', fontSize: '1.45rem' }}>
                  {t('Ready to book your service?', 'আপনার সার্ভিস বুক করতে প্রস্তুত?')}
                </h2>
                <p style={{ margin: 0, color: '#CBD5E1', fontSize: '0.9rem' }}>
                  Call <strong>+880 1316-992803</strong> or book online. We’ll confirm your slot within business hours.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
                  <i className="fa-solid fa-calendar-check"></i> {t('Book an Appointment', 'অ্যাপয়েন্টমেন্ট বুক করুন')}
                </button>
                <a href="https://wa.me/8801316992803" target="_blank" rel="noreferrer" className="btn btn-secondary">
                  <i className="fa-brands fa-whatsapp" style={{ color: '#22C55E' }}></i> WhatsApp
                </a>
              </div>
            </div>

            <div className="about-footer-grid">
              <div>
                <div className="about-footer-brand">SPEED AUTO CARE</div>
                <p className="about-footer-text">
                  Hybrid &amp; electric vehicle specialist workshop in 100 Feet, Notunbazar, Dhaka. Dealer-level diagnosis, genuine parts, honest pricing — since 2017.
                </p>
                <div className="about-social-row">
                  <a href="https://www.facebook.com/speedautocare.SAC" target="_blank" rel="noreferrer" aria-label="Facebook" className="about-social-btn social-facebook">
                    <i className="fa-brands fa-facebook-f"></i>
                  </a>
                  <a href="https://youtube.com/@speedautocare-r9d" target="_blank" rel="noreferrer" aria-label="YouTube" className="about-social-btn social-youtube">
                    <i className="fa-brands fa-youtube"></i>
                  </a>
                  <a href="https://wa.me/8801316992803" target="_blank" rel="noreferrer" aria-label="WhatsApp" className="about-social-btn social-whatsapp">
                    <i className="fa-brands fa-whatsapp"></i>
                  </a>
                </div>
              </div>

              <div>
                <div className="about-footer-head">QUICK LINKS</div>
                <div className="about-footer-links">
                  <button type="button" onClick={() => onNavigate('/')}>Dashboard</button>
                  <button type="button" onClick={() => onNavigate('/services')}>Services &amp; Pricing</button>
                  <button type="button" onClick={() => onNavigate('/offers')}>Offers &amp; Packages</button>
                  <button type="button" onClick={() => onNavigate('/parts')}>Parts Inventory</button>
                  <button type="button" onClick={() => setActiveSection('photos')}>Photo Gallery</button>
                </div>
              </div>

              <div>
                <div className="about-footer-head">CONTACT US</div>
                <div className="about-footer-contact">
                  <div><i className="fa-solid fa-location-dot"></i> House No # 2542, 100 Feet Road, Madani Avenue, Notunbazar, Vatara, Dhaka-1212</div>
                  <div><i className="fa-solid fa-phone"></i> <a href="tel:+8801316992803">+880 1316-992803</a></div>
                  <div><i className="fa-solid fa-envelope"></i> <a href="mailto:speedautocare.sac@gmail.com">speedautocare.sac@gmail.com</a></div>
                  <div><i className="fa-regular fa-clock"></i> Every day, 9:00 AM – 7:00 PM</div>
                  <div>
                    <a href="https://maps.app.goo.gl/TDaGQhD7R8XvYNnCA" target="_blank" rel="noreferrer" style={{ color: '#F2B84B', fontWeight: 600 }}>
                      Open in Google Maps <i className="fa-solid fa-arrow-up-right-from-square"></i>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="about-footer-bottom">
              © 2017–2026 Speed Auto Care. All rights reserved.
            </div>
          </section>
        </div>
      )}

      {activeSection === 'photos' && (
        <div className="glass-card" style={{ ...darkCardStyle, padding: '24px' }}>
          <h2 style={{ marginTop: 0, color: '#F8FAFC', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="fa-solid fa-camera" style={{ color: '#F2B84B' }}></i> {t(`Photo Gallery (${WORKSHOP_PHOTOS.length})`, `ছবি গ্যালারি (${WORKSHOP_PHOTOS.length})`)}
          </h2>
          <p style={{ color: '#CBD5E1', fontSize: '0.88rem', marginBottom: '18px' }}>
            {t('Inside the Speed Auto Care workshop in 100 Feet, Notunbazar, Dhaka. Click any photo to enlarge.', '১০০ ফিট, নতুনবাজার, ঢাকার স্পিড অটো কেয়ার ওয়ার্কশপের ভেতরের ছবি। বড় করে দেখতে ছবিতে ক্লিক করুন।')}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
            {WORKSHOP_PHOTOS.map((photo, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedPhoto(photo)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedPhoto(photo)}
                style={{
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: 'rgba(15, 23, 42, 0.85)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  cursor: 'pointer',
                }}
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading="lazy"
                  style={{ width: '100%', height: 'auto', objectFit: 'contain', display: 'block', background: '#070b14' }}
                />
                <div style={{ padding: '11px 13px', fontSize: '0.8rem', color: '#E2E8F0', lineHeight: 1.45 }}>
                  {photo.caption}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'videos' && (
        <div className="glass-card" style={{ ...darkCardStyle, padding: '24px' }}>
          <h2 style={{ marginTop: 0, color: '#F8FAFC', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="fa-brands fa-youtube" style={{ color: '#ef4444' }}></i> {t(`Video Gallery (${WORKSHOP_VIDEOS.length})`, `ভিডিও গ্যালারি (${WORKSHOP_VIDEOS.length})`)}
          </h2>
          <p style={{ color: '#CBD5E1', fontSize: '0.88rem', marginBottom: '18px' }}>
            {t('From our YouTube channel — real work from the Speed Auto Care workshop.', 'আমাদের ইউটিউব চ্যানেল থেকে ওয়ার্কশপের আসল কাজের ভিডিও।')}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '18px' }}>
            {WORKSHOP_VIDEOS.map((video) => (
              <div
                key={video.id}
                style={{
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: 'rgba(15, 23, 42, 0.85)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {playingVideoId === video.id ? (
                  <iframe
                    width="100%"
                    height="190"
                    src={`https://www.youtube.com/embed/${video.id}?autoplay=1`}
                    title={video.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    style={{ display: 'block' }}
                  ></iframe>
                ) : (
                  <div
                    onClick={() => setPlayingVideoId(video.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setPlayingVideoId(video.id)}
                    style={{
                      height: '190px',
                      position: 'relative',
                      background: `linear-gradient(135deg, rgba(15,23,42,0.75), rgba(30,41,59,0.85)), url(https://img.youtube.com/vi/${video.id}/hqdefault.jpg) center/cover`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '50%',
                      background: 'rgba(220, 38, 38, 0.92)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      fontSize: '1.25rem',
                    }}>
                      <i className="fa-solid fa-play" style={{ marginLeft: '3px' }}></i>
                    </div>
                  </div>
                )}
                <div style={{ padding: '12px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#F8FAFC' }}>{video.title}</div>
                    <div style={{ fontSize: '0.78rem', color: '#CBD5E1', marginTop: '2px' }}>{video.meta}</div>
                  </div>
                  <a
                    href={`https://www.youtube.com/watch?v=${video.id}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: '0.78rem', color: '#F2B84B', textDecoration: 'none', fontWeight: 600 }}
                  >
                    <i className="fa-brands fa-youtube" style={{ marginRight: '5px' }}></i>
                    Watch on YouTube
                  </a>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '18px', textAlign: 'center' }}>
            <a
              href="https://youtube.com/@speedautocare-r9d"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <i className="fa-brands fa-youtube" style={{ color: '#ef4444' }}></i> Subscribe @speedautocare-r9d on YouTube
            </a>
          </div>
        </div>
      )}

      {/* Lightbox Modal for Photos */}
      <Modal
        isOpen={Boolean(selectedPhoto)}
        onClose={() => setSelectedPhoto(null)}
        title={selectedPhoto?.caption || 'Workshop Photo'}
      >
        {selectedPhoto && (
          <div>
            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.caption}
              style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: '8px', display: 'block' }}
            />
            <p style={{ marginTop: '10px', fontSize: '0.88rem', color: '#CBD5E1', textAlign: 'center' }}>
              {selectedPhoto.caption}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AboutPage;
