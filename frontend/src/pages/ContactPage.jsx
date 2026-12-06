import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import API from '../api/client';

export const ContactPage = ({ showToast }) => {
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
      {/* Clean Dark Gradient Background (no background video) */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at 18% 15%, rgba(224, 174, 75, 0.06), transparent 42%), linear-gradient(180deg, #03050a 0%, #050810 52%, #020408 100%)',
        }}
      />

      {/* Centered Simple Hero Header */}
      <div
        className="glass-card"
        style={{
          marginBottom: '20px',
          padding: '22px 24px',
          background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.045) 0%, rgba(8, 11, 18, 0.88) 45%, rgba(5, 7, 13, 0.96) 100%)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          border: '0.5px solid rgba(224, 174, 75, 0.42)',
          boxShadow: '0 14px 34px rgba(0, 0, 0, 0.62), 0 0 18px rgba(224, 174, 75, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.10)',
          textAlign: 'center',
        }}
      >
        <h1 style={{ margin: '0 0 10px', fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>
          {t('Contact Speed Auto Care', 'স্পিড অটো কেয়ারের সাথে যোগাযোগ')}
        </h1>
        <span
          style={{
            display: 'inline-block',
            fontSize: '0.68rem',
            fontWeight: 800,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            color: '#E0AE4B',
            background: 'rgba(224, 174, 75, 0.12)',
            border: '0.5px solid rgba(224, 174, 75, 0.45)',
            padding: '4px 12px',
            borderRadius: '999px',
            marginBottom: '10px',
          }}
        >
          {t('HYBRID & EV SPECIALISTS • NOTUNBAZAR, DHAKA', 'হাইব্রিড ও ইভি স্পেশালিস্ট • নুতনবাজার, ঢাকা')}
        </span>
        <p style={{ margin: 0, color: 'var(--color-muted)', fontSize: '0.94rem' }}>
          {t(
            'Call, message, or drop by the workshop in Notunbazar.',
            'ফোন করুন, মেসেজ দিন অথবা নুতনবাজারের ওয়ার্কশপে সরাসরি চলে আসুন।'
          )}
        </p>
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

        {/* 4. Working Hours Card */}
        <div className="glass-card contact-gloss-card is-hours">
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
            background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.045) 0%, rgba(8, 11, 18, 0.88) 45%, rgba(5, 7, 13, 0.96) 100%)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '0.5px solid rgba(224, 174, 75, 0.42)',
            boxShadow: '0 14px 34px rgba(0, 0, 0, 0.62), 0 0 18px rgba(224, 174, 75, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.10)',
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
                  style={{ background: 'rgba(255, 255, 255, 0.035)', border: '0.5px solid rgba(255, 255, 255, 0.14)', color: '#FFFFFF' }}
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
                  style={{ background: 'rgba(255, 255, 255, 0.035)', border: '0.5px solid rgba(255, 255, 255, 0.14)', color: '#FFFFFF' }}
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
                style={{ background: 'rgba(255, 255, 255, 0.035)', border: '0.5px solid rgba(255, 255, 255, 0.14)', color: '#FFFFFF' }}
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
                style={{ background: 'rgba(255, 255, 255, 0.035)', border: '0.5px solid rgba(255, 255, 255, 0.14)', color: '#FFFFFF' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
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
            background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.045) 0%, rgba(8, 11, 18, 0.88) 45%, rgba(5, 7, 13, 0.96) 100%)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '0.5px solid rgba(224, 174, 75, 0.42)',
            boxShadow: '0 14px 34px rgba(0, 0, 0, 0.62), 0 0 18px rgba(224, 174, 75, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.10)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ position: 'relative', zIndex: 2 }}>
            <h2 className="section-title" style={{ marginBottom: '4px' }}>
              <i className="fa-solid fa-map-location-dot" style={{ color: '#34d399' }}></i>{' '}
              {t('Our Location', 'আমাদের অবস্থান')}
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#e2e8f0', margin: 0 }}>
              100 Feet Road, Madani Avenue, Notunbazar, Vatara, Dhaka 1212
            </p>
          </div>

          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: '10px',
            }}
          >
            <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.14)', height: '250px' }}>
              <img
                src="/images/storefront-main.jpeg"
                alt="Speed Auto Care storefront — look for the blue signboard"
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>
            <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.14)', height: '250px' }}>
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
          </div>

          <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'center' }}>
            <a
              href="https://maps.app.goo.gl/TDaGQhD7R8XvYNnCA"
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-sm"
            >
              <i className="fa-solid fa-diamond-turn-right"></i> {t('Open in Google Maps', 'গুগল ম্যাপে দেখুন')}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
