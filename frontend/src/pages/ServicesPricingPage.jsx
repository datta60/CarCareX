import { useState, useEffect } from 'react';
import API from '../api/client';
import { DEFAULT_SERVICE_CATALOGUE, DEFAULT_VEHICLE_CATEGORIES } from '../data/catalogueFallback';
import { translateTier, translateCategory, translateServiceName } from '../data/serviceBnTranslations';
import { useLanguage } from '../context/LanguageContext';
import FullPageAutomotiveBackground from '../components/FullPageAutomotiveBackground';

const SERVICES_BG_MEDIA = [
  { videoSrc: '/videos/services-bg-2.mp4', posterSrc: '/posters/services-bg-2.jpg' },
  { videoSrc: '/videos/services-bg-3.mp4', posterSrc: '/posters/services-bg-3.jpg' },
];

const SERVICES_DARK_OVERLAY = 'linear-gradient(180deg, rgba(5, 8, 16, 0.72) 0%, rgba(7, 11, 22, 0.76) 50%, rgba(4, 7, 14, 0.86) 100%)';

const BASE_IMG = 'https://speedautocarebd.com/assets/images/garage_views';

const SERVICE_PHOTO_MAP = {
  wash_express: `${BASE_IMG}/front_view_of_garage_main.jpeg`,
  wash_premium_foam_underbody: `${BASE_IMG}/front_view_of_garage_from_side_angle.jpeg`,
  interior_deep_clean: '/images/services/interior_deep_clean.jpg',
  exterior_machine_polish: `${BASE_IMG}/paint_booth_pic.jpeg`,
  oil_labor_only: `${BASE_IMG}/lifted_cars_pic_1.jpeg`,
  oil_package_semi_synthetic: '/images/services/oil_package_semi_synthetic.jpg',
  oil_package_full_synthetic: '/images/services/oil_package_full_synthetic.jpg',
  brake_service_all_wheels: `${BASE_IMG}/electronic_brake_actuator_assembly.jpeg`,
  brake_pad_replacement_labor: '/images/services/brake_pad_replacement_labor.jpg',
  brake_rotor_machining: '/images/services/brake_rotor_machining.jpg',
  ac_checkup_gas_refill: `${BASE_IMG}/lifted_cars_pic_2.jpeg`,
  ac_master_servicing: '/images/services/ac_master_servicing.jpg',
  diagnostics_obd_scan: `${BASE_IMG}/car_lifters_with_cars_pic.jpeg`,
  throttle_body_service: '/images/services/throttle_body_service.jpg',
  battery_health_test: '/images/services/battery_health_test.jpg',
  battery_replacement_labor: '/images/services/battery_replacement_labor.jpg',
  alignment_3d_camber: `${BASE_IMG}/wheel_balancing_pic.jpeg`,
  wheel_balancing_rotation: '/images/services/wheel_balancing_rotation.jpg',
  suspension_full_inspection: '/posters/services-bg-1.jpg',
  shock_absorber_replacement_labor: '/images/services/shock_absorber_replacement_labor.jpg',
  periodic_tuneup_package: '/posters/technician-poster.jpg',
  coolant_flush_replacement: '/posters/services-bg-2.jpg',
  specialist_investigation: '/posters/services-bg-3.jpg',
  hybrid_battery_service: `${BASE_IMG}/hybrid_battery_service.jpeg`,
  hybrid_dealer_diagnosis: `${BASE_IMG}/fixing_battery_pack_with_machine_view.jpeg`,
  hybrid_brake_booster: '/posters/admin-poster.jpg',
};

const getServicePhoto = (svc) => {
  const id = String(svc?.id || '').toLowerCase();
  return SERVICE_PHOTO_MAP[id] || `${BASE_IMG}/front_view_of_garage_main.jpeg`;
};

const darkCardStyle = {
  background: 'rgba(15, 23, 42, 0.90)',
  border: '1px solid rgba(217, 164, 65, 0.35)',
  color: '#F8FAFC',
};

export const ServicesPricingPage = ({ onNavigate, onBookService }) => {
  const { lang, t } = useLanguage();
  const [servicesCatalogue, setServicesCatalogue] = useState(DEFAULT_SERVICE_CATALOGUE);
  const [vehicleCategories, setVehicleCategories] = useState(DEFAULT_VEHICLE_CATEGORIES);
  const [selectedTier, setSelectedTier] = useState('Sedan / Hatchback');
  const [activeCategoryId, setActiveCategoryId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    API.get('/catalogue/services')
      .then((res) => {
        if (Array.isArray(res) && res.length) {
          setServicesCatalogue(res);
        }
      })
      .catch(() => {});

    API.get('/catalogue/vehicles')
      .then((res) => {
        if (res?.categories?.length) {
          setVehicleCategories(res.categories);
        }
      })
      .catch(() => {});
  }, []);

  const allServices = [];
  servicesCatalogue.forEach((cat) => {
    (cat.services || []).forEach((s) => {
      allServices.push({
        ...s,
        categoryId: cat.id,
        categoryName: cat.name,
        categoryIcon: cat.icon || 'fa-screwdriver-wrench',
      });
    });
  });

  const filteredServices = allServices.filter((s) => {
    const matchesCategory = activeCategoryId === 'all' || s.categoryId === activeCategoryId;
    const matchesSearch = !searchQuery.trim() ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.inclusions && s.inclusions.some((inc) => inc.toLowerCase().includes(searchQuery.toLowerCase()))) ||
      (s.commonProblems && s.commonProblems.some((prob) => prob.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCategory && matchesSearch;
  });

  const handleBookClick = (service) => {
    if (onBookService) {
      onBookService(service.id, service.categoryId, selectedTier);
    } else {
      sessionStorage.setItem('carcarex_preselected_service', JSON.stringify({
        serviceId: service.id,
        categoryId: service.categoryId,
        vehicleTier: selectedTier,
      }));
      onNavigate('/');
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '70px', paddingTop: '20px', position: 'relative' }}>
      <FullPageAutomotiveBackground mediaItems={SERVICES_BG_MEDIA} overlayBackground={SERVICES_DARK_OVERLAY} />
      {/* Header Banner */}
      <div className="glass-card" style={{ ...darkCardStyle, marginBottom: '22px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#F2B84B', fontWeight: 700, marginBottom: '6px' }}>
              <i className="fa-solid fa-tags"></i> {t('Official Workshop Price Menu', 'অফিসিয়াল ওয়ার্কশপ প্রাইস মেনু')}
            </div>
            <h1 style={{ margin: 0, color: '#F8FAFC' }}>
              {t('Services &', 'সার্ভিস ও')} <span style={{ color: '#F2B84B' }}>{t('Price Catalogue', 'মূল্য তালিকা')}</span>
            </h1>
            <p style={{ color: '#CBD5E1', fontSize: '0.9rem', marginTop: '6px', maxWidth: '640px', marginBottom: 0 }}>
              {t(
                'Browse verified, research-backed Bangladesh workshop rates. See transparent pricing, inclusions, and exclusions before booking any service.',
                'যাচাইকৃত বাংলাদেশি ওয়ার্কশপ রেট, অন্তর্ভুক্ত কাজ এবং ওয়ারেন্টি তথ্য দেখে নিশ্চিন্তে সার্ভিস বুক করুন।'
              )}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate('/offers')}>
              <i className="fa-solid fa-gift"></i> {t('View Offers', 'অফার দেখুন')}
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('/')}>
              <i className="fa-solid fa-gauge-high"></i> {t('Back to Dashboard', 'ড্যাশবোর্ডে ফিরুন')}
            </button>
          </div>
        </div>
      </div>

      {/* Vehicle Category (Size Tier) Switcher Card */}
      <div className="glass-card" style={{ ...darkCardStyle, marginBottom: '22px', padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#F2B84B', fontWeight: 700 }}>
              <i className="fa-solid fa-car-side" style={{ marginRight: '6px' }}></i> {t('Vehicle Pricing Tier', 'গাড়ির ধরন অনুযায়ী মূল্য')}
            </div>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#E2E8F0', marginTop: '2px' }}>
              {t('Select your vehicle size to see matching Bangladesh market pricing:', 'আপনার গাড়ির সাইজ সিলেক্ট করে নির্ধারিত মূল্য দেখুন:')}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {vehicleCategories.map((tier) => (
              <button
                key={tier}
                type="button"
                className={`btn btn-sm ${selectedTier === tier ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setSelectedTier(tier)}
                style={{ fontSize: '0.82rem', fontWeight: selectedTier === tier ? 700 : 500 }}
              >
                {tier === 'Sedan / Hatchback' && <i className="fa-solid fa-car" style={{ marginRight: '6px' }}></i>}
                {tier === 'SUV / Crossover' && <i className="fa-solid fa-truck-monster" style={{ marginRight: '6px' }}></i>}
                {tier === 'Microbus / MPV' && <i className="fa-solid fa-van-shuttle" style={{ marginRight: '6px' }}></i>}
                {tier === 'Luxury / Premium' && <i className="fa-solid fa-crown" style={{ marginRight: '6px' }}></i>}
                {translateTier(tier, lang)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Filter & Search Bar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
        <div style={{ position: 'relative' }}>
          <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}></i>
          <input
            type="text"
            className="form-control"
            placeholder={t('Search by service name, symptoms, or maintenance item (e.g. Hybrid, Car Wash, Brake, AC, Alignment)...', 'সার্ভিসের নাম বা সমস্যা লিখে খুঁজুন...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '42px', height: '46px', fontSize: '0.9rem', borderRadius: 'var(--radius-sm)', background: 'rgba(15, 23, 42, 0.90)', color: '#F8FAFC', border: '1px solid rgba(217, 164, 65, 0.35)' }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px', scrollbarWidth: 'thin' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeCategoryId === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveCategoryId('all')}
            style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}
          >
            {t(`All Services (${allServices.length})`, `সব সার্ভিস (${allServices.length})`)}
          </button>
          {servicesCatalogue.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`btn btn-sm ${activeCategoryId === cat.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveCategoryId(cat.id)}
              style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}
            >
              <i className={`fa-solid ${cat.icon || 'fa-wrench'}`} style={{ marginRight: '6px' }}></i>
              {translateCategory(cat.id, cat.name, lang)} ({cat.services?.length || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="glass-card" style={{ ...darkCardStyle, textAlign: 'center', padding: '48px 20px' }}>
          <i className="fa-solid fa-clipboard-question" style={{ fontSize: '2.5rem', color: '#CBD5E1', marginBottom: '12px' }}></i>
          <h3 style={{ margin: 0, color: '#F8FAFC' }}>{t('No services match your search', 'আপনার খোঁজের সাথে কোনো সার্ভিস মেলেনি')}</h3>
          <p style={{ color: '#E2E8F0', fontSize: '0.88rem', marginTop: '6px' }}>
            {t('Try adjusting your search query or selecting "All Services" above.', 'অনুসন্ধান পরিবর্তন করুন অথবা উপরে "সব সার্ভিস" নির্বাচন করুন।')}
          </p>
          <button className="btn btn-secondary btn-sm" onClick={() => { setSearchQuery(''); setActiveCategoryId('all'); }} style={{ marginTop: '12px' }}>
            {t('Reset Filters', 'ফিল্টার রিসেট করুন')}
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '20px' }}>
          {filteredServices.map((svc) => {
            const pricingObj = svc.pricingByVehicle?.[selectedTier] || svc.pricingByVehicle?.['Sedan / Hatchback'];
            const rawPrice = pricingObj?.display || t('Price upon inspection', 'পরিদর্শনের পর মূল্য');
            const displayPrice = String(rawPrice).replace(/৳\s*/g, 'Tk ');

            const pricingBadgeLabel =
              svc.pricingType === 'fixed' ? t('Fixed Price', 'নির্ধারিত মূল্য') :
              svc.pricingType === 'starting' ? t('Starting From', 'শুরু মূল্য') :
              svc.pricingType === 'range' ? t('Estimated Range', 'আনুমানিক পরিসীমা') : t('Inspection Required', 'পরিদর্শন প্রয়োজন');

            const pricingBadgeClass =
              svc.pricingType === 'fixed' ? 'badge-completed' :
              svc.pricingType === 'starting' ? 'badge-confirmed' :
              svc.pricingType === 'range' ? 'badge-requested' : 'badge-danger';

            const localizedCategory = translateCategory(svc.categoryId, svc.categoryName, lang);
            const localizedServiceName = translateServiceName(svc.id, svc.name, lang);
            const localizedTier = translateTier(selectedTier, lang);

            return (
              <div
                key={svc.id}
                className="glass-card"
                style={{
                  ...darkCardStyle,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: 0,
                  overflow: 'hidden',
                  borderRadius: '12px',
                }}
              >
                <div>
                  {/* Service Related Image — Full uncropped & uniform size */}
                  <div
                    style={{
                      position: 'relative',
                      height: '190px',
                      background: '#050811',
                      overflow: 'hidden',
                      borderBottom: '1px solid rgba(217, 164, 65, 0.30)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src={getServicePhoto(svc)}
                      alt={localizedServiceName}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
                    />
                    <span
                      className={`badge ${pricingBadgeClass}`}
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        background: 'rgba(6, 10, 20, 0.94)',
                        color: '#F8FAFC',
                        border: '1px solid rgba(217, 164, 65, 0.55)',
                        backdropFilter: 'blur(6px)',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.6)',
                      }}
                    >
                      {pricingBadgeLabel}
                    </span>
                  </div>

                  <div style={{ padding: '18px 20px 0' }}>
                    <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#F2B84B', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px', marginBottom: '6px' }}>
                      <i className={`fa-solid ${svc.categoryIcon}`}></i>
                      {localizedCategory}
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-headings)', fontSize: '1.08rem', fontWeight: 700, color: '#FFFFFF', margin: '0 0 12px 0', lineHeight: '1.35' }}>
                      {localizedServiceName}
                    </h3>

                    <div style={{
                      background: 'rgba(15, 23, 42, 0.95)',
                      padding: '12px 14px',
                      borderRadius: '8px',
                      marginBottom: '14px',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderLeft: '3px solid #F2B84B',
                    }}>
                      <div style={{ fontSize: '0.74rem', color: '#E2E8F0', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                        {t('Estimated Cost', 'আনুমানিক খরচ')} ({localizedTier})
                      </div>
                      <div style={{ fontFamily: 'var(--font-headings)', fontSize: '1.35rem', fontWeight: 800, color: '#FACC15', marginTop: '2px' }}>
                        {displayPrice}
                      </div>
                    </div>

                    <div style={{
                      fontSize: '0.82rem',
                      marginBottom: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 600,
                      color: svc.partsIncluded ? '#4ade80' : '#fbbf24',
                    }}>
                      <i className={`fa-solid ${svc.partsIncluded ? 'fa-circle-check' : 'fa-circle-info'}`}></i>
                      <span>
                        {svc.partsIncluded
                          ? t('Parts / Materials Included', 'পার্টস ও ম্যাটেরিয়াল অন্তর্ভুক্ত')
                          : t('Labor Only (Parts Quoted Separately)', 'শুধুমাত্র মজুরি (পার্টস আলাদা)')}
                      </span>
                    </div>

                    {svc.partsNote && (
                      <div style={{ fontSize: '0.78rem', color: '#E2E8F0', marginBottom: '12px', lineHeight: '1.45' }}>
                        {svc.partsNote}
                      </div>
                    )}

                    {svc.inclusions?.length > 0 && (
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#F8FAFC', marginBottom: '4px' }}>
                          {t("What's Included:", 'যা যা অন্তর্ভুক্ত:')}
                        </div>
                        <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.78rem', color: '#E2E8F0', lineHeight: '1.5' }}>
                          {svc.inclusions.slice(0, 3).map((inc, i) => (
                            <li key={i}>{inc}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {svc.exclusions?.length > 0 && (
                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#CBD5E1', marginBottom: '2px' }}>
                          {t('Important Exclusions:', 'যা অন্তর্ভুক্ত নয়:')}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#CBD5E1', fontStyle: 'italic' }}>
                          {svc.exclusions.join(' · ')}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', padding: '14px 20px 18px', marginTop: '6px' }}>
                  <div style={{ fontSize: '0.74rem', color: '#E2E8F0', fontWeight: 600, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <i className="fa-solid fa-shield-halved" style={{ color: '#F2B84B' }}></i>
                    <span>Speed Auto Care ({svc.source?.researchDate || 'Oct 2026'})</span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => handleBookClick(svc)}
                    style={{ fontSize: '0.86rem', fontWeight: 700 }}
                  >
                    <i className="fa-solid fa-calendar-check" style={{ marginRight: '6px' }}></i>
                    {t('Book This Service', 'এই সার্ভিস বুক করুন')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Indicative Market Disclaimer Footer Banner */}
      <div className="glass-card" style={{ ...darkCardStyle, marginTop: '30px', padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <i className="fa-solid fa-circle-info" style={{ color: '#F2B84B', fontSize: '1.2rem', marginTop: '2px' }}></i>
          <div style={{ fontSize: '0.8rem', color: '#E2E8F0', lineHeight: '1.5' }}>
            <strong style={{ color: '#F8FAFC' }}>{t('Indicative Market Pricing Disclaimer:', 'সম্ভাব্য বাজারমূল্য নির্দেশিকা:')}</strong>{' '}
            {t(
              'All estimated prices and ranges in this catalogue are researched from active, published rate lists of established workshops and detailing studios in Bangladesh. Final quotations may vary based on exact vehicle engine capacity, parts availability, and technician physical inspection.',
              'এই তালিকার সকল আনুমানিক মূল্য বাংলাদেশের প্রতিষ্ঠিত ওয়ার্কশপ ও ডিটেইলিং স্টুডিওর বর্তমান মূল্য তালিকা অনুযায়ী তৈরি। গাড়ির ইঞ্জিন ক্ষমতা, পার্টসের প্রাপ্যতা এবং টেকনিশিয়ানের সরাসরি পরিদর্শনের ওপর ভিত্তি করে চূড়ান্ত কোটেশন পরিবর্তিত হতে পারে।'
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServicesPricingPage;
