import { useState, useEffect } from 'react';
import API from '../api/client';
import { DEFAULT_SERVICE_OFFERS } from '../data/catalogueFallback';
import { useLanguage } from '../context/LanguageContext';
import FullPageAutomotiveBackground from '../components/FullPageAutomotiveBackground';

const OFFERS_BG_MEDIA = [
  { videoSrc: '/videos/offers-bg-1.mp4', posterSrc: '/posters/offers-bg-1.jpg' },
];

const OFFERS_DARK_OVERLAY = 'linear-gradient(180deg, rgba(5, 8, 16, 0.72) 0%, rgba(7, 11, 22, 0.76) 50%, rgba(4, 7, 14, 0.86) 100%)';

const BASE_IMG = 'https://speedautocarebd.com/assets/images/garage_views';

const OFFER_IMAGES = {
  offer_hybrid_battery: `${BASE_IMG}/hybrid_battery_service.jpeg`,
  offer_hybrid_diag: `${BASE_IMG}/fixing_battery_pack_with_machine_view.jpeg`,
  offer_brake_booster: `${BASE_IMG}/electronic_brake_actuator_assembly.jpeg`,
  offer_seasonal_care: `${BASE_IMG}/front_view_of_garage_main.jpeg`,
};

const darkCardStyle = {
  background: 'rgba(15, 23, 42, 0.90)',
  border: '1px solid rgba(217, 164, 65, 0.35)',
  color: '#F8FAFC',
};

export const OffersPage = ({ onNavigate, onBookService }) => {
  const { lang, t } = useLanguage();
  const [offers, setOffers] = useState(DEFAULT_SERVICE_OFFERS);

  useEffect(() => {
    API.get('/catalogue/offers')
      .then((res) => {
        if (Array.isArray(res) && res.length) {
          setOffers(res);
        }
      })
      .catch(() => {});
  }, []);

  const handleBookOffer = (offer) => {
    if (onBookService) {
      onBookService(offer.serviceId, offer.categoryId, 'Sedan / Hatchback');
    } else {
      onNavigate('/');
    }
  };

  return (
    <div className="container offers-page-with-rails" style={{ paddingBottom: '70px', paddingTop: '20px', position: 'relative' }}>
      <FullPageAutomotiveBackground mediaItems={OFFERS_BG_MEDIA} overlayBackground={OFFERS_DARK_OVERLAY} />

      {/* Left Side Promo Cards (41% TK + Green Special Discount Video) */}
      <aside className="offers-side-rail left-rail" aria-hidden="true">
        <div className="offers-side-card">
          <img
            src="/posters/offers-card-1.jpg"
            alt="Up to 41% Off Recommended Retail Price (TK)"
            style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
          />
          <div className="parts-side-video-label">Up to 41% Off (TK)</div>
        </div>
        <div className="offers-side-card">
          <video
            src="/videos/offers-card-3.mp4"
            poster="/posters/offers-card-3.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            style={{ width: '100%', aspectRatio: '9 / 14', display: 'block', objectFit: 'cover' }}
          />
          <div className="parts-side-video-label">Special Discount</div>
        </div>
      </aside>

      {/* Right Side Luxury Auto Service Card (Tall Featured Size) */}
      <aside className="offers-side-rail right-rail" aria-hidden="true">
        <div className="offers-side-card offers-side-card-tall">
          <video
            src="/videos/offers-card-2.mp4"
            poster="/posters/offers-card-2.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            style={{ width: '100%', flex: 1, minHeight: 0, display: 'block', objectFit: 'cover' }}
          />
          <div className="parts-side-video-label">Luxury Auto Service</div>
        </div>
      </aside>

      <div className="glass-card" style={{ ...darkCardStyle, marginBottom: '24px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#F2B84B', fontWeight: 700, marginBottom: '6px' }}>
              <i className="fa-solid fa-gift"></i> {t('Special Workshop Packages', 'বিশেষ ওয়ার্কশপ প্যাকেজ')}
            </div>
            <h1 style={{ margin: 0, color: '#F8FAFC' }}>
              {t('Current', 'চলমান')} <span style={{ color: '#F2B84B' }}>{t('Offers & Packages', 'অফার ও প্যাকেজ')}</span>
            </h1>
            <p style={{ color: '#CBD5E1', fontSize: '0.9rem', marginTop: '6px', maxWidth: '640px', marginBottom: 0 }}>
              {t(
                'Curated hybrid battery, diagnostics, brake booster, and seasonal maintenance packages with transparent pricing and warranty.',
                'হাইব্রিড ব্যাটারি, ডায়াগনোসিস, ব্রেক বুস্টার ও সিজনাল মেইনটেন্যান্স প্যাকেজ—লিখিত ওয়ারেন্টি ও স্বচ্ছ মূল্যে।'
              )}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={() => onNavigate('/services')}>
              <i className="fa-solid fa-tags"></i> {t('View All Services', 'সব সার্ভিস দেখুন')}
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('/')}>
              <i className="fa-solid fa-gauge-high"></i> {t('Dashboard', 'ড্যাশবোর্ড')}
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '20px' }}>
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="glass-card"
            style={{
              ...darkCardStyle,
              padding: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
                <img
                  src={OFFER_IMAGES[offer.id] || `${BASE_IMG}/lifted_cars_pic_1.jpeg`}
                  alt={offer.title}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <span
                  className="badge badge-confirmed"
                  style={{ position: 'absolute', top: '12px', left: '12px', fontSize: '0.72rem' }}
                >
                  {offer.badge}
                </span>
              </div>
              <div style={{ padding: '18px' }}>
                <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', color: '#F8FAFC' }}>
                  {lang === 'bn' && offer.titleBn ? offer.titleBn : offer.title}
                </h3>
                <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: '#CBD5E1', lineHeight: 1.5 }}>
                  {lang === 'bn' && offer.subtitleBn ? offer.subtitleBn : offer.subtitle}
                </p>
                <div style={{ fontSize: '0.8rem', color: '#F2B84B', fontWeight: 600 }}>
                  <i className="fa-solid fa-check-circle" style={{ marginRight: '6px' }}></i>
                  {offer.highlight}
                </div>
              </div>
            </div>

            <div style={{ padding: '0 18px 18px', display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => handleBookOffer(offer)}
              >
                <i className="fa-solid fa-calendar-check"></i> {t('Book Package', 'প্যাকেজ বুক করুন')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OffersPage;
