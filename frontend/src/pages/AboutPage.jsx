import { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import Modal from '../components/Modal';

const BASE_IMG = 'https://speedautocarebd.com/assets/images/garage_views';

const FROSTED_MAIN_CARD = {
  background: 'rgba(13, 18, 28, 0.82)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  border: '1px solid rgba(224, 174, 75, 0.65)',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
  borderRadius: '14px',
  color: '#F8FAFC',
};

const FROSTED_SUB_CARD = {
  background: 'rgba(255, 255, 255, 0.035)',
  backdropFilter: 'none',
  WebkitBackdropFilter: 'none',
  border: '0.5px solid rgba(255, 255, 255, 0.14)',
  boxShadow: 'none',
  borderRadius: '12px',
  color: '#F8FAFC',
};

export const AboutPage = ({ onNavigate }) => {
  const { t } = useLanguage();
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    document.body.classList.add('has-dashboard-video');
    return () => {
      document.body.classList.remove('has-dashboard-video');
    };
  }, []);

  const WORKSHOP_SHOWCASE = [
    { title: 'Storefront Bay', subtitle: '100 Feet, Notunbazar', src: `${BASE_IMG}/front_view_of_garage_main.jpeg` },
    { title: 'Hydraulic Lifters', subtitle: 'Two-Post Service Bays', src: `${BASE_IMG}/lifted_cars_pic_1.jpeg` },
    { title: 'Hybrid Battery Lab', subtitle: 'Diagnostics & Cell Care', src: `${BASE_IMG}/hybrid_battery_service.jpeg` },
    { title: 'Paint & Wheel Bay', subtitle: 'Booth & Digital Balancer', src: `${BASE_IMG}/paint_booth_pic.jpeg` },
  ];

  const STATS = [
    { value: '9+', label: t('Years of Experience', 'বছরের অভিজ্ঞতা') },
    { value: '20K+', label: t('Cars Serviced', 'গাড়ি সার্ভিস') },
    { value: '35+', label: t('Service Categories', 'সার্ভিস ক্যাটাগরি') },
    { value: '14K+', label: t('Happy Clients', 'সন্তুষ্ট গ্রাহক') },
  ];

  const BENTO_ITEMS = [
    {
      num: '01',
      icon: 'fa-bullseye',
      title: t('Our Aim', 'আমাদের লক্ষ্য'),
      desc: 'Deliver a consistently high standard of service and, wherever possible, exceed what our customers expect from a Dhaka workshop.',
      cta: 'Explore services',
      onCta: () => onNavigate('/services'),
    },
    {
      num: '02',
      icon: 'fa-eye',
      title: t('Our Vision', 'আমাদের ভিশন'),
      desc: 'To be Bangladesh’s market leader in hybrid and electric vehicle service — solving every kind of vehicle problem under one roof.',
      cta: 'Inside our workshop',
      onCta: () => onNavigate('/gallery'),
    },
    {
      num: '03',
      icon: 'fa-handshake',
      title: t('Our Mission', 'আমাদের মিশন'),
      desc: 'Keep people moving, without disruption. Reliable, hassle-free service — with warranties, manufacturer-spec parts, and honest pricing.',
      cta: 'Genuine parts',
      onCta: () => onNavigate('/parts'),
    },
    {
      num: '04',
      icon: 'fa-bolt',
      title: t('Hybrid & EV Mastery', 'হাইব্রিড ও ইভি দক্ষতা'),
      desc: 'Advanced capabilities for Toyota, Honda, Lexus, Nissan & Mazda — hybrid battery refurbishment, inverter cooling, and ABS brake boosters.',
      cta: 'View packages',
      onCta: () => onNavigate('/offers'),
    },
    {
      num: '05',
      icon: 'fa-screwdriver-wrench',
      title: t('Dealer-Level Facility', 'ডিলার-লেভেল ওয়ার্কশপ'),
      desc: 'Purpose-built bay on Madani Avenue equipped with two-post hydraulic lifters, a full denting & painting booth, digital wheel balancer, and scanners.',
      cta: 'View gallery',
      onCta: () => onNavigate('/gallery'),
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#070b14', paddingBottom: '70px', paddingTop: '24px' }}>
      <div className="container about-editorial-shell">
        <div className="about-editorial-stack">
          {/* 1. Frosted Glass Hero Showcase */}
          <section className="about-hero-panel" style={FROSTED_MAIN_CARD}>
            <div className="about-hero-left">
              <div className="about-hero-eyebrow" style={{ color: '#E0AE4B' }}>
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
              </div>
            </div>

            <div className="about-hero-center">
              <div
                className="about-founder-portrait-wrap"
                style={{ border: '1px solid rgba(255, 255, 255, 0.10)', background: 'rgba(255, 255, 255, 0.05)' }}
                onClick={() => setSelectedPhoto({ src: `${BASE_IMG}/owner_pic.jpeg`, caption: 'Md Delour Hossen Nion — Founder & CEO, Speed Auto Care' })}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedPhoto({ src: `${BASE_IMG}/owner_pic.jpeg`, caption: 'Md Delour Hossen Nion — Founder & CEO, Speed Auto Care' })}
              >
                <img
                  src={`${BASE_IMG}/owner_pic.jpeg`}
                  alt="Md Delour Hossen Nion — Founder & CEO of Speed Auto Care"
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  className="about-founder-portrait"
                  style={{ background: 'rgba(255, 255, 255, 0.05)' }}
                />
                <div className="about-portrait-tag">
                  <strong>Md Delour Hossen Nion</strong>
                  <span>Founder &amp; CEO</span>
                </div>
              </div>
            </div>

            <div className="about-hero-right">
              <div className="about-clients-pill" style={FROSTED_SUB_CARD}>
                <div className="about-mini-avatars">
                  <img src={`${BASE_IMG}/team_members_group_pic.jpeg`} alt="Speed Auto Care Team" />
                  <span className="about-mini-count">14K+</span>
                </div>
                <div>
                  <strong>14,000+</strong>
                  <span>{t('Happy Clients', 'সন্তুষ্ট গ্রাহক')}</span>
                </div>
              </div>

              <div
                className="about-featured-card"
                style={{ ...FROSTED_SUB_CARD, cursor: 'pointer', padding: '14px' }}
                onClick={() => onNavigate('/gallery')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onNavigate('/gallery')}
              >
                <div className="about-featured-label" style={{ color: '#E0AE4B' }}>
                  Featured Workshop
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
              </div>
            </div>
          </section>

          {/* 2. Frosted Glass Stats Strip */}
          <section style={{ ...FROSTED_MAIN_CARD, padding: '22px 24px' }}>
            <div className="about-stats-strip-head">
              <span>{t('What we’ve done since 2017', '২০১৭ সাল থেকে আমাদের অর্জন')}</span>
              <span className="about-stats-sub">{t('A quick snapshot of our track record', 'আমাদের সেবার সংক্ষিপ্ত পরিসংখ্যান')}</span>
            </div>
            <div className="about-stats-strip-grid">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    ...FROSTED_SUB_CARD,
                    padding: '18px 16px',
                  }}
                >
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#E0AE4B', lineHeight: 1.1 }}>
                    {stat.value}
                  </div>
                  <div className="about-strip-label" style={{ marginTop: '6px' }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Who We Are — Simple Dark & Yellow Cards */}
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
              {BENTO_ITEMS.map((card) => (
                <div
                  key={card.num}
                  className="about-bento-card"
                  style={{ ...FROSTED_MAIN_CARD, padding: '22px' }}
                >
                  <div style={{ marginBottom: '12px' }}>
                    <span
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: 'rgba(224, 174, 75, 0.14)',
                        border: '1px solid rgba(224, 174, 75, 0.30)',
                        color: '#E0AE4B',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.95rem',
                      }}
                    >
                      <i className={`fa-solid ${card.icon}`}></i>
                    </span>
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                  <span
                    className="about-bento-link"
                    style={{ color: '#E0AE4B', cursor: 'pointer' }}
                    onClick={card.onCta}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && card.onCta()}
                  >
                    {card.cta} <i className="fa-solid fa-arrow-right"></i>
                  </span>
                </div>
              ))}

              {/* 6th Frosted Glass Quote Card with Warm Gold Accent */}
              <div
                className="about-bento-quote-card"
                style={{
                  ...FROSTED_MAIN_CARD,
                  color: '#E5E7EB',
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ fontSize: '1.8rem', fontWeight: 900, lineHeight: 1, color: '#E0AE4B' }}>“</div>
                <p style={{ fontWeight: 600, fontSize: '0.96rem', lineHeight: 1.55, margin: '10px 0', color: '#E5E7EB' }}>
                  Customer satisfaction, transparency, and honest service are at the core of everything we do at Speed Auto Care.
                </p>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#E0AE4B' }}>— Md Delour Hossen Nion, Founder &amp; CEO</div>
              </div>
            </div>
          </section>

          {/* 4. Our Workshop in 100 Feet, Notunbazar, Dhaka */}
          <section className="about-workshop-section" style={{ ...FROSTED_MAIN_CARD, padding: '24px' }}>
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
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => onNavigate('/gallery')}>
                {t('Open Gallery', 'গ্যালারি দেখুন')} <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>

            <div className="about-storefront-duo">
              {[
                { src: `${BASE_IMG}/front_view_of_garage_main.jpeg`, caption: 'Speed Auto Care storefront on Madani Avenue, 100 Feet, Notunbazar, Dhaka' },
                { src: `${BASE_IMG}/front_view_of_garage_from_side_angle.jpeg`, caption: 'Side-angle view of the Speed Auto Care workshop' },
              ].map((img) => (
                <div
                  key={img.src}
                  className="about-storefront-card"
                  style={{ ...FROSTED_SUB_CARD, overflow: 'hidden', cursor: 'pointer' }}
                  onClick={() => setSelectedPhoto(img)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedPhoto(img)}
                >
                  <div className="about-photo-frame about-photo-frame-duo">
                    <img src={img.src} alt={img.caption} loading="lazy" />
                  </div>
                  <div className="about-storefront-caption">{img.caption}</div>
                </div>
              ))}
            </div>

            <div className="about-showcase-strip">
              {WORKSHOP_SHOWCASE.map((item) => (
                <div
                  key={item.title}
                  className="about-showcase-card"
                  style={{ ...FROSTED_SUB_CARD, overflow: 'hidden', cursor: 'pointer' }}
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
                </div>
              ))}
            </div>
          </section>

          {/* 5. Meet the Team — Full 3-Paragraph Founder Message + Team Group Photo */}
          <section className="about-team-section" style={{ ...FROSTED_MAIN_CARD, padding: '24px' }}>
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

            <div className="about-founder-full-card" style={FROSTED_SUB_CARD}>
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
                <i className="fa-solid fa-users" style={{ color: '#E0AE4B' }}></i>
                <span>The Speed Auto Care Team — House #2542, 100 Feet Road, Madani Avenue, Notunbazar, Dhaka</span>
              </div>
            </div>
          </section>

          {/* 6. Ready to Book CTA + Contact & Footer Card */}
          <section className="about-cta-footer" style={{ ...FROSTED_MAIN_CARD, padding: '24px' }}>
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
                <div className="about-footer-brand" style={{ color: '#E0AE4B' }}>SPEED AUTO CARE</div>
                <p className="about-footer-text">
                  Hybrid &amp; electric vehicle specialist workshop in 100 Feet, Notunbazar, Dhaka. Dealer-level diagnosis, genuine parts, honest pricing — since 2017.
                </p>
              </div>

              <div>
                <div className="about-footer-head" style={{ color: '#E0AE4B' }}>QUICK LINKS</div>
                <div className="about-footer-links">
                  <button type="button" onClick={() => onNavigate('/')}>Home</button>
                  <button type="button" onClick={() => onNavigate('/services')}>Services &amp; Pricing</button>
                  <button type="button" onClick={() => onNavigate('/offers')}>Offers &amp; Packages</button>
                  <button type="button" onClick={() => onNavigate('/parts')}>Parts Inventory</button>
                  <button type="button" onClick={() => onNavigate('/gallery')}>Gallery</button>
                </div>
              </div>

              <div>
                <div className="about-footer-head" style={{ color: '#E0AE4B' }}>CONTACT US</div>
                <div className="about-footer-contact">
                  <div><i className="fa-solid fa-location-dot"></i> House No # 2542, 100 Feet Road, Madani Avenue, Notunbazar, Vatara, Dhaka-1212</div>
                  <div><i className="fa-solid fa-phone"></i> <a href="tel:+8801316992803">+880 1316-992803</a></div>
                  <div><i className="fa-solid fa-envelope"></i> <a href="mailto:speedautocare.sac@gmail.com">speedautocare.sac@gmail.com</a></div>
                  <div><i className="fa-regular fa-clock"></i> Every day, 9:00 AM – 7:00 PM</div>
                </div>
              </div>
            </div>

            <div className="about-footer-bottom">
              © 2017–2026 Speed Auto Care. All rights reserved.
            </div>
          </section>
        </div>
      </div>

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
