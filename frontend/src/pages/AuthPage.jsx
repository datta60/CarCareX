import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/client';
import Logo from '../components/Logo';
import heroCar from '../assets/carcarex_hero_car.jpg';

// Display label → backend role value mapping
const ROLE_OPTIONS = [
  { value: 'owner',  label: 'Vehicle Owner',       icon: 'fa-car-side',           desc: 'Manage my vehicles & book services' },
  { value: 'center', label: 'Service Technician',  icon: 'fa-screwdriver-wrench', desc: 'Operate a service workshop' },
  { value: 'admin',  label: 'System Admin',        icon: 'fa-shield-halved',      desc: 'Platform administration' },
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

  /* ── Login ────────────────────────────────────────────── */
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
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
      if (res?.token && res?.user) {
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

  const switchTab = (tab) => { setActiveTab(tab); setErrorMsg(''); };

  return (
    <div className="auth-fullscreen-viewport">
      {/* ── 1. FIXED FULL-SCREEN CINEMATIC BACKGROUND VIDEO ── */}
      <div className="auth-fullscreen-bg auth-hero" aria-hidden="true">
        {!videoError && (
          <video
            ref={videoRef}
            className={`auth-fullscreen-video auth-hero-video ${isVideoLoaded ? 'is-loaded' : 'is-loading'}`}
            src="/videos/login-hero.mp4"
            poster="/posters/login-hero-poster.jpg"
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
            <source src="/videos/login-hero.mp4" type="video/mp4" />
          </video>
        )}

        {/* Poster / fallback displayed while video is loading OR if playback genuinely fails */}
        {(!isVideoLoaded || videoError) && (
          <img
            src={videoError ? heroCar : '/posters/login-hero-poster.jpg'}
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
          <h1 className="auth-hero-headline">
            Your vehicle,<br /><em>always cared for.</em>
          </h1>

          <p className="auth-hero-sub">
            CarCareX connects vehicle owners with certified service professionals.
            Track repairs in real-time, manage your fleet, and keep every service record in one place.
          </p>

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
                  ? 'Sign in to access your CarCareX dashboard.'
                  : 'Join thousands of drivers trusting CarCareX.'}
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
                {errorMsg}
              </div>
            )}

            {/* ── LOGIN FORM ──────────────────────────────────── */}
            {activeTab === 'login' && (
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

                <div className="quick-login-grid">
                  {[
                    { email: 'owner@carcarex.com',  label: 'Vehicle Owner', icon: 'fa-car-side' },
                    { email: 'center@carcarex.com', label: 'Service Tech',   icon: 'fa-screwdriver-wrench' },
                    { email: 'admin@carcarex.com',  label: 'System Admin',  icon: 'fa-shield-halved' },
                  ].map((q) => (
                    <button
                      key={q.email}
                      type="button"
                      className="quick-login-card"
                      onClick={() => {
                        setLoginEmail(q.email);
                        setLoginPassword('password123');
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
            {activeTab === 'register' && (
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
