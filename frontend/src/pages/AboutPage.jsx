import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import Modal from '../components/Modal';

const BASE_IMG = 'https://speedautocarebd.com/assets/images/garage_views';

const WORKSHOP_PHOTOS = [
  { src: `${BASE_IMG}/front_view_of_garage_main.jpeg`, caption: 'Speed Auto Care storefront on Madani Avenue, 100 Feet, Notunbazar, Dhaka' },
  { src: `${BASE_IMG}/front_view_of_garage_from_side_angle.jpeg`, caption: 'Side-angle view of the Speed Auto Care workshop' },
  { src: `${BASE_IMG}/lifted_cars_pic_1.jpeg`, caption: 'Toyota Land Cruiser and Toyota Noah on two-post lifters at Speed Auto Care' },
  { src: `${BASE_IMG}/lifted_cars_pic_2.jpeg`, caption: 'Two vehicles being serviced on lifters under the Speed Auto Care banner' },
  { src: `${BASE_IMG}/car_lifters_with_cars_pic.jpeg`, caption: 'Front view of two cars on the workshop lifters' },
  { src: `${BASE_IMG}/car_lifters_without_car_pic.jpeg`, caption: 'Two-post hydraulic lifters at the Speed Auto Care service bay' },
  { src: `${BASE_IMG}/one_car_lifter_without_car_pic.jpeg`, caption: 'Single hydraulic lifter ready for the next vehicle' },
  { src: `${BASE_IMG}/wheel_balancing_pic.jpeg`, caption: 'Digital wheel balancer machine at Speed Auto Care' },
  { src: `${BASE_IMG}/paint_booth_pic.jpeg`, caption: 'Speed Auto Care paint booth with a vehicle being prepped' },
  { src: `${BASE_IMG}/black_car_painting.jpeg`, caption: 'Black Toyota Land Cruiser Prado mid-prep for paint' },
  { src: `${BASE_IMG}/hybrid_car_battery_pack.jpeg`, caption: 'Hybrid battery pack handled by Speed Auto Care technicians' },
  { src: `${BASE_IMG}/fixing_battery_pack_with_machine_view.jpeg`, caption: 'Hybrid battery pack with inverter assembly during repair' },
  { src: `${BASE_IMG}/fixing_battery_pack_view.jpeg`, caption: 'Two technicians servicing a hybrid battery pack' },
  { src: `${BASE_IMG}/mechanic_working_on_the_hybrid_battery_pack.jpeg`, caption: 'Mechanic removing a hybrid battery pack from a vehicle' },
  { src: `${BASE_IMG}/good_view_of_hybrid_vehicle_battery_pack.jpeg`, caption: 'Speed Auto Care technicians inspecting a hybrid battery pack' },
  { src: `${BASE_IMG}/hybrid_battery_service.jpeg`, caption: 'Hybrid battery service in progress at the workshop' },
  { src: `${BASE_IMG}/electronic_brake_actuator_assembly.jpeg`, caption: 'Electronic brake actuator assembly from a hybrid vehicle' },
  { src: `${BASE_IMG}/team_members_group_pic.jpeg`, caption: 'The Speed Auto Care team at the 100 Feet, Notunbazar, Dhaka workshop' },
];

const WORKSHOP_VIDEOS = [
  { id: '0UGSljYAq9A', title: 'Toyota Square China Hybrid Battery Fitting', meta: 'Hybrid battery replacement walkthrough' },
  { id: 'u6O-uLjw988', title: 'Good Quality Car Paint in Winter', meta: 'Denting and painting booth' },
  { id: 'XVq4aBnKvps', title: 'Winter Hybrid Battery System Servicing', meta: 'Seasonal hybrid care' },
  { id: 'HUdf5MCYjt0', title: 'How to do Hybrid Car Maintenance Easily', meta: 'Workshop walkthrough' },
  { id: 'mryPc8kR4b4', title: 'Hanger Bush & Bar Bush Damage Check', meta: 'Suspension diagnosis' },
  { id: 'nnNh2NCk9P8', title: 'Full Car Foam Wash', meta: 'Detailed exterior wash' },
  { id: '_sI_Ps7JSEk', title: 'Who We Are — Speed Auto Care', meta: 'Workshop introduction' },
];

export const AboutPage = ({ onNavigate }) => {
  const { t } = useLanguage();
  const [galleryTab, setGalleryTab] = useState('photos');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [playingVideoId, setPlayingVideoId] = useState(null);

  return (
    <div className="container" style={{ paddingBottom: '70px', paddingTop: '20px' }}>
      {/* Hero Banner */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '28px', border: '1px solid rgba(217,164,65,0.4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ maxWidth: '720px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-gold)', fontWeight: 700, marginBottom: '8px' }}>
              <i className="fa-solid fa-bolt"></i>
              {t('Hybrid & Electric Vehicle Specialists • Since 2017', 'হাইব্রিড ও ইলেকট্রিক গাড়ির বিশেষজ্ঞ • ২০১৭ থেকে')}
            </div>
            <h1 style={{ margin: '0 0 10px', fontSize: '2rem' }}>
              {t('About', 'পরিচিতি —')} <span style={{ color: 'var(--color-gold)' }}>Speed Auto Care</span>
            </h1>
            <p style={{ color: 'var(--color-muted)', fontSize: '1rem', margin: 0, lineHeight: 1.6 }}>
              {t(
                'A hybrid and electric vehicle specialist workshop, built by mechanics — for mechanics. Dealer-level diagnosis, genuine hybrid battery fitting, denting & painting booth, and a full mechanical workshop in 100 Feet, Notunbazar, Dhaka.',
                'মেকানিকদের দ্বারা তৈরি একটি হাইব্রিড ও ইলেকট্রিক গাড়ির বিশেষজ্ঞ ওয়ার্কশপ। ১০০ ফিট, নতুনবাজার, ঢাকায় ডিলার-লেভেল ডায়াগনোসিস, জেনুইন হাইব্রিড ব্যাটারি ফিটিং ও ডেন্টিং-পেইন্টিং বুথ সহ সম্পূর্ণ মেকানিক্যাল সেবা।'
              )}
            </p>
          </div>
          <button className="btn btn-secondary" onClick={() => onNavigate('/')}>
            <i className="fa-solid fa-gauge-high"></i> {t('Back to Dashboard', 'ড্যাশবোর্ডে ফিরুন')}
          </button>
        </div>

        {/* Track Record Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginTop: '24px' }}>
          {[
            { num: '9+', label: t('Years of Experience', 'বছরের অভিজ্ঞতা') },
            { num: '20K+', label: t('Cars Serviced', 'গাড়ি সার্ভিস করা হয়েছে') },
            { num: '35+', label: t('Service Categories', 'সার্ভিস ক্যাটাগরি') },
            { num: '14K+', label: t('Happy Clients', 'সন্তুষ্ট গ্রাহক') },
          ].map((stat) => (
            <div key={stat.label} style={{ padding: '14px 16px', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.55)', border: '1px solid rgba(255,255,255,0.08)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#F2B84B' }}>{stat.num}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '2px' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Who We Are + Aim / Vision / Mission */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '24px' }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>
          <i className="fa-solid fa-building-shield" style={{ color: 'var(--color-gold)' }}></i> {t('Who We Are', 'আমরা কারা')}
        </h2>
        <p style={{ color: '#E2E8F0', lineHeight: 1.7, marginBottom: '20px' }}>
          {t(
            'Speed Auto Care started vehicle repair operations at the beginning of 2017. Since then we have built adequate capabilities to handle the complex, sophisticated mechanisms of hybrid and electric cars from Toyota, Honda, Lexus, Nissan and Mazda. We run dealer-level diagnostic equipment and a full denting & painting booth, and our technicians specialise in hybrid battery systems, brake booster servicing, and dealer-level fault diagnosis.',
            'স্পিড অটো কেয়ার ২০১৭ সালের শুরুতে গাড়ি মেরামতের কার্যক্রম শুরু করে। তখন থেকে আমরা টয়োটা, হোন্ডা, লেক্সাস, নিসান ও মাজদার আধুনিক হাইব্রিড ও ইলেকট্রিক গাড়ির জটিল সিস্টেম পরিচালনার পূর্ণ সক্ষমতা গড়ে তুলেছি।'
          )}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '16px', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(217,164,65,0.25)' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#F2B84B' }}>
              <i className="fa-solid fa-bullseye" style={{ marginRight: '6px' }}></i> {t('Our Aim', 'আমাদের লক্ষ্য')}
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-muted)', lineHeight: 1.55 }}>
              Deliver a consistently high standard of service and, wherever possible, exceed what our customers expect from a Dhaka workshop.
            </p>
          </div>
          <div style={{ padding: '16px', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(217,164,65,0.25)' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#F2B84B' }}>
              <i className="fa-solid fa-eye" style={{ marginRight: '6px' }}></i> {t('Our Vision', 'আমাদের ভিশন')}
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-muted)', lineHeight: 1.55 }}>
              To be Bangladesh's market leader in hybrid and electric vehicle service — solving every kind of vehicle problem under one roof.
            </p>
          </div>
          <div style={{ padding: '16px', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.5)', border: '1px solid rgba(217,164,65,0.25)' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '1rem', color: '#F2B84B' }}>
              <i className="fa-solid fa-flag-checkered" style={{ marginRight: '6px' }}></i> {t('Our Mission', 'আমাদের মিশন')}
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-muted)', lineHeight: 1.55 }}>
              Keep people moving, without disruption. Reliable, hassle-free service — with warranties, manufacturer-spec parts, and honest pricing.
            </p>
          </div>
        </div>
      </div>

      {/* Founder & CEO + Meet the Team */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '24px' }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>
          <i className="fa-solid fa-user-tie" style={{ color: 'var(--color-gold)' }}></i> {t('Meet the Team — Founder & CEO', 'টিম ও প্রতিষ্ঠাতা')}
        </h2>
        <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem', marginBottom: '18px' }}>
          Our technicians are trained specifically on hybrid battery systems, dealer-level diagnostics, brake booster servicing and the denting &amp; painting workflow — every job is supervised end-to-end.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', padding: '18px', borderRadius: '12px', background: 'rgba(15, 23, 42, 0.55)', border: '1px solid rgba(217,164,65,0.3)' }}>
          <img
            src={`${BASE_IMG}/owner_pic.jpeg`}
            alt="Md Delour Hossen Nion, Founder & CEO of Speed Auto Care"
            style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '12px', border: '2px solid rgba(217,164,65,0.6)', flexShrink: 0 }}
          />
          <div style={{ flex: '1 1 280px' }}>
            <span className="badge badge-confirmed" style={{ marginBottom: '6px', display: 'inline-block' }}>Founder &amp; CEO</span>
            <h3 style={{ margin: '0 0 10px', fontSize: '1.25rem', color: '#F8FAFC' }}>Md Delour Hossen Nion</h3>
            <blockquote style={{ margin: 0, paddingLeft: '14px', borderLeft: '3px solid var(--color-gold)', color: '#CBD5E1', fontSize: '0.88rem', lineHeight: 1.65 }}>
              “As the owner of Speed Auto Care, my mission is to deliver professional, reliable, and high-quality car service solutions in Bangladesh. We specialize in advanced auto repair, hybrid vehicle servicing, engine diagnostics, and complete vehicle maintenance — ensuring every customer receives expert care they can trust. Customer satisfaction, transparency, and honest service are at the core of everything we do.”
            </blockquote>
          </div>
        </div>
      </div>

      {/* Workshop Location & Contact Info */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '24px' }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>
          <i className="fa-solid fa-location-dot" style={{ color: 'var(--color-gold)' }}></i> {t('Our Workshop in 100 Feet, Notunbazar, Dhaka', 'আমাদের ওয়ার্কশপ — ১০০ ফিট, নতুনবাজার, ঢাকা')}
        </h2>
        <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>
          A purpose-built hybrid and electric vehicle facility on Madani Avenue — equipped with two-post lifters, a paint booth and dealer-level diagnostic tools.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '18px' }}>
          <div style={{ padding: '12px 14px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.5)' }}>
            <div style={{ fontSize: '0.75rem', color: '#F2B84B', fontWeight: 700, textTransform: 'uppercase' }}>Address</div>
            <div style={{ fontSize: '0.85rem', color: '#E2E8F0', marginTop: '4px' }}>House No # 2542, 100 Feet Road, Madani Avenue, Notunbazar, Vatara, Dhaka-1212</div>
          </div>
          <div style={{ padding: '12px 14px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.5)' }}>
            <div style={{ fontSize: '0.75rem', color: '#F2B84B', fontWeight: 700, textTransform: 'uppercase' }}>Opening Hours</div>
            <div style={{ fontSize: '0.85rem', color: '#E2E8F0', marginTop: '4px' }}>Every day, 9:00 AM – 7:00 PM</div>
          </div>
          <div style={{ padding: '12px 14px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.5)' }}>
            <div style={{ fontSize: '0.75rem', color: '#F2B84B', fontWeight: 700, textTransform: 'uppercase' }}>Phone &amp; WhatsApp</div>
            <div style={{ fontSize: '0.85rem', color: '#E2E8F0', marginTop: '4px' }}>
              <a href="tel:+8801316992803" style={{ color: '#F8FAFC', textDecoration: 'none' }}>+880 1316-992803</a>
            </div>
          </div>
          <div style={{ padding: '12px 14px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.5)' }}>
            <div style={{ fontSize: '0.75rem', color: '#F2B84B', fontWeight: 700, textTransform: 'uppercase' }}>Email &amp; Map</div>
            <div style={{ fontSize: '0.85rem', color: '#E2E8F0', marginTop: '4px' }}>
              speedautocare.sac@gmail.com<br />
              <a href="https://maps.app.goo.gl/TDaGQhD7R8XvYNnCA" target="_blank" rel="noreferrer" style={{ color: '#F2B84B', fontSize: '0.8rem' }}>
                Open in Google Maps <i className="fa-solid fa-arrow-up-right-from-square"></i>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Workshop Gallery (Photos & Videos) */}
      <div className="glass-card" style={{ marginBottom: '24px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
          <div>
            <h2 className="section-title" style={{ margin: 0 }}>
              <i className="fa-solid fa-images" style={{ color: 'var(--color-gold)' }}></i> {t('Workshop Gallery', 'ওয়ার্কশপ গ্যালারি')}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
              {t('Inside the Speed Auto Care workshop — real photos & YouTube service walkthroughs.', 'স্পিড অটো কেয়ার ওয়ার্কশপের আসল ছবি ও ইউটিউব সার্ভিস ভিডিও।')}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className={`btn btn-sm ${galleryTab === 'photos' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setGalleryTab('photos')}
            >
              <i className="fa-solid fa-camera"></i> {t(`Photo Gallery (${WORKSHOP_PHOTOS.length})`, `ছবি গ্যালারি (${WORKSHOP_PHOTOS.length})`)}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${galleryTab === 'videos' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setGalleryTab('videos')}
            >
              <i className="fa-brands fa-youtube"></i> {t(`Video Gallery (${WORKSHOP_VIDEOS.length})`, `ভিডিও গ্যালারি (${WORKSHOP_VIDEOS.length})`)}
            </button>
          </div>
        </div>

        {galleryTab === 'photos' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px' }}>
            {WORKSHOP_PHOTOS.map((photo, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedPhoto(photo)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedPhoto(photo)}
                style={{
                  borderRadius: '10px',
                  overflow: 'hidden',
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease',
                }}
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading="lazy"
                  style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: '10px 12px', fontSize: '0.78rem', color: '#CBD5E1', lineHeight: 1.4 }}>
                  {photo.caption}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
              {WORKSHOP_VIDEOS.map((video) => (
                <div
                  key={video.id}
                  style={{
                    borderRadius: '10px',
                    overflow: 'hidden',
                    background: 'rgba(15, 23, 42, 0.65)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {playingVideoId === video.id ? (
                    <iframe
                      width="100%"
                      height="190"
                      src={`https://www.youtube.com/embed/${video.id}?autoplay=1`}
                      title={video.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ display: 'block' }}
                    ></iframe>
                  ) : (
                    <div
                      onClick={() => setPlayingVideoId(video.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setPlayingVideoId(video.id)}
                      style={{
                        height: '190px',
                        position: 'relative',
                        background: `linear-gradient(135deg, rgba(15,23,42,0.85), rgba(30,41,59,0.9)), url(https://img.youtube.com/vi/${video.id}/hqdefault.jpg) center/cover`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '50%',
                        background: 'rgba(220, 38, 38, 0.9)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: '1.3rem',
                        boxShadow: '0 4px 14px rgba(0,0,0,0.45)',
                      }}>
                        <i className="fa-solid fa-play" style={{ marginLeft: '3px' }}></i>
                      </div>
                    </div>
                  )}
                  <div style={{ padding: '12px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#F8FAFC' }}>{video.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: '2px' }}>{video.meta}</div>
                    </div>
                    <a
                      href={`https://www.youtube.com/watch?v=${video.id}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: '0.78rem', color: '#F2B84B', textDecoration: 'none', fontWeight: 600 }}
                    >
                      <i className="fa-brands fa-youtube" style={{ marginRight: '5px' }}></i>
                      Watch on YouTube
                    </a>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '18px', textAlign: 'center' }}>
              <a
                href="https://youtube.com/@speedautocare-r9d"
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <i className="fa-brands fa-youtube" style={{ color: '#ef4444' }}></i> Subscribe @speedautocare-r9d on YouTube
              </a>
            </div>
          </div>
        )}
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
