import { useState, useEffect } from 'react';
import API from '../api/client';
import { DEFAULT_SERVICE_OFFERS } from '../data/catalogueFallback';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { compressImageToDataUrl } from '../utils/imageUpload';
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
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [offers, setOffers] = useState(DEFAULT_SERVICE_OFFERS);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingOfferId, setEditingOfferId] = useState(null);
  const [savingOffer, setSavingOffer] = useState(false);
  const [editorError, setEditorError] = useState('');
  const [offerForm, setOfferForm] = useState({
    title: '',
    badge: 'Special Offer',
    subtitle: '',
    highlight: '',
    imageUrl: '',
    serviceId: 'hybrid_battery_service',
    categoryId: 'hybrid_ev',
  });

  const refreshOffers = () => {
    API.get('/catalogue/offers')
      .then((res) => {
        if (Array.isArray(res) && res.length) {
          setOffers(res);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshOffers();
  }, []);

  const openAddOfferModal = () => {
    setEditingOfferId(null);
    setEditorError('');
    setOfferForm({
      title: '',
      badge: 'Special Offer',
      subtitle: '',
      highlight: '',
      imageUrl: '',
      serviceId: 'hybrid_battery_service',
      categoryId: 'hybrid_ev',
    });
    setEditorOpen(true);
  };

  const openEditOfferModal = (offer) => {
    setEditingOfferId(offer.id);
    setEditorError('');
    setOfferForm({
      title: offer.title || '',
      badge: offer.badge || 'Special Offer',
      subtitle: offer.subtitle || '',
      highlight: offer.highlight || '',
      imageUrl: offer.imageUrl || OFFER_IMAGES[offer.id] || `${BASE_IMG}/lifted_cars_pic_1.jpeg`,
      serviceId: offer.serviceId || 'hybrid_battery_service',
      categoryId: offer.categoryId || 'hybrid_ev',
    });
    setEditorOpen(true);
  };

  const handleOfferPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 960, 0.82);
      setOfferForm((p) => ({ ...p, imageUrl: dataUrl }));
      setEditorError('');
    } catch (err) {
      setEditorError(err.message || 'Could not process image');
    }
  };

  const handleSaveOffer = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!offerForm.title.trim()) {
      setEditorError('Offer title is required.');
      return;
    }
    setSavingOffer(true);
    setEditorError('');
    try {
      const payload = {
        title: offerForm.title.trim(),
        badge: offerForm.badge.trim() || 'Special Offer',
        subtitle: offerForm.subtitle.trim(),
        highlight: offerForm.highlight.trim(),
        imageUrl: offerForm.imageUrl.trim(),
        serviceId: offerForm.serviceId,
        categoryId: offerForm.categoryId,
      };
      if (editingOfferId) {
        await API.put(`/catalogue/offers/${editingOfferId}`, payload);
      } else {
        await API.post('/catalogue/offers', payload);
      }
      refreshOffers();
      setEditorOpen(false);
    } catch (err) {
      setEditorError(err.message || 'Failed to save offer');
    } finally {
      setSavingOffer(false);
    }
  };

  const handleBookOffer = (offer) => {
    if (onBookService) {
      onBookService(offer.serviceId, offer.categoryId, 'Sedan / Hatchback');
    } else {
      onNavigate('/');
    }
  };

  return (
    <div className="container offers-page-with-rails" style={{ paddingBottom: '24px', paddingTop: '20px', position: 'relative' }}>
      <FullPageAutomotiveBackground mediaItems={OFFERS_BG_MEDIA} overlayBackground={OFFERS_DARK_OVERLAY} />

      {/* Left Side Promo Card (Green Special Discount Video) */}
      <aside className="offers-side-rail left-rail" aria-hidden="true">
        <div className="offers-side-card">
          <video
            src="/videos/offers-card-3.mp4"
            poster="/posters/offers-card-3.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            style={{ width: '100%', aspectRatio: '9 / 14', display: 'block', objectFit: 'cover' }}
          />
          <div className="parts-side-video-label">Special Discount</div>
        </div>
      </aside>

      {/* Right Side Promo Card (Cropped 41% Off TK Video) */}
      <aside className="offers-side-rail right-rail" aria-hidden="true">
        <div className="offers-side-card">
          <video
            src="/videos/offers-card-1.mp4"
            poster="/posters/offers-card-1.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            style={{ width: '100%', aspectRatio: '720 / 578', display: 'block', objectFit: 'cover' }}
          />
          <div className="parts-side-video-label">Up to 41% Off (TK)</div>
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
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={openAddOfferModal}>
                <i className="fa-solid fa-plus"></i> {t('Add Offer', 'অফার যোগ করুন')}
              </button>
            )}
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
                  src={offer.imageUrl || OFFER_IMAGES[offer.id] || `${BASE_IMG}/lifted_cars_pic_1.jpeg`}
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
                style={{ flex: 1 }}
              >
                <i className="fa-solid fa-calendar-check"></i> {t('Book Package', 'প্যাকেজ বুক করুন')}
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => openEditOfferModal(offer)}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  <i className="fa-solid fa-pen-to-square"></i> {t('Edit', 'এডিট')}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Admin-Only Offer Add/Edit Modal */}
      {isAdmin && (
        <Modal
          isOpen={editorOpen}
          onClose={() => setEditorOpen(false)}
          title={editingOfferId ? 'Edit Offer Card (System Admin)' : 'Add New Offer Card (System Admin)'}
        >
          <form onSubmit={handleSaveOffer} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {editorError && (
              <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', fontSize: '0.82rem' }}>
                {editorError}
              </div>
            )}
            <div className="form-group">
              <label>Offer Title *</label>
              <input
                type="text"
                className="form-control"
                value={offerForm.title}
                onChange={(e) => setOfferForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label>Badge Label (e.g. 20% OFF / Package Deal)</label>
              <input
                type="text"
                className="form-control"
                value={offerForm.badge}
                onChange={(e) => setOfferForm((p) => ({ ...p, badge: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Description / Subtitle</label>
              <textarea
                rows={2}
                className="form-control"
                value={offerForm.subtitle}
                onChange={(e) => setOfferForm((p) => ({ ...p, subtitle: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Highlight / Offer Benefit</label>
              <input
                type="text"
                className="form-control"
                value={offerForm.highlight}
                onChange={(e) => setOfferForm((p) => ({ ...p, highlight: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Upload Offer Photo</label>
              <input type="file" accept="image/*" className="form-control" onChange={handleOfferPhotoUpload} />
              <input
                type="text"
                className="form-control"
                style={{ marginTop: '6px' }}
                placeholder="Or paste image URL"
                value={offerForm.imageUrl}
                onChange={(e) => setOfferForm((p) => ({ ...p, imageUrl: e.target.value }))}
              />
              {offerForm.imageUrl && (
                <img
                  src={offerForm.imageUrl}
                  alt="Preview"
                  style={{ marginTop: '8px', width: '100%', height: '120px', objectFit: 'contain', background: '#050811', borderRadius: '8px' }}
                />
              )}
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={savingOffer}>
              {savingOffer ? 'Saving...' : editingOfferId ? 'Save Changes' : 'Add Offer Card'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default OffersPage;
