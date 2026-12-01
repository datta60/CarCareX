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

export const AuthPage = ({ onAuthSuccess, showToast }) => {
  const { login } = useAuth();
  const [activeTab, setActiveTab]     = useState('login');
  const [loading, setLoading]         = useState(false);
  const [errorMsg, setErrorMsg]       = useState('');

  const videoRef = useRef(null);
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
            <span className="auth-hero-brand-tag">Speed Auto Care</span>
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
    </div>
  );
};

export default AuthPage;
