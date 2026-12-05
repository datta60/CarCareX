import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import API from '../api/client';

const BASE_IMG = 'https://speedautocarebd.com/assets/images/garage_views';
const WA_BASE = 'https://wa.me/8801316992803';

const BRANDS = [
  { name: 'Toyota', img: '/posters/brands/toyota.jpg', alt: 'Toyota Hybrid' },
  { name: 'Honda', img: '/posters/brands/honda.jpg', alt: 'Honda Hybrid' },
  { name: 'Lexus', img: '/posters/brands/lexus.jpg', alt: 'Lexus Hybrid' },
  { name: 'Nissan', img: '/posters/brands/nissan.jpg', alt: 'Nissan Hybrid' },
  { name: 'Mazda', img: '/posters/brands/mazda.jpg', alt: 'Mazda Hybrid' },
  { name: 'Suzuki', img: '/posters/brands/suzuki.jpg', alt: 'Suzuki Hybrid' },
];

const CORE_SERVICES = [
  {
    title: 'Hybrid Battery Service',
    bnTitle: 'হাইব্রিড ব্যাটারি সার্ভিস',
    img: `${BASE_IMG}/hybrid_battery_service.jpeg`,
    fallback: '/images/services/battery_health_test.jpg',
    desc: 'Genuine hybrid battery fitting, cell balancing and lab-tested refurbishment for Toyota, Honda, Lexus and Nissan models.',
  },
  {
    title: 'Dealer-Level Diagnosis',
    bnTitle: 'ডিলার-লেভেল ডায়াগনসিস',
    img: `${BASE_IMG}/mechanic_working_on_the_hybrid_battery_pack.jpeg`,
    fallback: '/images/services/battery_replacement_labor.jpg',
    desc: 'We run full OBD-II and manufacturer-level hybrid diagnosis to pinpoint electrical, sensor and battery faults accurately.',
  },
  {
    title: 'Brake Booster & Master Cylinder',
    bnTitle: 'ব্রেক বুস্টার ও মাস্টার সিলিন্ডার',
    img: `${BASE_IMG}/electronic_brake_actuator_assembly.jpeg`,
    fallback: '/images/services/brake_pad_replacement_labor.jpg',
    desc: 'Specialist brake booster replacement and master cylinder servicing — the single most common fix for hybrid brake warning lights.',
  },
  {
    title: 'Denting & Painting Booth',
    bnTitle: 'ডেন্টিং ও পেইন্টিং বুথ',
    img: `${BASE_IMG}/paint_booth_pic.jpeg`,
    fallback: '/images/services/interior_deep_clean.jpg',
    desc: 'Full-body denting and painting in a proper paint booth. Showroom-condition finish with matched OEM paint codes.',
  },
];

const STATS = [
  { value: '9+', label: 'Years of Experience', bnLabel: 'বছরের অভিজ্ঞতা' },
  { value: '20K+', label: 'Cars Serviced', bnLabel: 'গাড়ি সার্ভিস করা হয়েছে' },
  { value: '35+', label: 'Service Categories', bnLabel: 'সার্ভিস ক্যাটাগরি' },
  { value: '14K+', label: 'Happy Clients', bnLabel: 'সন্তুষ্ট গ্রাহক' },
];

const CURRENT_OFFERS = [
  {
    title: 'Hybrid Battery Package',
    img: '/images/services/battery_health_test.jpg',
    fallback: '/images/services/battery_replacement_labor.jpg',
    desc: 'Discounted hybrid battery fitting with service warranty.',
    waText: 'Hi Speed Auto Care, I am interested in the hybrid battery offer.',
  },
  {
    title: 'Car Polish',
    img: `${BASE_IMG}/car_polish.jpeg`,
    fallback: '/posters/offers-card-1.jpg',
    desc: "Machine polish to restore the paint's shine, remove swirl marks and light scratches — finished by hand for a showroom-ready look.",
    waText: 'Hi Speed Auto Care, I am interested in the car polish offer.',
  },
  {
    title: 'Winter Servicing',
    img: '/images/services/ac_master_servicing.jpg',
    fallback: '/posters/offers-card-2.jpg',
    desc: 'Seasonal checkup — A/C, brake, engine oil, cooling system.',
    waText: 'Hi Speed Auto Care, I am interested in the winter servicing offer.',
  },
  {
    title: 'Denting & Paint Offer',
    img: `${BASE_IMG}/black_car_painting.jpeg`,
    fallback: '/posters/offers-card-3.jpg',
    desc: 'Full-body denting and paint booth package at a fixed price.',
    waText: 'Hi Speed Auto Care, I am interested in the denting and painting offer.',
  },
];

const WHY_CHOOSE_US = [
  {
    icon: 'fa-bolt',
    title: 'Hybrid Specialists',
    desc: 'A team trained specifically on Toyota, Honda, Lexus and Nissan hybrid systems.',
  },
  {
    icon: 'fa-microchip',
    title: 'Dealer-Level Tools',
    desc: 'Manufacturer-grade diagnostic tools — not a generic OBD scanner.',
  },
  {
    icon: 'fa-file-invoice-dollar',
    title: 'Transparent Quotes',
    desc: 'Written quote before any work starts. No hidden fees, no surprises at pickup.',
  },
  {
    icon: 'fa-stopwatch',
    title: 'Quick Turnaround',
    desc: "Most routine jobs are completed same day so you don't lose your car for a week.",
  },
];

export default function LandingPage({ onNavigate, onBookService, showToast }) {
  const { user, isAuthenticated, login } = useAuth();
  const { t } = useLanguage();
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Inline auth inside right-side hero box (never navigates away from landing page)
  const [showInlineAuth, setShowInlineAuth] = useState(false);
  const [authTab, setAuthTab] = useState('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Sign In fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState('owner');
  const [regPass, setRegPass] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  // Email OTP state
  const [otpStep, setOtpStep] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');

  useEffect(() => {
    document.body.classList.add('has-dashboard-video');
    return () => {
      document.body.classList.remove('has-dashboard-video');
    };
  }, []);

  useEffect(() => {
    const openSignIn = () => {
      setShowInlineAuth(true);
      setAuthTab('login');
      setAuthError('');
      const box = document.getElementById('landing-right-box');
      box?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      setTimeout(() => document.getElementById('landing-login-email')?.focus(), 200);
    };
    window.addEventListener('carcarex-open-landing-signin', openSignIn);
    return () => window.removeEventListener('carcarex-open-landing-signin', openSignIn);
  }, []);

  const dashboardRoute =
    user?.role === 'admin' ? '/admin' : user?.role === 'center' ? '/center' : '/owner';
  const roleLabel =
    user?.role === 'admin'
      ? t('System Admin', 'সিস্টেম অ্যাডমিন')
      : user?.role === 'center'
        ? t('Service Technician', 'সার্ভিস টেকনিশিয়ান')
        : t('Vehicle Owner', 'গাড়ির মালিক');
  const roleIcon =
    user?.role === 'admin'
      ? 'fa-shield-halved'
      : user?.role === 'center'
        ? 'fa-screwdriver-wrench'
        : 'fa-car-side';

  const handleBookNow = () => {
    if (!isAuthenticated) {
      setShowInlineAuth(true);
      setAuthTab('login');
      const box = document.getElementById('landing-right-box');
      box?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      setTimeout(() => document.getElementById('landing-login-email')?.focus(), 200);
      return;
    }
    if (user?.role === 'owner' || !user?.role) {
      if (onBookService) {
        onBookService('hybrid-battery-check', 'hybrid', 'Sedan / Hatchback');
        return;
      }
      onNavigate('/owner');
      return;
    }
    onNavigate(dashboardRoute);
  };

  const handleInlineLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await API.post('/auth/login', { email: loginEmail, password: loginPassword });
      if (res?.token && res?.user) {
        login(res.user, res.token);
        setShowInlineAuth(false);
        showToast?.('Signed in successfully!', 'success');
      } else {
        throw new Error(res?.message || 'Invalid credentials');
      }
    } catch (err) {
      if (err?.data?.requiresVerification && err?.data?.email) {
        setOtpEmail(err.data.email);
        setOtpStep(true);
        setAuthError('Please verify your email with the OTP sent to your inbox.');
      } else {
        setAuthError(err?.message || 'Sign in failed. Please check your credentials.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleInlineRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (regPass !== regConfirm) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await API.post('/auth/register', {
        name: regName,
        email: regEmail,
        phone: regPhone,
        role: regRole,
        password: regPass,
      });
      if (res?.token && res?.user) {
        login(res.user, res.token);
        setShowInlineAuth(false);
        showToast?.('Account created successfully!', 'success');
      } else if (res?.requiresVerification) {
        setOtpEmail(res.email || regEmail);
        setOtpStep(true);
        showToast?.('Verification OTP sent to your email.', 'info');
      } else {
        throw new Error(res?.message || 'Registration failed');
      }
    } catch (err) {
      setAuthError(err?.message || 'Registration failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await API.post('/auth/verify-email', { email: otpEmail, code: otpCode });
      if (res?.token && res?.user) {
        login(res.user, res.token);
        setOtpStep(false);
        setShowInlineAuth(false);
        showToast?.('Email verified and signed in!', 'success');
      } else {
        throw new Error(res?.message || 'Invalid verification code');
      }
    } catch (err) {
      setAuthError(err?.message || 'Invalid or expired OTP code.');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="landing-page">
      {/* Fixed Full-Page Background Video & Dark Overlay */}
      <div className="landing-fixed-bg" aria-hidden="true">
        {!videoError && (
          <video
            className={`auth-fullscreen-video ${isVideoLoaded ? 'is-loaded' : 'is-loading'}`}
            src="/videos/speed-auto-care-hero.mp4"
            poster="/posters/speed-auto-care-hero.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onLoadedData={() => setIsVideoLoaded(true)}
            onCanPlay={() => setIsVideoLoaded(true)}
            onPlaying={() => setIsVideoLoaded(true)}
            onError={() => setVideoError(true)}
          />
        )}
        {(!isVideoLoaded || videoError) && (
          <img
            src="/posters/speed-auto-care-hero.jpg"
            alt="Speed Auto Care Workshop"
            className="auth-fullscreen-fallback"
          />
        )}
        <div className="auth-fullscreen-overlay" />
      </div>

      {/* Main Content Wrapper (flex-1 so footer anchors cleanly at bottom) */}
      <div className="landing-main">
      {/* 1. Hero Section */}
      <section className="landing-hero-wrapper">
        <div className="landing-container landing-hero-grid">
          {/* Left Column: Branding + 2x3 Info Grid */}
          <div className="auth-hero-branding landing-hero-left">
            <div className="auth-hero-eyebrow">
              <span className="auth-hero-brand-tag">
                <span className="brand-speed">Speed</span>{' '}
                <span className="brand-autocare">Auto Care</span>
                <span className="brand-verified-badge" title="Verified Workshop" aria-label="Verified Workshop">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" fill="#1D9BF0" />
                    <path
                      d="M8 12.3L10.7 15L16.2 9.4"
                      stroke="#FFFFFF"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </span>
              <span className="auth-hero-spec-tag">HYBRID &amp; ELECTRIC VEHICLE SPECIALISTS</span>
            </div>

            <h1 className="auth-hero-headline">
              Dhaka&apos;s trusted hybrid car<br /><em>workshop since 2017.</em>
            </h1>

            <p className="auth-hero-sub">
              Dealer-level diagnosis, genuine hybrid battery fitting, denting &amp; painting booth,
              and a full mechanical workshop — all under one roof in 100 Feet, Notunbazar, Dhaka.
            </p>

            {/* 2x3 Compact Grid matching requested layout */}
            <div className="landing-hero-pills-grid">
              <span className="auth-hero-pill">
                <i className="fa-solid fa-car-battery"></i> Hybrid Battery &amp; Diagnosis
              </span>
              <span className="auth-hero-pill">
                <i className="fa-solid fa-spray-can-sparkles"></i> Brake Booster &amp; Paint Booth
              </span>
              <span className="auth-hero-pill">
                <i className="fa-solid fa-clock"></i> Open Daily: 9:00 AM – 7:00 PM
              </span>
              <a
                href="tel:+8801316992803"
                className="auth-hero-pill landing-pill-link"
                onClick={() => {
                  try {
                    navigator.clipboard?.writeText('+8801316992803');
                  } catch (_) {}
                  showToast?.('Hotline +880 1316-992803 copied!', 'success');
                }}
              >
                <i className="fa-solid fa-phone"></i> +880 1316-992803
              </a>
              <span className="auth-hero-pill">
                <i className="fa-solid fa-location-dot"></i> #2542, 100 Feet, Notunbazar
              </span>
              <span className="auth-hero-pill landing-pill-glass">
                <i className="fa-solid fa-bolt"></i> Hybrid &amp; Electric
              </span>
            </div>
          </div>

          {/* Right Column: Shifted Right + Inline Sign In / Welcome Back inside this box */}
          <div id="landing-right-box" className="auth-glass-card landing-welcome-glass">
            {!isAuthenticated && showInlineAuth ? (
              <div className="landing-inline-auth">
                <div className="landing-inline-auth-top">
                  <div className="auth-tab-row" style={{ marginBottom: 0, flex: 1 }}>
                    <button
                      type="button"
                      className={`auth-tab-btn ${authTab === 'login' ? 'active' : ''}`}
                      onClick={() => {
                        setAuthTab('login');
                        setOtpStep(false);
                        setAuthError('');
                      }}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      className={`auth-tab-btn ${authTab === 'register' ? 'active' : ''}`}
                      onClick={() => {
                        setAuthTab('register');
                        setOtpStep(false);
                        setAuthError('');
                      }}
                    >
                      Create Account
                    </button>
                  </div>
                  <button
                    type="button"
                    className="landing-inline-close"
                    onClick={() => {
                      setShowInlineAuth(false);
                      setOtpStep(false);
                      setAuthError('');
                    }}
                    aria-label="Back to portal summary"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>

                {authError && (
                  <div className="auth-error-banner" style={{ marginTop: '12px' }}>
                    <i className="fa-solid fa-circle-exclamation"></i> {authError}
                  </div>
                )}

                {otpStep ? (
                  <form onSubmit={handleVerifyOtp} style={{ marginTop: '14px' }}>
                    <p className="landing-welcome-desc" style={{ marginBottom: '12px' }}>
                      Enter the verification code sent to <strong>{otpEmail}</strong>.
                    </p>
                    <div className="form-group">
                      <label htmlFor="landing-otp-code">Verification Code</label>
                      <input
                        id="landing-otp-code"
                        type="text"
                        className="form-control"
                        placeholder="6-digit code"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" disabled={authLoading}>
                      {authLoading ? (
                        <><i className="fa-solid fa-spinner fa-spin"></i> Verifying...</>
                      ) : (
                        'Verify Email'
                      )}
                    </button>
                  </form>
                ) : authTab === 'login' ? (
                  <form onSubmit={handleInlineLogin} style={{ marginTop: '14px' }}>
                    <div className="form-group">
                      <label htmlFor="landing-login-email">Email Address</label>
                      <input
                        id="landing-login-email"
                        type="email"
                        className="form-control"
                        placeholder="you@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="landing-login-password">Password</label>
                      <input
                        id="landing-login-password"
                        type="password"
                        className="form-control"
                        placeholder="Enter password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" disabled={authLoading}>
                      {authLoading ? (
                        <><i className="fa-solid fa-spinner fa-spin"></i> Signing In...</>
                      ) : (
                        <><i className="fa-solid fa-right-to-bracket"></i> Sign In</>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleInlineRegister} style={{ marginTop: '14px' }}>
                    <div className="form-group">
                      <label htmlFor="landing-reg-name">Full Name</label>
                      <input
                        id="landing-reg-name"
                        type="text"
                        className="form-control"
                        placeholder="Your full name"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="landing-inline-reg-row">
                      <div className="form-group">
                        <label htmlFor="landing-reg-email">Email</label>
                        <input
                          id="landing-reg-email"
                          type="email"
                          className="form-control"
                          placeholder="you@example.com"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="landing-reg-phone">Phone</label>
                        <input
                          id="landing-reg-phone"
                          type="tel"
                          className="form-control"
                          placeholder="01XXXXXXXXX"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label htmlFor="landing-reg-role">Account Type</label>
                      <select
                        id="landing-reg-role"
                        className="form-control"
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value)}
                      >
                        <option value="owner">Vehicle Owner</option>
                        <option value="center">Service Technician</option>
                      </select>
                    </div>
                    <div className="landing-inline-reg-row">
                      <div className="form-group">
                        <label htmlFor="landing-reg-pass">Password</label>
                        <input
                          id="landing-reg-pass"
                          type="password"
                          className="form-control"
                          placeholder="Password"
                          value={regPass}
                          onChange={(e) => setRegPass(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="landing-reg-confirm">Confirm</label>
                        <input
                          id="landing-reg-confirm"
                          type="password"
                          className="form-control"
                          placeholder="Confirm"
                          value={regConfirm}
                          onChange={(e) => setRegConfirm(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" disabled={authLoading}>
                      {authLoading ? (
                        <><i className="fa-solid fa-spinner fa-spin"></i> Creating...</>
                      ) : (
                        'Create Account'
                      )}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <>
                <div className="landing-welcome-badges-col">
                  <span className="landing-portal-pill">
                    <i className={`fa-solid ${isAuthenticated ? roleIcon : 'fa-car-side'}`}></i>
                    {t('SPEED AUTO CARE GARAGE PORTAL', 'SPEED AUTO CARE গ্যারেজ পোর্টাল')}
                  </span>
                  <div className="landing-welcome-subbadges">
                    {isAuthenticated && <span className="landing-role-pill">{roleLabel}</span>}
                    <span className="landing-active-pill">
                      <span className="landing-active-dot"></span>
                      {t('Central Workshop Active', 'সেন্ট্রাল ওয়ার্কশপ চালু')}
                    </span>
                  </div>
                </div>

                <h2 className="landing-welcome-title">
                  {isAuthenticated
                    ? t(`Welcome back, ${user?.name || 'Owner'}`, `স্বাগতম, ${user?.name || 'মালিক'}`)
                    : t('Welcome to Speed Auto Care', 'Speed Auto Care-এ স্বাগতম')}
                </h2>

                <p className="landing-welcome-desc">
                  {isAuthenticated
                    ? t(
                        'Manage your registered vehicles, track live workshop telemetry, and schedule certified servicing with upfront price transparency.',
                        'আপনার নিবন্ধিত গাড়ি পরিচালনা করুন, লাইভ ওয়ার্কশপ আপডেট দেখুন এবং স্বচ্ছ মূল্যে সার্টিফায়েড সার্ভিসিং বুক করুন।'
                      )
                    : t(
                        'Sign in to your garage portal to book certified hybrid servicing, track live repair telemetry, and get transparent written quotes.',
                        'সার্টিফায়েড হাইব্রিড সার্ভিসিং বুক করতে, লাইভ মেরামত আপডেট দেখতে এবং স্বচ্ছ লিখিত কোটেশন পেতে সাইন ইন করুন।'
                      )}
                </p>

                <div className="landing-welcome-meta">
                  <div className="landing-welcome-meta-item">
                    <i className="fa-solid fa-clock"></i>
                    <span>Every day, 9:00 AM – 7:00 PM</span>
                  </div>
                  <div className="landing-welcome-meta-item">
                    <i className="fa-solid fa-location-dot"></i>
                    <span>#2542, 100 Feet, Notunbazar, Dhaka-1212</span>
                  </div>
                  <div className="landing-welcome-meta-item">
                    <i className="fa-solid fa-envelope"></i>
                    <span>speedautocare.sac@gmail.com</span>
                  </div>
                </div>

                <div className="landing-welcome-actions">
                  {isAuthenticated ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleBookNow}
                      >
                        <i className="fa-solid fa-calendar-check"></i>
                        {user?.role === 'center'
                          ? t('Open Workshop Queue', 'ওয়ার্কশপ কিউ')
                          : user?.role === 'admin'
                            ? t('Open Control Room', 'কন্ট্রোল রুম')
                            : t('Book Service', 'সার্ভিস বুক করুন')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => onNavigate(dashboardRoute)}
                      >
                        <i className="fa-solid fa-gauge-high"></i>
                        {t('Dashboard', 'ড্যাশবোর্ড')}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary landing-portal-signin-btn"
                      onClick={() => {
                        setShowInlineAuth(true);
                        setAuthTab('login');
                        setAuthError('');
                        setTimeout(() => document.getElementById('landing-login-email')?.focus(), 120);
                      }}
                    >
                      <i className="fa-solid fa-right-to-bracket"></i>
                      {t('Sign In / Book Service', 'সাইন ইন / সার্ভিস বুক করুন')}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 2. Brands Running Marquee Strip (moved up & larger cards) */}
      <section className="landing-brands-section">
        <div className="landing-container landing-brands-heading-wrap">
          <span className="landing-brands-sky-pill">
            SERVICING ALL MAJOR HYBRID &amp; ELECTRIC BRANDS
          </span>
        </div>
        <div className="landing-brands-marquee">
          <div className="landing-brands-track">
            {[...BRANDS, ...BRANDS].map((brand, idx) => (
              <div
                key={`${brand.name}-${idx}`}
                className="landing-brand-card"
                aria-hidden={idx >= BRANDS.length ? 'true' : undefined}
              >
                <img src={brand.img} alt={brand.alt} />
                <span>{brand.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Team Banner Section */}
      <section className="landing-section landing-section-alt">
        <div className="container">
          <div className="landing-section-header">
            <h2>Meet the team behind every repair</h2>
            <p>
              A trained crew of hybrid and electric specialists, working under one roof in
              100 Feet, Notunbazar, Dhaka.
            </p>
          </div>
          <div className="landing-team-photo-wrap">
            <img
              src={`${BASE_IMG}/team_members_group_pic.jpeg`}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/storefront-main.jpeg';
              }}
              alt="The Speed Auto Care team — technicians and management at the Notunbazar workshop"
            />
          </div>
        </div>
      </section>

      {/* 4. What We Do Best (4 Service Cards) */}
      <section className="landing-section">
        <div className="container">
          <div className="landing-section-header">
            <h2>What We Do Best</h2>
            <p>
              A focused set of services built around the real needs of hybrid and electric
              cars in Bangladesh.
            </p>
          </div>

          <div className="landing-cards-grid">
            {CORE_SERVICES.map((svc) => (
              <article key={svc.title} className="landing-media-card">
                <div className="landing-media-thumb">
                  <img
                    src={svc.img}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = svc.fallback;
                    }}
                    alt={svc.title}
                    loading="lazy"
                  />
                </div>
                <div className="landing-media-body">
                  <h3>{t(svc.title, svc.bnTitle)}</h3>
                  <p>{svc.desc}</p>
                  <button
                    type="button"
                    className="landing-learn-more-btn"
                    onClick={() => onNavigate('/services')}
                  >
                    Learn more <i className="fa-solid fa-arrow-right"></i>
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="landing-section-footer">
            <button
              type="button"
              className="btn btn-secondary landing-btn-lg"
              onClick={() => onNavigate('/services')}
            >
              View all services
            </button>
          </div>
        </div>
      </section>

      {/* 5. Stats Banner */}
      <section className="landing-stats-banner">
        <div className="container">
          <div className="landing-section-header">
            <h2>Trusted by thousands of drivers</h2>
            <p>Numbers that speak for themselves.</p>
          </div>

          <div className="landing-stats-grid">
            {STATS.map((stat) => (
              <div key={stat.label} className="landing-stat-item">
                <span className="landing-stat-value">{stat.value}</span>
                <span className="landing-stat-label">{t(stat.label, stat.bnLabel)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Current Offers (4 Cards) */}
      <section className="landing-section landing-section-alt">
        <div className="container">
          <div className="landing-section-header">
            <h2>Current Offers</h2>
            <p>
              Seasonal packages on hybrid battery service, full foam wash and general
              servicing.
            </p>
          </div>

          <div className="landing-cards-grid">
            {CURRENT_OFFERS.map((offer) => (
              <article key={offer.title} className="landing-media-card">
                <div className="landing-media-thumb">
                  <img
                    src={offer.img}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = offer.fallback;
                    }}
                    alt={offer.title}
                    loading="lazy"
                  />
                </div>
                <div className="landing-media-body">
                  <h3>{offer.title}</h3>
                  <p>{offer.desc}</p>
                  <a
                    href={`${WA_BASE}?text=${encodeURIComponent(offer.waText)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="landing-wa-offer-btn"
                  >
                    <i className="fa-brands fa-whatsapp"></i>
                    Inquire on WhatsApp
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="landing-section-footer">
            <button
              type="button"
              className="btn btn-secondary landing-btn-lg"
              onClick={() => onNavigate('/offers')}
            >
              See all offers
            </button>
          </div>
        </div>
      </section>

      {/* 7. What Our Clients Say (Testimonial) */}
      <section className="landing-section">
        <div className="container">
          <div className="landing-section-header">
            <h2>What Our Clients Say</h2>
          </div>

          <div className="landing-testimonial-card">
            <div className="landing-testimonial-stars" aria-label="5 out of 5 stars">
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
              <i className="fa-solid fa-star"></i>
            </div>
            <blockquote>
              &ldquo;Honest diagnosis, fair price, and my hybrid battery has been working
              perfectly for over a year. The whole Speed Auto Care team actually knows
              hybrid systems — most workshops in Dhaka just guess.&rdquo;
            </blockquote>
            <div className="landing-testimonial-author">
              <strong>Raju</strong>
              <span>Toyota Aqua owner</span>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Why Choose Us (4 Feature Cards) */}
      <section className="landing-section landing-section-alt">
        <div className="container">
          <div className="landing-section-header">
            <h2>Why Choose Us</h2>
            <p>
              Equipment, experience and honest pricing — the three things every car owner
              in Dhaka asks for.
            </p>
          </div>

          <div className="landing-why-grid">
            {WHY_CHOOSE_US.map((item) => (
              <div key={item.title} className="landing-why-card">
                <div className="landing-why-icon">
                  <i className={`fa-solid ${item.icon}`}></i>
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Standalone Elevated CTA Card */}
      <section className="landing-cta-band">
        <div className="landing-container">
          <div className="landing-cta-card landing-cta-inner">
            <div>
              <h2>Need help with your hybrid?</h2>
              <p>
                Send us a message or call +880 1316-992803 — Every day, 9:00 AM – 7:00 PM.
              </p>
            </div>
            <div className="landing-cta-actions">
              <button
                type="button"
                className="btn btn-primary landing-btn-lg"
                onClick={handleBookNow}
              >
                <i className="fa-solid fa-calendar-check"></i>
                Book an Appointment
              </button>
              <button
                type="button"
                className="btn btn-secondary landing-btn-lg"
                onClick={() => onNavigate('/contact')}
              >
                <i className="fa-solid fa-phone-volume"></i>
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>
      </div>

      {/* 10. Bottom-Anchored Footer */}
      <footer className="landing-footer">
        <div className="container landing-footer-grid">
          <div className="landing-footer-col">
            <h4>SPEED AUTO CARE</h4>
            <p>
              Hybrid &amp; electric vehicle specialist workshop in 100 Feet, Notunbazar,
              Dhaka. Dealer-level diagnosis, genuine parts, honest pricing — since 2017.
            </p>
            <div className="landing-footer-socials">
              <a
                href="https://www.facebook.com/speedautocare.SAC"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="landing-social-fb"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <circle cx="12" cy="12" r="12" fill="#1877F2" />
                  <path
                    d="M15.12 12.75l.47-3.04h-2.92V7.74c0-.83.41-1.64 1.72-1.64h1.33V3.51S14.51 3.3 13.36 3.3c-2.41 0-3.98 1.46-3.98 4.1v2.31H6.71v3.04h2.67V20.1a10.6 10.6 0 003.29 0v-7.35h2.45z"
                    fill="#FFFFFF"
                  />
                </svg>
              </a>
              <a
                href="https://youtube.com/@speedautocare-r9d"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="landing-social-yt"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#FF0000" />
                  <path d="M10 9.1l5.5 2.9-5.5 2.9V9.1z" fill="#FFFFFF" />
                </svg>
              </a>
              <a
                href={WA_BASE}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="landing-social-wa"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <circle cx="12" cy="12" r="12" fill="#25D366" />
                  <path
                    d="M17.47 14.38c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.03-1.05 2.5s1.07 2.9 1.22 3.1c.15.2 2.11 3.22 5.12 4.52.71.31 1.27.49 1.71.63.72.23 1.37.2 1.89.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z"
                    fill="#FFFFFF"
                  />
                </svg>
              </a>
            </div>
          </div>

          <div className="landing-footer-col">
            <h4>QUICK LINKS</h4>
            <ul>
              <li>
                <button type="button" onClick={() => onNavigate('/')}>
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/about')}>
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/services')}>
                  Services
                </button>
              </li>
              <li>
                <button type="button" onClick={handleBookNow}>
                  Book Now
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/offers')}>
                  Offers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/contact')}>
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div className="landing-footer-col">
            <h4>CONTACT US</h4>
            <ul className="landing-footer-contact">
              <li>
                <i className="fa-solid fa-location-dot"></i>
                <span>
                  House No # 2542, 100 Feet Road, Madani Avenue, Notunbazar, Vatara,
                  Dhaka-1212
                </span>
              </li>
              <li>
                <i className="fa-solid fa-phone"></i>
                <a href="tel:+8801316992803">+880 1316-992803</a>
              </li>
              <li>
                <i className="fa-solid fa-envelope"></i>
                <a href="mailto:speedautocare.sac@gmail.com">
                  speedautocare.sac@gmail.com
                </a>
              </li>
              <li>
                <i className="fa-solid fa-clock"></i>
                <span>Every day, 9:00 AM – 7:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="container landing-footer-bottom">
          <span>&copy; 2017–2026 Speed Auto Care. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
