import { useState, useEffect } from 'react';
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

const cardStyle = {
  background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.045) 0%, rgba(8, 11, 18, 0.88) 45%, rgba(5, 7, 13, 0.96) 100%)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
  border: '0.5px solid rgba(224, 174, 75, 0.42)',
  boxShadow: '0 14px 34px rgba(0, 0, 0, 0.62), 0 0 18px rgba(224, 174, 75, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.10)',
  borderRadius: '16px',
};

const subCardStyle = {
  background: 'rgba(255, 255, 255, 0.035)',
  backdropFilter: 'none',
  WebkitBackdropFilter: 'none',
  border: '0.5px solid rgba(255, 255, 255, 0.14)',
  boxShadow: 'none',
  borderRadius: '12px',
};

export default function GalleryPage({ onNavigate }) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('photos');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [playingVideoId, setPlayingVideoId] = useState(null);

  useEffect(() => {
    document.body.classList.add('has-dashboard-video');
    return () => {
      document.body.classList.remove('has-dashboard-video');
    };
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#0B0F17', paddingBottom: '70px', paddingTop: '24px' }}>
      <div className="container">
        {/* Header Bar */}
        <div
          style={{
            ...cardStyle,
            padding: '20px 24px',
            marginBottom: '22px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#E0AE4B', letterSpacing: '0.08em', marginBottom: '4px' }}>
              100 FEET, NOTUNBAZAR, DHAKA
            </div>
            <h1 style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800, color: '#f8fafc' }}>
              {t('Workshop Photo & Video Gallery', 'ওয়ার্কশপ ছবি ও ভিডিও গ্যালারি')}
            </h1>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'photos' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('photos')}
            >
              <i className="fa-solid fa-camera"></i> {t(`Photo Gallery (${WORKSHOP_PHOTOS.length})`, `ছবি (${WORKSHOP_PHOTOS.length})`)}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'videos' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('videos')}
            >
              <i className="fa-brands fa-youtube"></i> {t(`Video Gallery (${WORKSHOP_VIDEOS.length})`, `ভিডিও (${WORKSHOP_VIDEOS.length})`)}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => onNavigate('/')}
            >
              <i className="fa-solid fa-calendar-check"></i> {t('Book Service', 'সার্ভিস বুক করুন')}
            </button>
          </div>
        </div>

        {/* Photo Gallery */}
        {activeTab === 'photos' && (
          <div style={{ ...cardStyle, padding: '24px' }}>
            <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginTop: 0, marginBottom: '18px' }}>
              {t(
                'Inside the Speed Auto Care workshop in 100 Feet, Notunbazar, Dhaka. Click any photo to enlarge.',
                '১০০ ফিট, নতুনবাজার, ঢাকার স্পিড অটো কেয়ার ওয়ার্কশপের ভেতরের ছবি। বড় করে দেখতে ছবিতে ক্লিক করুন।'
              )}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
              {WORKSHOP_PHOTOS.map((photo, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedPhoto(photo)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedPhoto(photo)}
                  style={{
                    ...subCardStyle,
                    overflow: 'hidden',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    loading="lazy"
                    style={{ width: '100%', height: '190px', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }}
                  />
                  <div style={{ padding: '12px 14px', fontSize: '0.82rem', color: '#e2e8f0', lineHeight: 1.45 }}>
                    {photo.caption}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Video Gallery */}
        {activeTab === 'videos' && (
          <div style={{ ...cardStyle, padding: '24px' }}>
            <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginTop: 0, marginBottom: '18px' }}>
              {t('From our YouTube channel — real work from the Speed Auto Care workshop.', 'আমাদের ইউটিউব চ্যানেল থেকে ওয়ার্কশপের আসল কাজের ভিডিও।')}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '18px' }}>
              {WORKSHOP_VIDEOS.map((video) => (
                <div
                  key={video.id}
                  style={{
                    ...subCardStyle,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {playingVideoId === video.id ? (
                    <iframe
                      width="100%"
                      height="195"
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
                        height: '195px',
                        position: 'relative',
                        overflow: 'hidden',
                        background: '#090e1a',
                        cursor: 'pointer',
                      }}
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = `https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`;
                        }}
                        alt={video.title}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transform: 'scale(1.12)',
                          display: 'block',
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'rgba(9, 14, 26, 0.35)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <div
                          style={{
                            width: '54px',
                            height: '54px',
                            borderRadius: '50%',
                            background: '#DAA521',
                            color: '#0B0F17',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.2rem',
                          }}
                        >
                          <i className="fa-solid fa-play" style={{ marginLeft: '3px' }}></i>
                        </div>
                      </div>
                    </div>
                  )}
                  <div style={{ padding: '14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#f8fafc' }}>{video.title}</div>
                      <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '3px' }}>{video.meta}</div>
                    </div>
                    <a
                      href={`https://www.youtube.com/watch?v=${video.id}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: '0.8rem', color: '#E0AE4B', textDecoration: 'none', fontWeight: 700, marginTop: 'auto' }}
                    >
                      <i className="fa-brands fa-youtube" style={{ marginRight: '6px' }}></i>
                      Watch on YouTube
                    </a>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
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
            <p style={{ marginTop: '10px', fontSize: '0.88rem', color: '#cbd5e1', textAlign: 'center' }}>
              {selectedPhoto.caption}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
