import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/client';
import Logo from '../components/Logo';
import heroCar from '../assets/carcarex_hero_car.jpg';

// Display label → backend role value mapping (public registration only allows Owner & Technician)
const ROLE_OPTIONS = [
  { value: 'owner',  label: 'Vehicle Owner',      icon: 'fa-car-side',           desc: 'Manage my vehicles & book services' },
  { value: 'center', label: 'Service Technician', icon: 'fa-screwdriver-wrench', desc: 'Operate a service workshop' },
];

const BRAND_VIDEO_ITEMS = [
  { name: 'Honda', videoSrc: '/videos/brands/honda.mp4', posterSrc: '/posters/brands/honda.jpg', tag: 'Hybrid & Civic / Vezel Care' },
  { name: 'Mercedes', videoSrc: '/videos/brands/honda.mp4', posterSrc: '/posters/brands/honda.jpg', tag: 'Luxury & EQ Hybrid Specialists' },
  { name: 'Mansory Rolls-Royce Ghost', videoSrc: '/videos/brands/rolls-royce.mp4', posterSrc: '/posters/brands/rolls-royce.jpg', tag: 'Ultra-Luxury Precision Diagnostics' },
  { name: 'BMW', videoSrc: '/videos/brands/bmw.mp4', posterSrc: '/posters/brands/bmw.jpg', tag: 'iPerformance & TwinPower Service' },
  { name: 'Mazda', videoSrc: '/videos/brands/mazda.mp4', posterSrc: '/posters/brands/mazda.jpg', tag: 'Skyactiv & Axela Hybrid Care' },
  { name: 'Nissan', videoSrc: '/videos/brands/nissan.mp4', posterSrc: '/posters/brands/nissan.jpg', tag: 'e-POWER & X-Trail Hybrid Care' },
  { name: 'Lexus', videoSrc: '/videos/brands/lexus.mp4', posterSrc: '/posters/brands/lexus.jpg', tag: 'CT200h, RX & NX Hybrid Specialists' },
  { name: 'Suzuki', videoSrc: '/videos/brands/suzuki.mp4', posterSrc: '/posters/brands/suzuki.jpg', tag: 'SHVS Mild-Hybrid & Swift Service' },
  { name: 'Toyota', videoSrc: '/videos/brands/toyota.mp4', posterSrc: '/posters/brands/toyota.jpg', tag: 'Prius, Aqua, Axio & Harrier Experts' },
];

export const AuthPage = ({ onAuthSuccess, showToast }) => {
  const { login } = useAuth();
  const [activeTab, setActiveTab]     = useState('login');
  const [loading, setLoading]         = useState(false);
  const [errorMsg, setErrorMsg]       = useState('');
  const [activeBrandIdx, setActiveBrandIdx] = useState(0);

  const videoRef = useRef(null);
  const brandVideoRef = useRef(null);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [videoError, setVideoError]       = useState(false);

  // Manage body class for full-screen auth background
  useEffect(() => {
    document.body.classList.add('is-auth-page');
    return () => {
      document.body.classList.remove('is-auth-page');
    };
  }, []);

  // Ensure DOM element is muted and initiate playback
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.defaultMuted = true;
      videoRef.current.muted = true;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Autoplay prevented or waiting for interaction:', err);
        });
      }
    }
  }, []);

  // Auto-play sequential Brand Showcase video whenever activeBrandIdx changes
  useEffect(() => {
    const bv = brandVideoRef.current;
    if (bv) {
      bv.defaultMuted = true;
      bv.muted = true;
      bv.currentTime = 0;
      bv.play().catch(() => {});
    }
    // Safety auto-advance if a clip is very long or autoplay is blocked
    const timer = setTimeout(() => {
      setActiveBrandIdx((prev) => (prev + 1) % BRAND_VIDEO_ITEMS.length);
    }, 12000);
    return () => clearTimeout(timer);
  }, [activeBrandIdx]);

  const handleLoadedData = () => {
    setIsVideoLoaded(true);
    setVideoError(false);
  };

  const handleVideoError = (err) => {
    console.warn('Video failed to play, displaying fallback image:', err);
    setVideoError(true);
    setIsVideoLoaded(false);
  };

  /* ── Login state ─────────────────────────────────────── */
  const [loginEmail,    setLoginEmail]    = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  /* ── Register state ──────────────────────────────────── */
  const [regName,    setRegName]    = useState('');
  const [regEmail,   setRegEmail]   = useState('');
  const [regPhone,   setRegPhone]   = useState('');
  const [regRole,    setRegRole]    = useState('owner');
  const [regPass,    setRegPass]    = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  /* ── Email OTP Verification state ────────────────────── */
  const [otpStep, setOtpStep]               = useState(false);
  const [otpEmail, setOtpEmail]             = useState('');
  const [otpCode, setOtpCode]               = useState('');
  const [otpExpiresIn, setOtpExpiresIn]     = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpSuccessMsg, setOtpSuccessMsg]   = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState('');

  useEffect(() => {
    if (!otpStep || otpExpiresIn <= 0) return;
    const timer = setInterval(() => {
      setOtpExpiresIn((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpStep, otpExpiresIn]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const formatCountdown = (sec) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  /* ── Login ────────────────────────────────────────────── */
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setOtpSuccessMsg('');
    setUnverifiedEmail('');
    setLoading(true);
    try {
      const res = await API.post('/auth/login', { email: loginEmail, password: loginPassword });
      if (res?.token && res?.user) {
        login(res.user, res.token);
        showToast?.('Signed in successfully!', 'success');
        onAuthSuccess?.(res.user);
      } else {
        throw new Error(res?.message || 'Invalid credentials');
      }
    } catch (err) {
      if (err?.data?.requiresVerification && err?.data?.email) {
        setUnverifiedEmail(err.data.email);
      }
      setErrorMsg(err.message || 'Login failed. Check your credentials.');
      showToast?.(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  /* ── Register ─────────────────────────────────────────── */
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setOtpSuccessMsg('');
    if (regPass !== regConfirm) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (regPass.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await API.post('/auth/register', {
        name: regName, email: regEmail, phone: regPhone,
        role: regRole, password: regPass,
      });
      if (res?.requiresVerification) {
        setOtpEmail(res.email || regEmail.trim().toLowerCase());
        setOtpCode('');
        setOtpExpiresIn(res.expiresInSeconds || 300);
        setResendCooldown(res.resendCooldownSeconds ?? 60);
        setOtpSuccessMsg(res.message || 'Verification code sent to your email.');
        setOtpStep(true);
        showToast?.(res.emailSent === false ? 'Account created — click Resend OTP' : '6-digit OTP sent to your email!', res.emailSent === false ? 'warning' : 'success');
      } else if (res?.token && res?.user) {
        login(res.user, res.token);
        showToast?.('Account created successfully!', 'success');
        onAuthSuccess?.(res.user);
      } else {
        throw new Error(res?.message || 'Registration failed');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.');
      showToast?.(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  /* ── Verify OTP ───────────────────────────────────────── */
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setOtpSuccessMsg('');
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setErrorMsg('Please enter the 6-digit numeric OTP sent to your email.');
      return;
    }
    setLoading(true);
    try {
      const res = await API.post('/auth/verify-otp', {
        email: otpEmail,
        otp: otpCode.trim(),
      });
      if (res?.token && res?.user) {
        login(res.user, res.token);
        showToast?.('Email verified! Welcome to Speed Auto Care.', 'success');
        onAuthSuccess?.(res.user);
      } else {
        throw new Error(res?.message || 'OTP verification failed');
      }
    } catch (err) {
      setErrorMsg(err.message || 'OTP verification failed.');
      showToast?.(err.message || 'OTP verification failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  /* ── Resend OTP ───────────────────────────────────────── */
  const handleResendOtp = async (targetEmail = otpEmail) => {
    if (!targetEmail || resendCooldown > 0) return;
    setErrorMsg('');
    setOtpSuccessMsg('');
    setLoading(true);
    try {
      const res = await API.post('/auth/resend-otp', { email: targetEmail });
      setOtpEmail(res.email || targetEmail);
      setOtpStep(true);
      setUnverifiedEmail('');
      setOtpCode('');
      setOtpExpiresIn(res.expiresInSeconds || 300);
      setResendCooldown(res.resendCooldownSeconds || 60);
      setOtpSuccessMsg(res.message || 'A new 6-digit OTP has been sent to your email.');
      showToast?.('New OTP sent to your email!', 'success');
    } catch (err) {
      setErrorMsg(err.message || 'Could not resend OTP.');
      showToast?.(err.message || 'Could not resend OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setOtpStep(false);
    setErrorMsg('');
    setOtpSuccessMsg('');
    setUnverifiedEmail('');
  };

  return (
    <div className="auth-fullscreen-viewport">
      {/* ── 1. FIXED FULL-SCREEN CINEMATIC BACKGROUND VIDEO ── */}
      <div className="auth-fullscreen-bg auth-hero" aria-hidden="true">
        {!videoError && (
          <video
            ref={videoRef}
            className={`auth-fullscreen-video auth-hero-video ${isVideoLoaded ? 'is-loaded' : 'is-loading'}`}
            src="/videos/speed-auto-care-hero.mp4"
            poster="/posters/speed-auto-care-hero.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onLoadedData={handleLoadedData}
            onCanPlay={handleLoadedData}
            onPlaying={() => setIsVideoLoaded(true)}
            onError={handleVideoError}
          >
            <source src="/videos/speed-auto-care-hero.mp4" type="video/mp4" />
          </video>
        )}

        {/* Poster / fallback displayed while video is loading OR if playback genuinely fails */}
        {(!isVideoLoaded || videoError) && (
          <img
            src={videoError ? heroCar : '/posters/speed-auto-care-hero.jpg'}
            alt="Premium automotive background"
            className={`auth-fullscreen-fallback auth-hero-image ${videoError ? 'has-error' : 'is-loading-poster'}`}
          />
        )}
        <div className="auth-fullscreen-overlay auth-hero-overlay" />
      </div>

      {/* ── 2. FOREGROUND CONTENT GRID ── */}
      <div className="auth-page-container">
        {/* LEFT: Branding & Value Proposition */}
        <div className="auth-hero-branding">
          <div className="auth-hero-eyebrow">
            <span className="auth-hero-brand-tag">
              <span className="brand-speed">Speed</span>{' '}
              <span className="brand-autocare">Auto Care</span>
              <span className="brand-verified-badge" title="Verified Workshop" aria-label="Verified Workshop">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="#1D9BF0" />
                  <path d="M8.5 12.2L10.8 14.5L15.8 9.5" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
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
            and a full mechanical workshop - all under one roof in 100 Feet, Notunbazar, Dhaka.
          </p>

          <div className="auth-hero-cta-row">
            <button
              type="button"
              className="btn btn-primary auth-hero-book-btn"
              onClick={() => {
                switchTab('login');
                const el = document.getElementById('login-email') || document.querySelector('.auth-card-wrapper');
                el?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
                setTimeout(() => document.getElementById('login-email')?.focus(), 250);
              }}
            >
              <i className="fa-solid fa-calendar-check"></i> Book Service
            </button>

            <a
              href="tel:+8801316992803"
              className="auth-hero-call-btn"
              aria-label="Call Speed Auto Care +880 1316-992803"
            >
              <span className="auth-call-icon" aria-hidden="true">
                <i className="fa-solid fa-phone-volume"></i>
              </span>
              <span>Call +880 1316-992803</span>
            </a>
          </div>

          <div className="auth-hero-pills">
            <span className="auth-hero-pill">
              <i className="fa-solid fa-shield-halved"></i> Verified Workshops
            </span>
            <span className="auth-hero-pill">
              <i className="fa-solid fa-satellite-dish"></i> Live Repair Tracking
            </span>
            <span className="auth-hero-pill">
              <i className="fa-solid fa-file-invoice-dollar"></i> Digital Service Records
            </span>
          </div>
        </div>

        {/* RIGHT: Floating Glassmorphism Authentication Card */}
        <div className="auth-card-wrapper">
          <div className="auth-glass-card">
            <div className="auth-card-brand">
              <h2 className="auth-card-welcome">
                {activeTab === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="auth-card-sub">
                {activeTab === 'login'
                  ? 'Sign in to access your Speed Auto Care dashboard.'
                  : 'Join thousands of drivers trusting Speed Auto Care.'}
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="auth-tab-row">
              <button
                type="button"
                className={`auth-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
                onClick={() => switchTab('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-tab-btn ${activeTab === 'register' ? 'active' : ''}`}
                onClick={() => switchTab('register')}
              >
                Register
              </button>
            </div>

            {/* Error Banner */}
            {errorMsg && (
              <div className="form-error-banner" role="alert">
                <i className="fa-solid fa-circle-exclamation"></i>
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Unverified Login Shortcut */}
            {unverifiedEmail && !otpStep && (
              <div style={{ marginBottom: '14px', textAlign: 'center' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm btn-block"
                  onClick={() => handleResendOtp(unverifiedEmail)}
                  disabled={loading}
                >
                  <i className="fa-solid fa-envelope-open-text"></i> Verify Email &amp; Resend OTP ({unverifiedEmail})
                </button>
              </div>
            )}

            {/* Success Banner */}
            {otpSuccessMsg && (
              <div
                style={{
                  padding: '10px 12px',
                  marginBottom: '14px',
                  borderRadius: '8px',
                  background: 'rgba(34, 197, 94, 0.14)',
                  border: '1px solid rgba(34, 197, 94, 0.45)',
                  color: '#86efac',
                  fontSize: '0.84rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <i className="fa-solid fa-circle-check"></i>
                <span>{otpSuccessMsg}</span>
              </div>
            )}

            {/* ── EMAIL OTP VERIFICATION STEP ─────────────────── */}
            {otpStep ? (
              <form onSubmit={handleVerifyOtp} noValidate>
                <div style={{ marginBottom: '14px', fontSize: '0.86rem', color: 'var(--color-muted)' }}>
                  Enter the 6-digit verification code sent to <strong style={{ color: '#fff' }}>{otpEmail}</strong>.
                </div>

                <div className="form-group">
                  <label htmlFor="otp-code">6-Digit Verification OTP</label>
                  <input
                    type="text"
                    id="otp-code"
                    inputMode="numeric"
                    maxLength={6}
                    className="form-control"
                    placeholder="Enter 6-digit OTP"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    style={{ textAlign: 'center', fontSize: '1.25rem', letterSpacing: '0.35em', fontWeight: 700 }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', marginBottom: '14px', color: 'var(--color-muted)' }}>
                  <span>
                    {otpExpiresIn > 0 ? (
                      <>Code expires in <strong style={{ color: 'var(--color-gold)' }}>{formatCountdown(otpExpiresIn)}</strong></>
                    ) : (
                      <span style={{ color: '#fca5a5' }}>OTP expired — please resend a new code</span>
                    )}
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block btn-lg"
                  disabled={loading || otpCode.length !== 6}
                >
                  {loading ? (
                    <><i className="fa-solid fa-spinner fa-spin"></i> Verifying...</>
                  ) : (
                    <><i className="fa-solid fa-shield-check"></i> Verify Email</>
                  )}
                </button>

                <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => handleResendOtp(otpEmail)}
                    disabled={loading || resendCooldown > 0}
                  >
                    <i className="fa-solid fa-rotate-right"></i>{' '}
                    {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : 'Resend OTP'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => switchTab('login')}
                    disabled={loading}
                  >
                    Back to Sign In
                  </button>
                </div>
              </form>
            ) : activeTab === 'login' && (
              <form onSubmit={handleLoginSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="login-email">Email Address</label>
                  <input
                    type="email"
                    id="login-email"
                    className="form-control"
                    placeholder="name@domain.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="login-password">Password</label>
                  <input
                    type="password"
                    id="login-password"
                    className="form-control"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block btn-lg"
                  disabled={loading}
                  style={{ marginTop: '10px' }}
                >
                  {loading ? (
                    <><i className="fa-solid fa-spinner fa-spin"></i> Signing In...</>
                  ) : (
                    <><i className="fa-solid fa-right-to-bracket"></i> Sign In</>
                  )}
                </button>

                <div className="form-divider">Quick preview</div>

                <div className="quick-login-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  {[
                    { email: 'owner@carcarex.com',  label: 'Vehicle Owner', icon: 'fa-car-side' },
                    { email: 'center@carcarex.com', label: 'Service Tech',  icon: 'fa-screwdriver-wrench' },
                  ].map((q) => (
                    <button
                      key={q.email}
                      type="button"
                      className="quick-login-card"
                      onClick={() => {
                        setLoginEmail(q.email);
                      }}
                    >
                      <i className={`fa-solid ${q.icon}`}></i>
                      <span>{q.label}</span>
                    </button>
                  ))}
                </div>
              </form>
            )}

            {/* ── REGISTER FORM ───────────────────────────────── */}
            {!otpStep && activeTab === 'register' && (
              <form onSubmit={handleRegisterSubmit} noValidate>
                {/* Account Type — role selector grid */}
                <div className="form-group">
                  <label>Account Type</label>
                  <div className="role-selector-grid">
                    {ROLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`role-card ${regRole === opt.value ? 'selected' : ''}`}
                        onClick={() => setRegRole(opt.value)}
                      >
                        <i className={`fa-solid ${opt.icon}`}></i>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="reg-name">Full Name</label>
                  <input
                    type="text"
                    id="reg-name"
                    className="form-control"
                    placeholder="John Doe"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    required
                    autoComplete="name"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-email">Email Address</label>
                  <input
                    type="email"
                    id="reg-email"
                    className="form-control"
                    placeholder="john@domain.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-phone">Phone Number</label>
                  <input
                    type="tel"
                    id="reg-phone"
                    className="form-control"
                    placeholder="+880 1XXX XXXXXX"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    required
                    autoComplete="tel"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label htmlFor="reg-pass">Password</label>
                    <input
                      type="password"
                      id="reg-pass"
                      className="form-control"
                      placeholder="Min 6 characters"
                      minLength={6}
                      value={regPass}
                      onChange={(e) => setRegPass(e.target.value)}
                      required
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="reg-confirm">Confirm Password</label>
                    <input
                      type="password"
                      id="reg-confirm"
                      className="form-control"
                      placeholder="Repeat password"
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      required
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block btn-lg"
                  disabled={loading}
                  style={{ marginTop: '10px' }}
                >
                  {loading ? (
                    <><i className="fa-solid fa-spinner fa-spin"></i> Creating Account...</>
                  ) : (
                    <><i className="fa-solid fa-user-plus"></i> Create Account</>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ── 3. SPEED AUTO CARE HOME SECTIONS (Translucent Glass over Live Background Video) ── */}
      <div className="auth-home-sections">
        {/* Sequential Brand Video Showcase */}
        <section className="auth-home-section auth-glass-panel">
          <div className="auth-section-header">
            <span className="auth-section-kicker">
              <i className="fa-solid fa-car-rear"></i> Multi-Brand Workshop
            </span>
            <h2>Servicing all major hybrid &amp; electric brands</h2>
          </div>

          <div className="brand-video-showcase">
            <div className="brand-video-stage">
              <video
                key={BRAND_VIDEO_ITEMS[activeBrandIdx].name}
                ref={brandVideoRef}
                src={BRAND_VIDEO_ITEMS[activeBrandIdx].videoSrc}
                poster={BRAND_VIDEO_ITEMS[activeBrandIdx].posterSrc}
                autoPlay
                muted
                playsInline
                preload="auto"
                onEnded={() => setActiveBrandIdx((prev) => (prev + 1) % BRAND_VIDEO_ITEMS.length)}
                onError={() => setActiveBrandIdx((prev) => (prev + 1) % BRAND_VIDEO_ITEMS.length)}
                className="brand-video-player"
              />
              <div className="brand-video-overlay" />
              <div className="brand-video-hud">
                <span className="brand-video-counter">
                  <span className="brand-live-dot" /> {activeBrandIdx + 1} / {BRAND_VIDEO_ITEMS.length}
                </span>
                <div className="brand-video-title-wrap">
                  <h3 className="brand-video-company">{BRAND_VIDEO_ITEMS[activeBrandIdx].name}</h3>
                  <p className="brand-video-sub">{BRAND_VIDEO_ITEMS[activeBrandIdx].tag}</p>
                </div>
              </div>
            </div>

            <div className="brand-selector-strip" role="tablist" aria-label="Car brands serviced">
              {BRAND_VIDEO_ITEMS.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeBrandIdx}
                  className={`brand-selector-pill ${idx === activeBrandIdx ? 'is-active' : ''}`}
                  onClick={() => setActiveBrandIdx(idx)}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Stats / Achievements */}
        <section className="auth-home-section auth-glass-panel">
          <div className="auth-section-header">
            <span className="auth-section-kicker">Proven Track Record</span>
            <h2>Trusted by thousands of drivers</h2>
            <p>Numbers that speak for themselves.</p>
          </div>
          <div className="auth-stats-grid">
            <div className="auth-stat-item">
              <div className="auth-stat-value">9+</div>
              <div className="auth-stat-label">Years of Experience</div>
            </div>
            <div className="auth-stat-item">
              <div className="auth-stat-value">20K+</div>
              <div className="auth-stat-label">Cars Serviced</div>
            </div>
            <div className="auth-stat-item">
              <div className="auth-stat-value">35+</div>
              <div className="auth-stat-label">Service Categories</div>
            </div>
            <div className="auth-stat-item">
              <div className="auth-stat-value">14K+</div>
              <div className="auth-stat-label">Happy Clients</div>
            </div>
          </div>
        </section>

        {/* Client Testimonial */}
        <section className="auth-home-section auth-glass-panel">
          <div className="auth-section-header">
            <span className="auth-section-kicker">Client Feedback</span>
            <h2>What Our Clients Say</h2>
          </div>
          <div className="auth-testimonial-card">
            <div className="auth-testimonial-stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote>
              &ldquo;Honest diagnosis, fair price, and my hybrid battery has been working perfectly for over a year.
              The whole Speed Auto Care team actually knows hybrid systems — most workshops in Dhaka just guess.&rdquo;
            </blockquote>
            <div className="auth-testimonial-author">
              <strong>Raju</strong>
              <span>Toyota Aqua owner</span>
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="auth-home-section auth-glass-panel">
          <div className="auth-section-header">
            <span className="auth-section-kicker">Why Speed Auto Care</span>
            <h2>Why Choose Us</h2>
            <p>Equipment, experience and honest pricing — the three things every car owner in Dhaka asks for.</p>
          </div>
          <div className="auth-why-grid">
            <div className="auth-why-card">
              <h3><span className="auth-why-star">✦</span> Hybrid Specialists</h3>
              <p>A team trained specifically on Toyota, Honda, Lexus and Nissan hybrid systems.</p>
            </div>
            <div className="auth-why-card">
              <h3><span className="auth-why-star">✦</span> Dealer-Level Tools</h3>
              <p>Manufacturer-grade diagnostic tools — not a generic OBD scanner.</p>
            </div>
            <div className="auth-why-card">
              <h3><span className="auth-why-star">✦</span> Transparent Quotes</h3>
              <p>Written quote before any work starts. No hidden fees, no surprises at pickup.</p>
            </div>
            <div className="auth-why-card">
              <h3><span className="auth-why-star">✦</span> Quick Turnaround</h3>
              <p>Most routine jobs are completed same day so you don&apos;t lose your car for a week.</p>
            </div>
          </div>
        </section>

        {/* Bottom CTA Band */}
        <section className="auth-home-section auth-cta-band auth-glass-panel">
          <div>
            <h2>Need help with your hybrid?</h2>
            <p>Send us a message or call +880 1316-992803 — Every day, 9:00 AM – 7:00 PM.</p>
          </div>
          <div className="auth-cta-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                switchTab('login');
                document.querySelector('.auth-card-wrapper')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
            >
              <i className="fa-solid fa-calendar-check"></i> Book an Appointment
            </button>
            <a href="tel:+8801316992803" className="btn btn-secondary">
              <i className="fa-solid fa-phone"></i> +880 1316-992803
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer className="auth-home-footer auth-glass-panel">
          <div className="auth-footer-grid">
            <div>
              <h3>Speed Auto Care</h3>
              <p>
                Hybrid &amp; electric vehicle specialist workshop in 100 Feet, Notunbazar, Dhaka.
                Dealer-level diagnosis, genuine parts, honest pricing — since 2017.
              </p>
              <div className="auth-footer-socials">
                <a href="https://www.facebook.com/speedautocare.SAC" target="_blank" rel="noreferrer" aria-label="Facebook">
                  <i className="fa-brands fa-facebook-f"></i>
                </a>
                <a href="https://youtube.com/@speedautocare-r9d" target="_blank" rel="noreferrer" aria-label="YouTube">
                  <i className="fa-brands fa-youtube"></i>
                </a>
                <a href="https://wa.me/8801316992803" target="_blank" rel="noreferrer" aria-label="WhatsApp">
                  <i className="fa-brands fa-whatsapp"></i>
                </a>
              </div>
            </div>

            <div>
              <h4>Quick Links</h4>
              <ul className="auth-footer-links">
                <li><a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Home / Sign In</a></li>
                <li><a href="tel:+8801316992803">Emergency Call</a></li>
                <li><a href="https://wa.me/8801316992803" target="_blank" rel="noreferrer">WhatsApp Support</a></li>
              </ul>
            </div>

            <div>
              <h4>Contact Us</h4>
              <ul className="auth-footer-contact">
                <li><i className="fa-solid fa-location-dot"></i> House No # 2542, 100 Feet Road, Madani Avenue, Notunbazar, Vatara, Dhaka-1212</li>
                <li><i className="fa-solid fa-phone"></i> <a href="tel:+8801316992803">+880 1316-992803</a></li>
                <li><i className="fa-solid fa-envelope"></i> <a href="mailto:speedautocare.sac@gmail.com">speedautocare.sac@gmail.com</a></li>
                <li><i className="fa-solid fa-clock"></i> Every day, 9:00 AM – 7:00 PM</li>
              </ul>
            </div>
          </div>

          <div className="auth-footer-bottom">
            <span>&copy; 2017–2026 Speed Auto Care. All rights reserved.</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AuthPage;
