import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import FullPageAutomotiveBackground from '../components/FullPageAutomotiveBackground';
import Logo from '../components/Logo';

export const ContactPage = ({ onNavigate, showToast }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      showToast?.(t('Please fill in your name, email, and message.', 'অনুগ্রহ করে নাম, ইমেইল এবং বার্তা লিখুন।'), 'error');
      return;
    }
    setSubmitted(true);
    showToast?.(
      t(
        'Thank you! Your message has been noted. We reply by phone or email during business hours (9:00 AM – 7:00 PM).',
        'ধন্যবাদ! আপনার বার্তা গ্রহণ করা হয়েছে। অফিস সময়ে (সকাল ৯টা – সন্ধ্যা ৭টা) ফোন বা ইমেইলে উত্তর দেওয়া হবে।'
      ),
      'success'
    );
    setMessage('');
  };

  return (
    <div className="container" style={{ paddingBottom: '60px', position: 'relative' }}>
      <FullPageAutomotiveBackground />

      {/* Fixed HD Glassmorphism Workshop Signboard */}
      <div
        className="glass-card"
        style={{
          padding: '22px 28px',
          marginBottom: '20px',
          background:
            'linear-gradient(135deg, rgba(10, 18, 34, 0.72) 0%, rgba(16, 30, 56, 0.6) 52%, rgba(9, 16, 30, 0.76) 100%)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          border: '1px solid rgba(217, 164, 65, 0.45)',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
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
            gap: '8px',
            minWidth: '175px',
          }}
        >
          <Logo size="lg" />
          <span
            style={{
              fontSize: '0.92rem',
              fontWeight: 800,
              letterSpacing: '0.04em',
              color: '#f87171',
              textShadow: '0 1px 8px rgba(248, 113, 113, 0.35)',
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
          <span style={{ width: '3px', height: '100%', background: '#ef4444', borderRadius: '999px' }} />
          <span style={{ width: '3px', height: '100%', background: '#22c55e', borderRadius: '999px' }} />
        </div>

        {/* Right: Crisp HD Title + Address + Contact */}
        <div style={{ flex: '1 1 420px', textAlign: 'center' }}>
          <div
            style={{
              fontFamily: 'var(--font-headings)',
              fontSize: 'clamp(1.85rem, 3.6vw, 3rem)',
              fontWeight: 900,
              letterSpacing: '0.05em',
              lineHeight: 1.08,
              background: 'linear-gradient(180deg, #ffffff 0%, #93c5fd 45%, #38bdf8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 3px 10px rgba(56, 189, 248, 0.32))',
              marginBottom: '10px',
            }}
          >
            SPEED AUTO CARE
          </div>
          <div
            style={{
              color: '#f8fafc',
              fontSize: '0.96rem',
              fontWeight: 700,
              letterSpacing: '0.01em',
              lineHeight: 1.5,
            }}
          >
            House No-2542, 100 Feet Road, Madani Avenue, Notun Bazar, Vatara, Dhaka-1212
          </div>
          <div
            style={{
              color: '#cbd5e1',
              fontSize: '0.92rem',
              fontWeight: 700,
              marginTop: '4px',
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '14px',
            }}
          >
            <span>
              Contact:{' '}
              <a href="tel:+8801316992803" style={{ color: '#f2b84b', textDecoration: 'none' }}>
                +88 01316-992803
              </a>
            </span>
            <span>
              Web:{' '}
              <a
                href="https://speedautocarebd.com"
                target="_blank"
                rel="noreferrer"
                style={{ color: '#38bdf8', textDecoration: 'none' }}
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

          {submitted && (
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
              {t('Message received! You can also chat live in Portal Chat or WhatsApp.', 'বার্তা গৃহীত হয়েছে! চাইলে পোর্টাল চ্যাট বা হোয়াটসঅ্যাপেও কথা বলতে পারেন।')}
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

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary">
                <i className="fa-solid fa-paper-plane"></i> {t('Send Message', 'বার্তা পাঠান')}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => onNavigate('/messages')}>
                <i className="fa-solid fa-comments"></i> {t('Open Portal Chat', 'পোর্টাল চ্যাট খুলুন')}
              </button>
            </div>
          </form>
        </div>

        {/* Right: Our Location & Social Links */}
        <div className="glass-card" style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <h2 className="section-title" style={{ marginBottom: '4px' }}>
              <i className="fa-solid fa-map-location-dot" style={{ color: '#34d399' }}></i>{' '}
              {t('Our Location', 'আমাদের অবস্থান')}
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--color-muted)', margin: 0 }}>
              100 Feet Road, Madani Avenue, Notunbazar, Vatara, Dhaka 1212
            </p>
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

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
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
