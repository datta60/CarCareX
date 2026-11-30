import { useState, useEffect } from 'react';
import API from '../api/client';
import { DEFAULT_SERVICE_CATALOGUE, DEFAULT_SERVICE_OFFERS, DEFAULT_VEHICLE_CATEGORIES } from '../data/catalogueFallback';
import { useLanguage } from '../context/LanguageContext';

export const ServicesPricingPage = ({ onNavigate, onBookService, showToast }) => {
  const { lang, t } = useLanguage();
  const [servicesCatalogue, setServicesCatalogue] = useState(DEFAULT_SERVICE_CATALOGUE);
  const [offers, setOffers] = useState(DEFAULT_SERVICE_OFFERS);
  const [vehicleCategories, setVehicleCategories] = useState(DEFAULT_VEHICLE_CATEGORIES);
  const [selectedTier, setSelectedTier] = useState('Sedan / Hatchback');
  const [activeCategoryId, setActiveCategoryId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch live catalogue from backend if connected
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

    API.get('/catalogue/offers')
      .then((res) => {
        if (Array.isArray(res) && res.length) {
          setOffers(res);
        }
      })
      .catch(() => {});
  }, []);

  // Flatten all services for easy searching and filtering
  const allServices = [];
  servicesCatalogue.forEach((cat) => {
    (cat.services || []).forEach((s) => {
      allServices.push({
        ...s,
        categoryId: cat.id,
        categoryName: cat.name,
        categoryIcon: cat.icon || 'fa-screwdriver-wrench'
      });
    });
  });

  // Filter services
  const filteredServices = allServices.filter((s) => {
    const matchesCategory = activeCategoryId === 'all' || s.categoryId === activeCategoryId;
    const matchesSearch = !searchQuery.trim() ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.inclusions && s.inclusions.some(inc => inc.toLowerCase().includes(searchQuery.toLowerCase()))) ||
      (s.commonProblems && s.commonProblems.some(prob => prob.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCategory && matchesSearch;
  });

  const handleBookClick = (service) => {
    if (onBookService) {
      onBookService(service.id, service.categoryId, selectedTier);
    } else {
      // Store in sessionStorage and navigate to dashboard
      sessionStorage.setItem('carcarex_preselected_service', JSON.stringify({
        serviceId: service.id,
        categoryId: service.categoryId,
        vehicleTier: selectedTier
      }));
      onNavigate('/');
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '70px', paddingTop: '20px' }}>
      {/* Header Banner */}
      <div className="dashboard-header" style={{ marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-gold)', fontWeight: 700, marginBottom: '6px' }}>
            <i className="fa-solid fa-tags"></i> Official Workshop Price Menu
          </div>
          <h1 style={{ margin: 0 }}>
            {t('Services &', 'সার্ভিস ও')} <span>{t('Price Catalogue', 'মূল্য তালিকা')}</span>
          </h1>
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem', marginTop: '6px', maxWidth: '640px' }}>
            {t(
              'Browse verified, research-backed Bangladesh workshop rates. See transparent pricing, inclusions, and exclusions before booking any service.',
              'যাচাইকৃত বাংলাদেশি ওয়ার্কশপ রেট, অন্তর্ভুক্ত কাজ এবং ওয়ারেন্টি তথ্য দেখে নিশ্চিন্তে সার্ভিস বুক করুন।'
            )}
          </p>
        </div>

        <div className="dashboard-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button className="btn btn-secondary" onClick={() => onNavigate('/')}>
            <i className="fa-solid fa-gauge-high"></i> {t('Back to Dashboard', 'ড্যাশবোর্ডে ফিরুন')}
          </button>
        </div>
      </div>

      {/* Current Offers & Hybrid Packages */}
      {offers.length > 0 && (
        <div className="glass-card" style={{ marginBottom: '24px', padding: '18px 20px', border: '1px solid rgba(217,164,65,0.4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-gold)', fontWeight: 700 }}>
                <i className="fa-solid fa-bolt" style={{ marginRight: '6px' }}></i>
                {t('Featured Workshop Packages', 'বিশেষ ওয়ার্কশপ প্যাকেজ ও অফার')}
              </div>
              <h2 style={{ margin: '2px 0 0', fontSize: '1.08rem' }}>
                {t('Current Offers & Hybrid Specials', 'চলমান অফার ও হাইব্রিড প্যাকেজ')}
              </h2>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '12px' }}>
            {offers.map((offer) => (
              <div
                key={offer.id}
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: 'rgba(15, 23, 42, 0.55)',
                  border: '1px solid rgba(217, 164, 65, 0.28)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div>
                  <span className="badge badge-confirmed" style={{ fontSize: '0.68rem', marginBottom: '6px', display: 'inline-block' }}>
                    {offer.badge}
                  </span>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#F8FAFC' }}>
                    {lang === 'bn' && offer.titleBn ? offer.titleBn : offer.title}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: '4px', lineHeight: 1.45 }}>
                    {lang === 'bn' && offer.subtitleBn ? offer.subtitleBn : offer.subtitle}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#F2B84B', fontWeight: 600, marginTop: '6px' }}>
                    <i className="fa-solid fa-check-circle" style={{ marginRight: '5px' }}></i>
                    {offer.highlight}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleBookClick({ id: offer.serviceId, categoryId: offer.categoryId })}
                >
                  <i className="fa-solid fa-calendar-check"></i> {t('Book Package', 'প্যাকেজ বুক করুন')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vehicle Category (Size Tier) Switcher Card */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '16px 20px', background: 'var(--color-surface)', border: '1px solid var(--color-border-gold)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-gold)', fontWeight: 600 }}>
              <i className="fa-solid fa-car-side" style={{ marginRight: '6px' }}></i> Vehicle Pricing Tier
            </div>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-charcoal)', marginTop: '2px' }}>
              Select your vehicle size to see matching Bangladesh market pricing:
            </div>
          </div>

          {/* Tier Pills */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {vehicleCategories.map((tier) => (
              <button
                key={tier}
                type="button"
                className={`btn btn-sm ${selectedTier === tier ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setSelectedTier(tier)}
                style={{
                  fontSize: '0.82rem',
                  fontWeight: selectedTier === tier ? 700 : 500,
                  borderColor: selectedTier === tier ? 'var(--color-charcoal)' : 'var(--color-border)'
                }}
              >
                {tier === 'Sedan / Hatchback' && <i className="fa-solid fa-car" style={{ marginRight: '6px' }}></i>}
                {tier === 'SUV / Crossover' && <i className="fa-solid fa-truck-monster" style={{ marginRight: '6px' }}></i>}
                {tier === 'Microbus / MPV' && <i className="fa-solid fa-van-shuttle" style={{ marginRight: '6px' }}></i>}
                {tier === 'Luxury / Premium' && <i className="fa-solid fa-crown" style={{ marginRight: '6px' }}></i>}
                {tier}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Filter & Search Bar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
        {/* Search Input */}
        <div style={{ position: 'relative' }}>
          <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)' }}></i>
          <input
            type="text"
            className="form-control"
            placeholder="Search by service name, symptoms, or maintenance item (e.g. Car Wash, Synthetic Oil, Brake, AC, Alignment)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '42px', height: '46px', fontSize: '0.9rem', borderRadius: 'var(--radius-sm)' }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--color-muted)', cursor: 'pointer' }}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px', scrollbarWidth: 'thin' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeCategoryId === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveCategoryId('all')}
            style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}
          >
            All Services ({allServices.length})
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
              {cat.name} ({cat.services?.length || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <i className="fa-solid fa-clipboard-question" style={{ fontSize: '2.5rem', color: 'var(--color-subtle)', marginBottom: '12px' }}></i>
          <h3 style={{ margin: 0, color: 'var(--color-charcoal)' }}>No services match your search</h3>
          <p style={{ color: 'var(--color-muted)', fontSize: '0.88rem', marginTop: '6px' }}>
            Try adjusting your search query or selecting "All Services" above.
          </p>
          <button className="btn btn-secondary btn-sm" onClick={() => { setSearchQuery(''); setActiveCategoryId('all'); }} style={{ marginTop: '12px' }}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
          {filteredServices.map((svc) => {
            const pricingObj = svc.pricingByVehicle?.[selectedTier] || svc.pricingByVehicle?.['Sedan / Hatchback'];
            const displayPrice = pricingObj?.display || 'Price upon inspection';

            const pricingBadgeLabel =
              svc.pricingType === 'fixed' ? 'Fixed Price' :
              svc.pricingType === 'starting' ? 'Starting From' :
              svc.pricingType === 'range' ? 'Estimated Range' : 'Inspection Required';

            const pricingBadgeClass =
              svc.pricingType === 'fixed' ? 'badge-completed' :
              svc.pricingType === 'starting' ? 'badge-confirmed' :
              svc.pricingType === 'range' ? 'badge-requested' : 'badge-danger';

            return (
              <div
                key={svc.id}
                className="glass-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '20px',
                  borderRadius: 'var(--radius-sm)',
                  position: 'relative',
                  border: '1px solid var(--color-border)',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                <div>
                  {/* Category Pill & Pricing Type Badge */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--color-gold)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <i className={`fa-solid ${svc.categoryIcon}`}></i>
                      {svc.categoryName}
                    </span>
                    <span className={`badge ${pricingBadgeClass}`} style={{ fontSize: '0.7rem' }}>
                      {pricingBadgeLabel}
                    </span>
                  </div>

                  {/* Service Title */}
                  <h3 style={{ fontFamily: 'var(--font-headings)', fontSize: '1.08rem', fontWeight: 700, color: 'var(--color-charcoal)', margin: '0 0 10px 0', lineHeight: '1.3' }}>
                    {svc.name}
                  </h3>

                  {/* Price Banner */}
                  <div style={{
                    background: 'var(--color-bg)',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-xs)',
                    marginBottom: '14px',
                    borderLeft: '3px solid var(--color-gold)'
                  }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                      Estimated Cost ({selectedTier})
                    </div>
                    <div style={{ fontFamily: 'var(--font-headings)', fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-charcoal)', marginTop: '2px' }}>
                      {displayPrice}
                    </div>
                  </div>

                  {/* Consumables / Parts Status */}
                  <div style={{
                    fontSize: '0.8rem',
                    marginBottom: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontWeight: 600,
                    color: svc.partsIncluded ? 'var(--color-success)' : 'var(--color-warning)'
                  }}>
                    <i className={`fa-solid ${svc.partsIncluded ? 'fa-circle-check' : 'fa-circle-info'}`}></i>
                    <span>{svc.partsIncluded ? 'Parts / Materials Included' : 'Labor Only (Parts Quoted Separately)'}</span>
                  </div>

                  {svc.partsNote && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginBottom: '12px', lineHeight: '1.35' }}>
                      {svc.partsNote}
                    </div>
                  )}

                  {/* Inclusions */}
                  {svc.inclusions?.length > 0 && (
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-graphite)', marginBottom: '4px' }}>
                        What's Included:
                      </div>
                      <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.75rem', color: 'var(--color-muted)', lineHeight: '1.4' }}>
                        {svc.inclusions.slice(0, 3).map((inc, i) => (
                          <li key={i}>{inc}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Exclusions */}
                  {svc.exclusions?.length > 0 && (
                    <div style={{ marginBottom: '14px' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-muted)', marginBottom: '2px' }}>
                        Important Exclusions:
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--color-subtle)', fontStyle: 'italic' }}>
                        {svc.exclusions.join(' · ')}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer: Source Reference & Book Action */}
                <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '14px', marginTop: '10px' }}>
                  <div style={{ fontSize: '0.68rem', color: 'var(--color-muted)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <i className="fa-solid fa-shield-halved" style={{ color: 'var(--color-gold)' }}></i>
                    <span>{svc.source?.name || 'Verified Bangladesh Workshop'} ({svc.source?.researchDate || 'Oct 2026'})</span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => handleBookClick(svc)}
                    style={{ fontSize: '0.85rem' }}
                  >
                    <i className="fa-solid fa-calendar-check" style={{ marginRight: '6px' }}></i>
                    Book This Service
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Indicative Market Disclaimer Footer Banner */}
      <div className="glass-card" style={{ marginTop: '30px', padding: '16px 20px', background: 'var(--color-gold-bg)', border: '1px solid var(--color-gold)', borderRadius: 'var(--radius-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <i className="fa-solid fa-circle-info" style={{ color: 'var(--color-gold)', fontSize: '1.2rem', marginTop: '2px' }}></i>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-charcoal)', lineHeight: '1.45' }}>
            <strong>Indicative Market Pricing Disclaimer:</strong> All estimated prices and ranges in this catalogue are researched from active, published rate lists of established workshops and detailing studios in Bangladesh (including Auto Mania Uttara, Naspro Auto Detailing, Biswas Automobiles, Auto Mechanic BD, and Rahimafrooz). Final quotations may vary based on exact vehicle engine capacity, parts availability, and technician physical inspection.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServicesPricingPage;
