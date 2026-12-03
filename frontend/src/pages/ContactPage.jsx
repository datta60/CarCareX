import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import API from '../api/client';
import FullPageAutomotiveBackground from '../components/FullPageAutomotiveBackground';
import Logo from '../components/Logo';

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
    return () => {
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
      <FullPageAutomotiveBackground />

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
      <div className="glass-card" style={{ marginBottom: '20px', padding: '22px 24px', borderColor: 'rgba(217, 164, 65, 0.32)' }}>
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

      {/* 4 Contact Info Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '22px',
        }}
      >
        <div className="glass-card" style={{ padding: '18px' }}>
          <div style={{ color: 'var(--color-gold)', fontSize: '1.25rem', marginBottom: '8px' }}>
            <i className="fa-solid fa-phone"></i>
          </div>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-muted)', letterSpacing: '0.06em' }}>
            {t('Phone & WhatsApp', 'ফোন ও হোয়াটসঅ্যাপ')}
          </div>
          <a href="tel:+8801316992803" style={{ display: 'block', marginTop: '6px', color: '#ffffff', fontWeight: 700, fontSize: '0.98rem', textDecoration: 'none' }}>
            +880 1316-992803
          </a>
        </div>

        <div className="glass-card" style={{ padding: '18px' }}>
          <div style={{ color: '#38bdf8', fontSize: '1.25rem', marginBottom: '8px' }}>
            <i className="fa-solid fa-envelope"></i>
          </div>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-muted)', letterSpacing: '0.06em' }}>
            {t('Email Address', 'ইমেইল')}
          </div>
          <a href="mailto:speedautocare.sac@gmail.com" style={{ display: 'block', marginTop: '6px', color: '#ffffff', fontWeight: 700, fontSize: '0.92rem', textDecoration: 'none', wordBreak: 'break-all' }}>
            speedautocare.sac@gmail.com
          </a>
        </div>

        <div className="glass-card" style={{ padding: '18px' }}>
          <div style={{ color: '#34d399', fontSize: '1.25rem', marginBottom: '8px' }}>
            <i className="fa-solid fa-location-dot"></i>
          </div>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-muted)', letterSpacing: '0.06em' }}>
            {t('Workshop Address', 'ওয়ার্কশপের ঠিকানা')}
          </div>
          <div style={{ marginTop: '6px', color: '#e2e8f0', fontWeight: 600, fontSize: '0.84rem', lineHeight: 1.45 }}>
            House No # 2542, 100 Feet Road, Madani Avenue, Notunbazar, Vatara, Dhaka-1212
          </div>
        </div>

        <div className="glass-card" style={{ padding: '18px' }}>
          <div style={{ color: '#a78bfa', fontSize: '1.25rem', marginBottom: '8px' }}>
            <i className="fa-solid fa-clock"></i>
          </div>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-muted)', letterSpacing: '0.06em' }}>
            {t('Working Hours', 'খোলার সময়')}
          </div>
          <div style={{ marginTop: '6px', color: '#ffffff', fontWeight: 700, fontSize: '0.92rem' }}>
            {t('Every day, 9:00 AM – 7:00 PM', 'প্রতিদিন, সকাল ৯:০০ – সন্ধ্যা ৭:০০')}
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
        <div className="glass-card" style={{ padding: '22px' }}>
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
