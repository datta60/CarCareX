import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import API from '../api/client';
import Logo from '../components/Logo';

const CONTACT_BG_VIDEOS = ['/videos/contact-bg-1.mp4', '/videos/contact-bg-2.mp4'];

export const ContactPage = ({ onNavigate, showToast }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [message, setMessage] = useState('');
  const [sendPhase, setSendPhase] = useState('idle'); // 'idle' | 'sending' | 'sent'
  const resetTimerRef = useRef(null);

  useEffect(() => {
    document.body.classList.add('has-dashboard-video');
    return () => {
      document.body.classList.remove('has-dashboard-video');
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sendPhase !== 'idle') return;
    if (!name.trim() || !email.trim() || !message.trim()) {
      showToast?.(t('Please fill in your name, email, and message.', 'অনুগ্রহ করে নাম, ইমেইল এবং বার্তা লিখুন।'), 'error');
      return;
    }

    setSendPhase('sending');
    const startedAt = Date.now();
    try {
      if (user?.role === 'owner') {
        const formatted = `[Contact Form] Name: ${name.trim()} | Email: ${email.trim()}${phone.trim() ? ` | Phone: ${phone.trim()}` : ''}\n${message.trim()}`;
        await API.post('/messages', { text: formatted });
      }

      const elapsed = Date.now() - startedAt;
      const minAnimMs = 1350;
      if (elapsed < minAnimMs) {
        await new Promise((r) => setTimeout(r, minAnimMs - elapsed));
      }

      setSendPhase('sent');
      setMessage('');
      showToast?.(
        t(
          'Message sent! Our workshop team will reply by phone, email, or Portal Chat.',
          'বার্তা পাঠানো হয়েছে! আমাদের ওয়ার্কশপ টিম দ্রুত উত্তর দেবে।'
        ),
        'success'
      );

      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        setSendPhase('idle');
      }, 2800);
    } catch (err) {
      setSendPhase('idle');
      showToast?.(err.message || t('Failed to send message', 'বার্তা পাঠানো যায়নি'), 'error');
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '60px', position: 'relative' }}>
      {/* Dedicated Contact Page Seamless 3-Panel HD Video Collage Background */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          overflow: 'hidden',
          background: '#050811',
          pointerEvents: 'none',
          display: 'grid',
          gridTemplateColumns: '1fr 1.8fr 1fr',
          gap: 0,
        }}
      >
        {/* Left Panel (1): pin.it/77g4zcT5G */}
        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
          <video
            src={CONTACT_BG_VIDEOS[0]}
            autoPlay
            loop
            muted
            playsInline
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              filter: 'contrast(1.06) saturate(1.1) brightness(0.95)',
            }}
          />
        </div>

        {/* Middle Panel: pin.it/28UkiLbDP with soft feathered edges so it blends seamlessly */}
        <div
          style={{
            position: 'relative',
            width: '112%',
            marginLeft: '-6%',
            height: '100%',
            overflow: 'hidden',
            zIndex: 1,
            WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)',
            maskImage: 'linear-gradient(90deg, transparent 0%, #000 10%, #000 90%, transparent 100%)',
          }}
        >
          <video
            src={CONTACT_BG_VIDEOS[1]}
            autoPlay
            loop
            muted
            playsInline
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              filter: 'contrast(1.06) saturate(1.1) brightness(0.95)',
            }}
          />
        </div>

        {/* Right Panel (1): pin.it/77g4zcT5G mirrored for seamless symmetry */}
        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
          <video
            src={CONTACT_BG_VIDEOS[0]}
            autoPlay
            loop
            muted
            playsInline
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              transform: 'scaleX(-1)',
              filter: 'contrast(1.06) saturate(1.1) brightness(0.95)',
            }}
          />
        </div>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            background:
              'linear-gradient(180deg, rgba(6, 10, 20, 0.22) 0%, rgba(6, 10, 20, 0.14) 50%, rgba(6, 10, 20, 0.3) 100%)',
          }}
        />
      </div>

      {/* Fixed HD Mint-Green Glassmorphism Workshop Signboard */}
      <div
        className="glass-card"
        style={{
          padding: '22px 28px',
          marginBottom: '20px',
          background:
            'linear-gradient(135deg, rgba(196, 228, 192, 0.88) 0%, rgba(222, 242, 218, 0.9) 52%, rgba(188, 223, 185, 0.88) 100%)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.55)',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '22px',
        }}
      >
        {/* Left: Logo + Hybrid Expert */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
            minWidth: '175px',
          }}
        >
          <div style={{ filter: 'drop-shadow(0 1px 2px rgba(15, 23, 42, 0.65))' }}>
            <Logo size="lg" />
          </div>
          <span
            style={{
              fontSize: '0.96rem',
              fontWeight: 900,
              letterSpacing: '0.03em',
              color: '#b91c1c',
            }}
          >
            Hybrid Expert
          </span>
        </div>

        {/* Diagonal Accent Divider */}
        <div
          aria-hidden="true"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            height: '86px',
            transform: 'skewX(-18deg)',
          }}
        >
          <span style={{ width: '3px', height: '100%', background: '#b91c1c', borderRadius: '999px' }} />
          <span style={{ width: '3px', height: '100%', background: '#15803d', borderRadius: '999px' }} />
        </div>

        {/* Right: Crisp HD Title + Address + Contact */}
        <div style={{ flex: '1 1 420px', textAlign: 'center' }}>
          <div
            style={{
              fontFamily: 'var(--font-headings)',
              fontSize: 'clamp(1.9rem, 3.7vw, 3.05rem)',
              fontWeight: 900,
              letterSpacing: '0.05em',
              lineHeight: 1.08,
              color: '#0c4da2',
              textShadow: '0 2px 0 rgba(7, 36, 82, 0.25), 0 4px 12px rgba(12, 77, 162, 0.18)',
              marginBottom: '10px',
            }}
          >
            SPEED AUTO CARE
          </div>
          <div
            style={{
              color: '#0f172a',
              fontSize: '0.98rem',
              fontWeight: 800,
              letterSpacing: '0.01em',
              lineHeight: 1.5,
            }}
          >
            House No-2542, 100 Feet Road, Madani Avenue, Notun Bazar, Vatara, Dhaka-1212
          </div>
          <div
            style={{
              color: '#0f172a',
              fontSize: '0.94rem',
              fontWeight: 800,
              marginTop: '4px',
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '14px',
            }}
          >
            <span>
              Contact:{' '}
              <a href="tel:+8801316992803" style={{ color: '#0f172a', textDecoration: 'none' }}>
                +88 01316-992803
              </a>
            </span>
            <span>
              Web:{' '}
              <a
                href="https://speedautocarebd.com"
                target="_blank"
                rel="noreferrer"
                style={{ color: '#0c4da2', textDecoration: 'none' }}
              >
                https://speedautocarebd.com
              </a>
            </span>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <div
        className="glass-card"
        style={{
          marginBottom: '20px',
          padding: '22px 24px',
          background: 'rgba(10, 16, 30, 0.72)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderColor: 'rgba(217, 164, 65, 0.32)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.68rem',
                fontWeight: 800,
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                color: '#38bdf8',
                background: 'rgba(14, 165, 233, 0.14)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                padding: '4px 10px',
                borderRadius: '999px',
                marginBottom: '10px',
              }}
            >
              {t('HYBRID & EV SPECIALISTS • NOTUNBAZAR, DHAKA', 'হাইব্রিড ও ইভি স্পেশালিস্ট • নুতনবাজার, ঢাকা')}
            </span>
            <h1 style={{ margin: '0 0 6px', fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
              {t('Contact Speed Auto Care', 'স্পিড অটো কেয়ারের সাথে যোগাযোগ')}
            </h1>
            <p style={{ margin: 0, color: 'var(--color-muted)', fontSize: '0.94rem' }}>
              {t(
                'Call, message, or drop by the workshop in Notunbazar. Dealer-level diagnosis & honest pricing since 2017.',
                'ফোন করুন, মেসেজ দিন অথবা নুতনবাজারের ওয়ার্কশপে সরাসরি চলে আসুন।'
              )}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <a href="tel:+8801316992803" className="btn btn-primary">
              <i className="fa-solid fa-phone-volume"></i> +880 1316-992803
            </a>
            <a
              href="https://wa.me/8801316992803"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
              style={{ borderColor: 'rgba(37, 211, 102, 0.5)', color: '#4ade80' }}
            >
              <i className="fa-brands fa-whatsapp"></i> {t('Chat on WhatsApp', 'হোয়াটসঅ্যাপ চ্যাট')}
            </a>
          </div>
        </div>
      </div>

      {/* 4 Glossy Glass Contact Info Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '22px',
        }}
      >
        {/* 1. Phone & WhatsApp Card */}
        <div className="glass-card contact-gloss-card is-phone">
          <video
            src="/videos/phone-card-bg.mp4"
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="contact-gloss-bg-media"
          />
          <div className="contact-gloss-scrim" aria-hidden="true" />
          <div className="contact-gloss-content">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <a
                href="tel:+8801316992803"
                className="contact-gloss-icon-badge"
                style={{
                  marginBottom: 0,
                  color: '#38bdf8',
                  background: 'rgba(56, 189, 248, 0.16)',
                  borderColor: 'rgba(56, 189, 248, 0.45)',
                  textDecoration: 'none',
                }}
                aria-label="Call +880 1316-992803"
              >
                <i className="fa-solid fa-phone-volume"></i>
              </a>
              <a
                href="https://wa.me/8801316992803"
                target="_blank"
                rel="noreferrer"
                className="contact-gloss-icon-badge is-phone"
                style={{ marginBottom: 0, textDecoration: 'none' }}
                aria-label="Chat on WhatsApp"
              >
                <i className="fa-brands fa-whatsapp"></i>
              </a>
            </div>
            <div className="contact-gloss-kicker">
              {t('Phone & WhatsApp', 'ফোন ও হোয়াটসঅ্যাপ')}
            </div>
            <a
              href="tel:+8801316992803"
              className="contact-gloss-value"
              style={{ display: 'block', textDecoration: 'none' }}
            >
              +880 1316-992803
            </a>
          </div>
        </div>

        {/* 2. Email Address Card */}
        <a
          href="mailto:speedautocare.sac@gmail.com"
          className="glass-card contact-gloss-card is-email"
          style={{ textDecoration: 'none' }}
        >
          <img
            src="/images/email-card-bg.gif"
            alt=""
            aria-hidden="true"
            className="contact-gloss-bg-media"
          />
          <div className="contact-gloss-scrim" aria-hidden="true" />
          <div className="contact-gloss-content">
            <div className="contact-gloss-icon-badge is-email" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                <path d="M3 6.5V17.5C3 18.3 3.7 19 4.5 19H7V11.2L12 14.9L17 11.2V19H19.5C20.3 19 21 18.3 21 17.5V6.5C21 5.1 19.4 4.3 18.3 5.2L12 9.9L5.7 5.2C4.6 4.3 3 5.1 3 6.5Z" fill="#EA4335" />
                <path d="M3 6.5V17.5C3 18.3 3.7 19 4.5 19H7V11.2L3 8.2V6.5Z" fill="#4285F4" />
                <path d="M21 6.5V17.5C21 18.3 20.3 19 19.5 19H17V11.2L21 8.2V6.5Z" fill="#34A853" />
                <path d="M17 11.2V6.2L18.3 5.2C19.4 4.3 21 5.1 21 6.5V8.2L17 11.2Z" fill="#FBBC05" />
              </svg>
            </div>
            <div className="contact-gloss-kicker">
              {t('Email Address', 'ইমেইল')}
            </div>
            <div className="contact-gloss-value" style={{ fontSize: '0.88rem', wordBreak: 'break-all' }}>
              speedautocare.sac@gmail.com
            </div>
          </div>
        </a>

        {/* 3. Workshop Address Card */}
        <a
          href="https://maps.app.goo.gl/TDaGQhD7R8XvYNnCA"
          target="_blank"
          rel="noreferrer"
          className="glass-card contact-gloss-card is-address"
          style={{ textDecoration: 'none' }}
        >
          <div className="contact-gloss-scrim" aria-hidden="true" />
          <div className="contact-gloss-content">
            <div className="contact-gloss-icon-badge is-address" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z" fill="#EA4335" />
                <path d="M12 2C8.13 2 5 5.13 5 9C5 10.6 5.5 12.2 6.3 13.8L12 8.1V2Z" fill="#4285F4" />
                <path d="M12 8.1L6.3 13.8C7.8 16.6 10.4 19.9 12 22V8.1Z" fill="#FBBC05" />
                <path d="M12 8.1V22C13.6 19.9 16.2 16.6 17.7 13.8L12 8.1Z" fill="#34A853" />
                <circle cx="12" cy="9" r="3" fill="#FFFFFF" />
              </svg>
            </div>
            <div className="contact-gloss-kicker">
              {t('Workshop Address', 'ওয়ার্কশপের ঠিকানা')}
            </div>
            <div className="contact-gloss-value" style={{ fontSize: '0.83rem', lineHeight: 1.42 }}>
              House No # 2542, 100 Feet Road, Madani Avenue, Notunbazar, Vatara, Dhaka-1212
            </div>
          </div>
        </a>

        {/* 4. Working Hours Card (with blinking neon light) */}
        <div className="glass-card contact-gloss-card is-hours">
          <img
            src="/images/hours-card-bg.jpg"
            alt=""
            aria-hidden="true"
            className="contact-gloss-bg-media is-hours-blink-img"
          />
          <div className="contact-gloss-hours-blink-glow" aria-hidden="true" />
          <div className="contact-gloss-scrim" aria-hidden="true" />
          <div className="contact-gloss-content">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div className="contact-gloss-icon-badge is-hours" style={{ marginBottom: 0 }} aria-hidden="true">
                <i className="fa-solid fa-clock"></i>
              </div>
              <span className="contact-hours-live-pill">
                <span className="contact-hours-blink-dot" aria-hidden="true" />
                {t('OPEN DAILY', 'প্রতিদিন খোলা')}
              </span>
            </div>
            <div className="contact-gloss-kicker">
              {t('Working Hours', 'খোলার সময়')}
            </div>
            <div className="contact-gloss-value">
              {t('Every day, 9:00 AM – 7:00 PM', 'প্রতিদিন, সকাল ৯:০০ – সন্ধ্যা ৭:০০')}
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Main Grid: Leave a Message + Our Location Map */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '20px',
          alignItems: 'stretch',
        }}
      >
        {/* Left: Leave a Message */}
        <div
          className="glass-card"
          style={{
            padding: '22px',
            background: 'rgba(10, 16, 30, 0.72)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
        >
          <h2 className="section-title" style={{ marginBottom: '4px' }}>
            <i className="fa-solid fa-paper-plane" style={{ color: 'var(--color-gold)' }}></i>{' '}
            {t('Leave a Message', 'বার্তা পাঠান')}
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--color-muted)', marginBottom: '16px' }}>
            {t("We'll reply by phone or email during business hours.", 'অফিস সময়ে ফোন বা ইমেইলে আমরা দ্রুত উত্তর দেবো।')}
          </p>

          {sendPhase === 'sent' && (
            <div
              style={{
                marginBottom: '14px',
                padding: '10px 14px',
                borderRadius: '10px',
                background: 'rgba(34, 197, 94, 0.14)',
                border: '1px solid rgba(34, 197, 94, 0.4)',
                color: '#86efac',
                fontSize: '0.84rem',
              }}
            >
              <i className="fa-solid fa-circle-check" style={{ marginRight: '6px' }}></i>
              {t('Message sent! You can also chat live in Portal Chat or WhatsApp.', 'বার্তা পাঠানো হয়েছে! চাইলে পোর্টাল চ্যাট বা হোয়াটসঅ্যাপেও কথা বলতে পারেন।')}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
              <div className="form-group">
                <label>{t('Full Name *', 'পুরো নাম *')}</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder={t('Your name', 'আপনার নাম')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>{t('Email *', 'ইমেইল *')}</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="form-group">
              <label>{t('Phone (Optional)', 'ফোন নম্বর (ঐচ্ছিক)')}</label>
              <input
                type="tel"
                className="form-control"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>{t('Message *', 'আপনার বার্তা *')}</label>
              <textarea
                className="form-control"
                rows={4}
                required
                placeholder={t('How can we help with your vehicle?', 'আপনার গাড়ি নিয়ে কীভাবে সাহায্য করতে পারি?')}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginTop: '8px' }}>
              <button
                type="submit"
                disabled={sendPhase !== 'idle'}
                className={`contact-send-morph-btn is-${sendPhase}`}
                aria-label={sendPhase === 'sent' ? 'Message sent' : 'Send message'}
              >
                <span className="contact-send-pill">
                  <span className="contact-send-idle-text">
                    {t('Send message', 'বার্তা পাঠান')}
                  </span>
                </span>
                <span className="contact-send-sent-wrap" aria-hidden={sendPhase !== 'sent'}>
                  <svg className="contact-send-check-svg" viewBox="0 0 36 32" width="22" height="20" fill="none">
                    <path
                      className="contact-send-check-path"
                      d="M7 14L17.5 25L29 9"
                      stroke="#F36523"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle className="contact-send-spark" cx="29" cy="9" r="2.8" fill="#F36523" />
                  </svg>
                  <span className="contact-send-sent-text">
                    {t('Message sent', 'বার্তা পাঠানো হয়েছে')}
                  </span>
                </span>
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => onNavigate('/messages')}>
                <i className="fa-solid fa-comments"></i> {t('Open Portal Chat', 'পোর্টাল চ্যাট খুলুন')}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Our Location & Social Links */}
        <div
          className="glass-card"
          style={{
            position: 'relative',
            overflow: 'hidden',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <video
            src="/videos/location-card-bg.mp4"
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.45,
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(8, 14, 28, 0.72) 0%, rgba(8, 14, 28, 0.56) 55%, rgba(8, 14, 28, 0.78) 100%)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
          <div style={{ position: 'relative', zIndex: 2 }}>
            <h2 className="section-title" style={{ marginBottom: '4px' }}>
              <i className="fa-solid fa-map-location-dot" style={{ color: '#34d399' }}></i>{' '}
              {t('Our Location', 'আমাদের অবস্থান')}
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#e2e8f0', margin: 0 }}>
              100 Feet Road, Madani Avenue, Notunbazar, Vatara, Dhaka 1212
            </p>
          </div>

          <div style={{ position: 'relative', zIndex: 2, borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.14)', height: '250px' }}>
            <iframe
              title="Speed Auto Care Location"
              src="https://www.google.com/maps?q=Speed+Auto+Care+100+Feet+Road+Notunbazar+Dhaka&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div style={{ position: 'relative', zIndex: 2, display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <a
              href="https://maps.app.goo.gl/TDaGQhD7R8XvYNnCA"
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-sm"
            >
              <i className="fa-solid fa-diamond-turn-right"></i> {t('Open in Google Maps', 'গুগল ম্যাপে দেখুন')}
            </a>
            <a
              href="https://www.facebook.com/speedautocare.SAC"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <i className="fa-brands fa-facebook" style={{ color: '#1877f2' }}></i> Facebook
            </a>
            <a
              href="https://youtube.com/@speedautocare-r9d"
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <i className="fa-brands fa-youtube" style={{ color: '#ff0000' }}></i> YouTube
            </a>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('/services')}>
              <i className="fa-solid fa-calendar-check" style={{ color: 'var(--color-gold)' }}></i> {t('Book Service', 'সার্ভিস বুক করুন')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
