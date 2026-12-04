import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import API from '../api/client';
import Modal from '../components/Modal';
import { compressImageToDataUrl } from '../utils/imageUpload';
import FullPageAutomotiveBackground from '../components/FullPageAutomotiveBackground';

/**
 * Interactive Slide-to-WhatsApp pill button matching the glossy green slider reference.
 */
const WhatsAppSliderButton = ({ href = 'https://wa.me/8801316992803', label = 'Slide for WhatsApp' }) => {
  const trackRef = useRef(null);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const startXRef = useRef(0);

  const getMaxDrag = () => {
    const track = trackRef.current;
    return track ? Math.max(track.clientWidth - 46, 120) : 185;
  };

  const triggerWhatsApp = () => {
    setUnlocked(true);
    window.open(href, '_blank', 'noopener,noreferrer');
    setTimeout(() => {
      setDragX(0);
      setUnlocked(false);
    }, 900);
  };

  const handlePointerDown = (e) => {
    if (unlocked) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    startXRef.current = e.clientX - dragX;
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || unlocked) return;
    const max = getMaxDrag();
    const next = Math.max(0, Math.min(e.clientX - startXRef.current, max));
    setDragX(next);
    if (next >= max * 0.9) {
      setIsDragging(false);
      setDragX(max);
      triggerWhatsApp();
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const max = getMaxDrag();
    if (dragX >= max * 0.9) {
      setDragX(max);
      triggerWhatsApp();
    } else {
      // Snap back if not dragged all the way to the end (clicking alone does nothing)
      setDragX(0);
    }
  };

  const progress = Math.min(dragX / getMaxDrag(), 1);

  return (
    <div
      ref={trackRef}
      className={`wa-interactive-slider ${isDragging ? 'is-dragging' : ''} ${unlocked ? 'is-unlocked' : ''}`}
      aria-label={label}
    >
      <div
        className="wa-interactive-orb"
        style={{ transform: `translateX(${dragX}px)` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <i className="fa-brands fa-whatsapp"></i>
      </div>
      <span className="wa-interactive-text" style={{ opacity: Math.max(0, 1 - progress * 1.5) }}>
        {unlocked ? 'Opening WhatsApp...' : label} <i className="fa-solid fa-angles-right"></i>
      </span>
    </div>
  );
};

const PARTS_BG_MEDIA = [
  { videoSrc: '/videos/parts-bg-1.mp4', posterSrc: '/posters/parts-bg-1.jpg' },
];

const PARTS_DARK_OVERLAY = 'linear-gradient(180deg, rgba(5, 8, 16, 0.72) 0%, rgba(7, 11, 22, 0.76) 50%, rgba(4, 7, 14, 0.86) 100%)';

const LEFT_SIDE_VIDEOS = [
  { videoSrc: '/videos/parts-card-1.mp4', posterSrc: '/posters/parts-card-1.jpg', label: 'Turbocharger' },
  { videoSrc: '/videos/parts-card-2.mp4', posterSrc: '/posters/parts-card-2.jpg', label: 'Bilstein Suspension' },
  { videoSrc: '/videos/parts-card-3.mp4', posterSrc: '/posters/parts-card-3.jpg', label: 'Coilover Shock' },
  { videoSrc: '/videos/parts-card-4.mp4', posterSrc: '/posters/parts-card-4.jpg', label: 'Disc Brake & Hub Assembly' },
];

const RIGHT_SIDE_VIDEOS = [
  { videoSrc: '/videos/parts-card-5.mp4', posterSrc: '/posters/parts-card-5.jpg', label: 'K&N Engine Oil' },
  { videoSrc: '/videos/parts-card-6.mp4', posterSrc: '/posters/parts-card-6.jpg', label: 'Performance Tyres' },
  { videoSrc: '/videos/parts-card-7.mp4', posterSrc: '/posters/parts-card-7.jpg', label: 'Forged Alloy Rim' },
  { videoSrc: '/videos/parts-card-8.mp4', posterSrc: '/posters/parts-card-8.jpg', label: 'Strut Damper' },
];

const BASE_IMG = 'https://speedautocarebd.com/assets/images/garage_views';

const PARTS_CATALOGUE = [
  {
    id: 'hybrid_battery_pack',
    title: 'Hybrid Battery Pack',
    titleBn: 'হাইব্রিড ব্যাটারি প্যাক',
    condition: 'Genuine',
    category: 'Hybrid Powertrain',
    popularity: 1,
    addedOrder: 4,
    description: 'Genuine hybrid battery for Toyota Aqua, Prius, Axio and similar models.',
    descriptionBn: 'টয়োটা একুয়া, প্রিয়াস, এক্সিও এবং সমজাতীয় মডেলের জন্য জেনুইন হাইব্রিড ব্যাটারি।',
    image: `${BASE_IMG}/hybrid_car_battery_pack.jpeg`,
    alt: 'Hybrid battery pack handled by Speed Auto Care technicians',
    waUrl: 'https://wa.me/8801316992803?text=Hi%20Speed%20Auto%20Care%2C%20I%27m%20looking%20for%20a%20hybrid%20battery%20pack.',
    serviceId: 'hybrid_battery_service',
    categoryId: 'hybrid_ev',
  },
  {
    id: 'brake_booster',
    title: 'Brake Booster (Reconditioned)',
    titleBn: 'ব্রেক বুস্টার (রিকন্ডিশন্ড)',
    condition: 'Reconditioned',
    category: 'Brake Systems',
    popularity: 2,
    addedOrder: 3,
    description: 'Tested reconditioned brake booster assemblies for Toyota, Honda and Nissan hybrid models.',
    descriptionBn: 'টয়োটা, হোন্ডা ও নিসান হাইব্রিড মডেলের জন্য পরীক্ষিত রিকন্ডিশন্ড ব্রেক বুস্টার অ্যাসেম্বলি।',
    image: `${BASE_IMG}/electronic_brake_actuator_assembly.jpeg`,
    alt: 'Reconditioned electronic brake actuator and booster assembly',
    waUrl: 'https://wa.me/8801316992803?text=Hi%20Speed%20Auto%20Care%2C%20I%27m%20looking%20for%20a%20brake%20booster.',
    serviceId: 'hybrid_brake_booster',
    categoryId: 'hybrid_ev',
  },
  {
    id: 'hybrid_battery_controller',
    title: 'Hybrid Battery Controller',
    titleBn: 'হাইব্রিড ব্যাটারি কন্ট্রোলার',
    condition: 'Genuine / Tested',
    category: 'Hybrid Powertrain',
    popularity: 3,
    addedOrder: 2,
    description: 'Battery management modules — critical for regulating charging and cell health.',
    descriptionBn: 'চার্জিং এবং সেল হেলথ নিয়ন্ত্রণের জন্য অত্যন্ত গুরুত্বপূর্ণ ব্যাটারি ম্যানেজমেন্ট মডিউল।',
    image: `${BASE_IMG}/fixing_battery_pack_with_machine_view.jpeg`,
    alt: 'Hybrid battery management module mounted on a battery pack',
    waUrl: 'https://wa.me/8801316992803?text=Hi%20Speed%20Auto%20Care%2C%20I%27m%20looking%20for%20a%20hybrid%20battery%20controller.',
    serviceId: 'hybrid_dealer_diagnosis',
    categoryId: 'hybrid_ev',
  },
  {
    id: 'hybrid_inverter',
    title: 'Hybrid Inverter',
    titleBn: 'হাইব্রিড ইনভার্টার',
    condition: 'Tested & Warrantied',
    category: 'Hybrid Powertrain',
    popularity: 4,
    addedOrder: 1,
    description: 'High-voltage inverters for hybrid powertrains — tested and warrantied.',
    descriptionBn: 'হাইব্রিড পাওয়ারট্রেনের জন্য হাই-ভোল্টেজ ইনভার্টার — পরীক্ষিত এবং ওয়ারেন্টিযুক্ত।',
    image: `${BASE_IMG}/fixing_battery_pack_view.jpeg`,
    alt: 'Hybrid inverter being tested by Speed Auto Care technicians',
    waUrl: 'https://wa.me/8801316992803?text=Hi%20Speed%20Auto%20Care%2C%20I%27m%20looking%20for%20a%20hybrid%20inverter.',
    serviceId: 'hybrid_dealer_diagnosis',
    categoryId: 'hybrid_ev',
  },
];

const darkCardStyle = {
  background: 'rgba(15, 23, 42, 0.90)',
  border: '1px solid rgba(217, 164, 65, 0.35)',
  color: '#F8FAFC',
};

export const PartsPage = ({ onNavigate, onBookService }) => {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [parts, setParts] = useState(PARTS_CATALOGUE);
  const [sortBy, setSortBy] = useState('category');
  const [searchQuery, setSearchQuery] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingPartId, setEditingPartId] = useState(null);
  const [savingPart, setSavingPart] = useState(false);
  const [editorError, setEditorError] = useState('');
  const [partForm, setPartForm] = useState({
    name: '',
    category: 'Hybrid Powertrain',
    condition: 'Genuine',
    description: '',
    priceDisplay: '',
    imageUrl: '',
  });

  const normalizePart = (p, idx) => ({
    ...p,
    title: p.title || p.name || 'Part',
    image: p.image || p.imageUrl || '/posters/parts-card-1.jpg',
    alt: p.alt || p.title || p.name || 'Part',
    waUrl: p.waUrl || `https://wa.me/8801316992803?text=${encodeURIComponent(`Hi Speed Auto Care, I want to inquire about ${p.title || p.name}.`)}`,
    popularity: p.popularity ?? idx + 1,
    addedOrder: p.addedOrder ?? idx + 1,
  });

  const refreshParts = () => {
    API.get('/catalogue/parts')
      .then((res) => {
        if (Array.isArray(res) && res.length) {
          setParts(res.map(normalizePart));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshParts();
  }, []);

  const openAddPartModal = () => {
    setEditingPartId(null);
    setEditorError('');
    setPartForm({
      name: '',
      category: 'Hybrid Powertrain',
      condition: 'Genuine',
      description: '',
      priceDisplay: '',
      imageUrl: '',
    });
    setEditorOpen(true);
  };

  const openEditPartModal = (part) => {
    setEditingPartId(part.id);
    setEditorError('');
    setPartForm({
      name: part.title || part.name || '',
      category: part.category || 'Hybrid Powertrain',
      condition: part.condition || 'Genuine',
      description: part.description || '',
      priceDisplay: part.priceDisplay || '',
      imageUrl: part.imageUrl || part.image || '',
    });
    setEditorOpen(true);
  };

  const handlePartPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 960, 0.82);
      setPartForm((p) => ({ ...p, imageUrl: dataUrl }));
      setEditorError('');
    } catch (err) {
      setEditorError(err.message || 'Could not process image');
    }
  };

  const handleSavePart = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!partForm.name.trim()) {
      setEditorError('Part name is required.');
      return;
    }
    setSavingPart(true);
    setEditorError('');
    try {
      const payload = {
        name: partForm.name.trim(),
        title: partForm.name.trim(),
        category: partForm.category.trim() || 'General Parts',
        condition: partForm.condition.trim() || 'Genuine',
        description: partForm.description.trim(),
        priceDisplay: partForm.priceDisplay.trim(),
        imageUrl: partForm.imageUrl.trim(),
        image: partForm.imageUrl.trim(),
      };
      if (editingPartId) {
        await API.put(`/catalogue/parts/${editingPartId}`, payload);
      } else {
        await API.post('/catalogue/parts', payload);
      }
      refreshParts();
      setEditorOpen(false);
    } catch (err) {
      setEditorError(err.message || 'Failed to save part');
    } finally {
      setSavingPart(false);
    }
  };

  const filteredParts = parts.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }).sort((a, b) => {
    if (sortBy === 'requested') return a.popularity - b.popularity;
    if (sortBy === 'recent') return a.addedOrder - b.addedOrder;
    return a.category.localeCompare(b.category);
  });

  return (
    <div className="container parts-page-with-rails" style={{ paddingBottom: '0px', paddingTop: '16px', position: 'relative' }}>
      <FullPageAutomotiveBackground mediaItems={PARTS_BG_MEDIA} overlayBackground={PARTS_DARK_OVERLAY} />

      {/* Left Side 4 HD Looping Video Cards */}
      <aside className="parts-side-video-rail left-rail" aria-hidden="true">
        {LEFT_SIDE_VIDEOS.map((vid) => (
          <div key={vid.videoSrc} className="parts-side-video-card">
            <div className="parts-side-video-media">
              <video
                src={vid.videoSrc}
                poster={vid.posterSrc}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />
            </div>
            <div className="parts-side-video-label">{vid.label}</div>
          </div>
        ))}
      </aside>

      {/* Right Side 4 HD Looping Video Cards */}
      <aside className="parts-side-video-rail right-rail" aria-hidden="true">
        {RIGHT_SIDE_VIDEOS.map((vid) => (
          <div key={vid.videoSrc} className="parts-side-video-card">
            <div className="parts-side-video-media">
              <video
                src={vid.videoSrc}
                poster={vid.posterSrc}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />
            </div>
            <div className="parts-side-video-label">{vid.label}</div>
          </div>
        ))}
      </aside>

      {/* Header Banner */}
      <div className="glass-card" style={{ ...darkCardStyle, marginBottom: '20px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#F2B84B', fontWeight: 700, marginBottom: '6px' }}>
              <i className="fa-solid fa-gears"></i> {t('Notunbazar Workshop Inventory', 'নতুনবাজার ওয়ার্কশপ ইনভেন্টরি')}
            </div>
            <h1 style={{ margin: 0, color: '#F8FAFC' }}>
              {t('Genuine &', 'জেনুইন ও')} <span style={{ color: '#F2B84B' }}>{t('Reconditioned Parts', 'রিকন্ডিশন্ড পার্টস')}</span>
            </h1>
            <p style={{ color: '#CBD5E1', fontSize: '0.9rem', marginTop: '6px', maxWidth: '640px', marginBottom: 0 }}>
              {t(
                'Hybrid batteries, brake boosters, ECUs and more — in stock at our Notunbazar workshop.',
                'হাইব্রিড ব্যাটারি, ব্রেক বুস্টার, ইসিইউ এবং আরও অনেক পার্টস আমাদের নতুনবাজার ওয়ার্কশপে স্টকে রয়েছে।'
              )}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={openAddPartModal}>
                <i className="fa-solid fa-plus"></i> {t('Add Part', 'পার্টস যোগ করুন')}
              </button>
            )}
            <button className="btn btn-secondary" onClick={() => onNavigate('/services')}>
              <i className="fa-solid fa-tags"></i> {t('Services & Pricing', 'সার্ভিস ও মূল্য')}
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('/')}>
              <i className="fa-solid fa-gauge-high"></i> {t('Dashboard', 'ড্যাশবোর্ড')}
            </button>
          </div>
        </div>
      </div>

      {/* Notice Banner */}
      <div className="glass-card" style={{ ...darkCardStyle, marginBottom: '20px', padding: '14px 18px', borderColor: 'rgba(217, 164, 65, 0.45)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.86rem', color: '#E2E8F0', lineHeight: 1.55 }}>
          <i className="fa-solid fa-circle-info" style={{ color: '#F2B84B', marginTop: '3px' }}></i>
          <div>
            Our full catalogue is maintained in-shop — call{' '}
            <a href="tel:+8801316992803" style={{ color: '#F2B84B', fontWeight: 700, textDecoration: 'none' }}>+880 1316-992803</a>{' '}
            or message us on{' '}
            <a href="https://wa.me/8801316992803" target="_blank" rel="noreferrer" style={{ color: '#4ade80', fontWeight: 700, textDecoration: 'none' }}>WhatsApp</a>{' '}
            with your vehicle and the part you need, and we&apos;ll confirm availability and price the same day.
          </div>
        </div>
      </div>

      {/* Search & Sort Toolbar */}
      <div className="glass-card" style={{ ...darkCardStyle, marginBottom: '22px', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}></i>
          <input
            type="text"
            className="form-control"
            placeholder={t('Search parts (e.g. Hybrid Battery, Brake Booster, Inverter)...', 'পার্টস খুঁজুন (যেমন: Hybrid Battery, Brake Booster)...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '36px', background: 'rgba(30, 41, 59, 0.85)', color: '#F8FAFC', border: '1px solid rgba(255,255,255,0.14)' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Sort:</span>
          <select
            aria-label="Sort"
            className="form-control"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ width: 'auto', minWidth: '150px', background: 'rgba(30, 41, 59, 0.85)', color: '#F8FAFC', border: '1px solid rgba(255,255,255,0.14)' }}
          >
            <option value="category">Category</option>
            <option value="requested">Most requested</option>
            <option value="recent">Recently added</option>
          </select>
        </div>
      </div>

      {/* Parts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '20px' }}>
        {filteredParts.map((part) => (
          <div
            key={part.id}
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
              <div style={{ position: 'relative', aspectRatio: '16 / 10', width: '100%', background: '#070b14', overflow: 'hidden', borderBottom: '1px solid rgba(217, 164, 65, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img
                  src={part.image}
                  alt={part.alt}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/posters/parts-card-1.jpg';
                  }}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                />
                <span className="parts-condition-badge" style={{ position: 'absolute', top: '10px', left: '10px' }}>
                  {part.condition}
                </span>
              </div>
              <div style={{ padding: '18px' }}>
                <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#F2B84B', fontWeight: 700, marginBottom: '4px' }}>
                  {part.category}
                </div>
                <h3 style={{ margin: '0 0 8px', fontSize: '1.08rem', color: '#F8FAFC' }}>
                  {lang === 'bn' && part.titleBn ? part.titleBn : part.title}
                </h3>
                {part.priceDisplay && (
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#FACC15', marginBottom: '6px' }}>
                    {String(part.priceDisplay).replace(/৳\s*/g, 'Tk ')}
                  </div>
                )}
                <p style={{ margin: 0, fontSize: '0.84rem', color: '#CBD5E1', lineHeight: 1.5 }}>
                  {lang === 'bn' && part.descriptionBn ? part.descriptionBn : part.description}
                </p>
              </div>
            </div>

            <div style={{ padding: '0 18px 18px', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <a
                href={part.waUrl}
                target="_blank"
                rel="noreferrer"
                className="wa-slide-btn"
                style={{ flex: '1 1 180px' }}
              >
                <span className="wa-slide-orb" aria-hidden="true">
                  <i className="fa-brands fa-whatsapp"></i>
                </span>
                <span className="wa-slide-label">Inquire on WhatsApp</span>
              </a>
              {onBookService && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onBookService(part.serviceId, part.categoryId, 'Sedan / Hatchback')}
                >
                  <i className="fa-solid fa-wrench"></i> {t('Book Fitting', 'ফিটিং বুক')}
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => openEditPartModal(part)}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  <i className="fa-solid fa-pen-to-square"></i> {t('Edit', 'এডিট')}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Fixed Bottom CTA Band */}
      <div className="glass-card parts-bottom-fixed-cta" style={darkCardStyle}>
        <div>
          <h2 style={{ margin: '0 0 3px', fontSize: '1.08rem', color: '#F8FAFC' }}>
            {t('Looking for a specific part?', 'নির্দিষ্ট কোনো পার্টস খুঁজছেন?')}
          </h2>
          <p style={{ margin: 0, fontSize: '0.82rem', color: '#CBD5E1' }}>
            {t(
              "Send us the vehicle details and we'll confirm stock, price and fitting time the same day.",
              'আপনার গাড়ির তথ্য পাঠান—আমরা একই দিনে স্টক, দাম ও ফিটিং সময় জানিয়ে দেব।'
            )}
          </p>
        </div>
        <WhatsAppSliderButton
          href="https://wa.me/8801316992803"
          label={t('Slide for WhatsApp', 'স্লাইড করে WhatsApp')}
        />
      </div>

      {/* Admin-Only Part Add/Edit Modal */}
      {isAdmin && (
        <Modal
          isOpen={editorOpen}
          onClose={() => setEditorOpen(false)}
          title={editingPartId ? 'Edit Part Card (System Admin)' : 'Add New Part Card (System Admin)'}
        >
          <form onSubmit={handleSavePart} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {editorError && (
              <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', fontSize: '0.82rem' }}>
                {editorError}
              </div>
            )}
            <div className="form-group">
              <label>Part Name *</label>
              <input
                type="text"
                className="form-control"
                value={partForm.name}
                onChange={(e) => setPartForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  className="form-control"
                  value={partForm.category}
                  onChange={(e) => setPartForm((p) => ({ ...p, category: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Condition Badge</label>
                <input
                  type="text"
                  className="form-control"
                  value={partForm.condition}
                  onChange={(e) => setPartForm((p) => ({ ...p, condition: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Price (Tk) — Optional</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Tk 45,000"
                value={partForm.priceDisplay}
                onChange={(e) => setPartForm((p) => ({ ...p, priceDisplay: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                rows={2}
                className="form-control"
                value={partForm.description}
                onChange={(e) => setPartForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label>Upload Part Photo</label>
              <input type="file" accept="image/*" className="form-control" onChange={handlePartPhotoUpload} />
              <input
                type="text"
                className="form-control"
                style={{ marginTop: '6px' }}
                placeholder="Or paste image URL"
                value={partForm.imageUrl}
                onChange={(e) => setPartForm((p) => ({ ...p, imageUrl: e.target.value }))}
              />
              {partForm.imageUrl && (
                <img
                  src={partForm.imageUrl}
                  alt="Preview"
                  style={{ marginTop: '8px', width: '100%', height: '120px', objectFit: 'contain', background: '#050811', borderRadius: '8px' }}
                />
              )}
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={savingPart}>
              {savingPart ? 'Saving...' : editingPartId ? 'Save Changes' : 'Add Part Card'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default PartsPage;
