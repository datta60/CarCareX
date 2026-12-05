import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Logo from './Logo';

export const Navbar = ({ currentPath, onNavigate }) => {
  const { user, logout, unreadCount } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (path) => { setMobileOpen(false); onNavigate(path); };

  const navLinks = {
    owner: [
      { path: '/owner',    icon: 'fa-gauge-high',     label: t('Dashboard', 'ড্যাশবোর্ড') },
      { path: '/services', icon: 'fa-tags',           label: t('Services & Pricing', 'সার্ভিস ও মূল্য') },
      { path: '/offers',   icon: 'fa-gift',           label: t('Offers', 'অফার') },
      { path: '/parts',    icon: 'fa-gears',          label: t('Parts', 'পার্টস') },
      { path: '/about',    icon: 'fa-circle-info',    label: t('About', 'আমাদের সম্পর্কে') },
      { path: '/contact',  icon: 'fa-phone-volume',   label: t('Contact', 'যোগাযোগ') },
      { path: '/messages', icon: 'fa-comments',       label: t('Messages', 'মেসেজ')  },
    ],
    center: [
      { path: '/center',   icon: 'fa-clipboard-list', label: t('Workshop Queue', 'ওয়ার্কশপ কিউ') },
      { path: '/services', icon: 'fa-tags',           label: t('Service Menu', 'সার্ভিস মেনু')   },
      { path: '/offers',   icon: 'fa-gift',           label: t('Offers', 'অফার') },
      { path: '/parts',    icon: 'fa-gears',          label: t('Parts', 'পার্টস') },
      { path: '/about',    icon: 'fa-circle-info',    label: t('About', 'আমাদের সম্পর্কে') },
      { path: '/contact',  icon: 'fa-phone-volume',   label: t('Contact', 'যোগাযোগ') },
      { path: '/messages', icon: 'fa-comments',       label: t('Messages', 'মেসেজ')       },
    ],
    admin: [
      { path: '/admin',    icon: 'fa-chart-line',     label: t('Control Room', 'কন্ট্রোল রুম') },
      { path: '/services', icon: 'fa-tags',           label: t('Service Menu', 'সার্ভিস মেনু') },
      { path: '/offers',   icon: 'fa-gift',           label: t('Offers', 'অফার') },
      { path: '/parts',    icon: 'fa-gears',          label: t('Parts', 'পার্টস') },
      { path: '/about',    icon: 'fa-circle-info',    label: t('About', 'আমাদের সম্পর্কে') },
      { path: '/contact',  icon: 'fa-phone-volume',   label: t('Contact', 'যোগাযোগ') },
    ],
  };

  const links = user ? (navLinks[user.role] || navLinks.owner) : [];

  const isLinkActive = (targetPath) => {
    if (currentPath === targetPath) return true;
    if (targetPath === '/center' && currentPath === '/workshop') return true;
    return false;
  };

  const getRoleDisplay = (role) => {
    if (role === 'center') return t('Service Technician', 'সার্ভিস টেকনিশিয়ান');
    if (role === 'admin') return t('System Admin', 'সিস্টেম অ্যাডমিন');
    return t('Vehicle Owner', 'গাড়ির মালিক');
  };

  const getRoleIcon = (role) => {
    if (role === 'center') return 'fa-screwdriver-wrench';
    if (role === 'admin') return 'fa-shield-halved';
    return 'fa-car-side';
  };

  return (
    <header className={`glass-header ${currentPath === '/auth' ? 'auth-navbar-transparent' : ''}`}>
      <div className={`navbar-inner ${currentPath === '/auth' ? 'auth-nav-wrapper' : ''} ${!user && currentPath !== '/auth' ? 'landing-nav-inner' : ''}`}>
        {/* Brand Logo - Aligned left */}
        <div
          className="navbar-brand logo-area"
          onClick={() => go('/')}
          role="button"
          tabIndex={0}
          aria-label="Speed Auto Care Home"
          onKeyDown={(e) => e.key === 'Enter' && go('/')}
        >
          <Logo size="sm" theme="dark" />
        </div>

        {/* Mobile toggle */}
        <button
          className="mobile-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          <i className={`fa-solid ${mobileOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
        </button>

        {/* Nav Links & User Controls */}
        <nav className={`navbar-actions nav-links ${!user && currentPath !== '/auth' ? 'landing-nav-actions' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
          {!user ? (
            <>
              {currentPath !== '/auth' && (
                <div className="nav-links-cluster">
                  <button
                    className={`nav-link ${currentPath === '/' ? 'active nav-home-active' : ''}`}
                    onClick={() => go('/')}
                  >
                    <i className="fa-solid fa-house"></i>
                    <span>{t('Home', 'হোম')}</span>
                    {currentPath === '/' && <span className="nav-active-green-dot" aria-hidden="true"></span>}
                  </button>
                  <button className={`nav-link ${currentPath === '/about' ? 'active' : ''}`} onClick={() => go('/about')}>
                    <i className="fa-solid fa-circle-info"></i>
                    <span>{t('About', 'আমাদের সম্পর্কে')}</span>
                  </button>
                  <button className={`nav-link ${currentPath === '/services' ? 'active' : ''}`} onClick={() => go('/services')}>
                    <i className="fa-solid fa-tags"></i>
                    <span>{t('Services', 'সার্ভিস')}</span>
                  </button>
                  <button className={`nav-link ${currentPath === '/parts' ? 'active' : ''}`} onClick={() => go('/parts')}>
                    <i className="fa-solid fa-gears"></i>
                    <span>{t('Parts', 'পার্টস')}</span>
                  </button>
                  <button className={`nav-link ${currentPath === '/offers' ? 'active' : ''}`} onClick={() => go('/offers')}>
                    <i className="fa-solid fa-gift"></i>
                    <span>{t('Offers', 'অফার')}</span>
                  </button>
                  <button className={`nav-link ${currentPath === '/gallery' ? 'active' : ''}`} onClick={() => go('/gallery')}>
                    <i className="fa-solid fa-images"></i>
                    <span>{t('Gallery', 'গ্যালারি')}</span>
                  </button>
                  <button className={`nav-link ${currentPath === '/contact' ? 'active' : ''}`} onClick={() => go('/contact')}>
                    <i className="fa-solid fa-phone-volume"></i>
                    <span>{t('Contact', 'যোগাযোগ')}</span>
                  </button>
                </div>
              )}
              <div className="nav-user-cluster">
                <button
                  type="button"
                  className={`lang-wheel-toggle ${lang === 'bn' ? 'is-bn' : 'is-en'}`}
                  onClick={toggleLang}
                  title="Switch Language (English / বাংলা)"
                  aria-label="Switch Language (English / বাংলা)"
                  aria-pressed={lang === 'bn'}
                >
                  <span className="lang-wheel-track-label">
                    {lang === 'en' ? 'বাংলা' : 'ENGLISH'}
                  </span>
                  <span className="lang-wheel-knob" aria-hidden="true">
                    <svg viewBox="0 0 64 64" width="100%" height="100%">
                      <circle cx="32" cy="32" r="30" fill="#1b2028" />
                      <circle cx="32" cy="32" r="20" fill="#0f141c" stroke="#94a3b8" strokeWidth="2.5" />
                      <circle cx="32" cy="32" r="6" fill="#f2b84b" />
                    </svg>
                  </span>
                </button>
                {currentPath !== '/auth' ? (
                  <button
                    className="btn btn-primary"
                    style={{ padding: '8px 18px', fontSize: '0.84rem', borderRadius: '999px' }}
                    onClick={() => {
                      if (currentPath === '/') {
                        window.dispatchEvent(new CustomEvent('carcarex-open-landing-signin'));
                      } else {
                        go('/');
                        setTimeout(() => {
                          window.dispatchEvent(new CustomEvent('carcarex-open-landing-signin'));
                        }, 120);
                      }
                    }}
                  >
                    <i className="fa-solid fa-right-to-bracket"></i>
                    <span>Sign In</span>
                  </button>
                ) : (
                  <button
                    className="nav-link"
                    onClick={() => go('/')}
                  >
                    <i className="fa-solid fa-house"></i>
                    <span>Home</span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Primary Navigation Links */}
              <div className="nav-links-cluster">
                {links.map((l) => (
                  <button
                    key={l.path}
                    className={`nav-link ${isLinkActive(l.path) ? 'active' : ''}`}
                    onClick={() => go(l.path)}
                  >
                    <i className={`fa-solid ${l.icon}`}></i>
                    <span>{l.label}</span>
                    {l.path === '/messages' && unreadCount > 0 && (
                      <span className="nav-unread-badge">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* User Account & Actions Cluster */}
              <div className="nav-user-cluster">
                <div
                  className="user-badge"
                  title={`Signed in as ${user.name} (${getRoleDisplay(user.role)})`}
                >
                  <span className={`user-role-pill role-${user.role}`}>
                    <i className={`fa-solid ${getRoleIcon(user.role)}`}></i>
                    <span className="user-role-text">{getRoleDisplay(user.role)}</span>
                  </span>
                  <span className="user-name">{user.name}</span>
                </div>

                <button
                  type="button"
                  className={`lang-wheel-toggle ${lang === 'bn' ? 'is-bn' : 'is-en'}`}
                  onClick={toggleLang}
                  title="Switch Language (English / বাংলা)"
                  aria-label="Switch Language (English / বাংলা)"
                  aria-pressed={lang === 'bn'}
                >
                  <span className="lang-wheel-track-label">
                    {lang === 'en' ? 'বাংলা' : 'ENGLISH'}
                  </span>
                  <span className="lang-wheel-knob" aria-hidden="true">
                    <svg viewBox="0 0 64 64" width="100%" height="100%">
                      <defs>
                        <radialGradient id="tireGrad" cx="50%" cy="50%" r="50%">
                          <stop offset="68%" stopColor="#1b2028" />
                          <stop offset="86%" stopColor="#353d49" />
                          <stop offset="100%" stopColor="#14181f" />
                        </radialGradient>
                        <linearGradient id="spokeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#f1f5f9" />
                          <stop offset="50%" stopColor="#cbd5e1" />
                          <stop offset="100%" stopColor="#64748b" />
                        </linearGradient>
                      </defs>
                      {/* Rubber Tire */}
                      <circle cx="32" cy="32" r="31" fill="url(#tireGrad)" />
                      <circle cx="32" cy="32" r="24" fill="none" stroke="#475569" strokeWidth="1.2" opacity="0.6" />
                      {/* Rim Barrel */}
                      <circle cx="32" cy="32" r="21" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
                      {/* 5 Split Alloy Spokes */}
                      <g fill="url(#spokeGrad)">
                        <path d="M30 12 L34 12 L36 27 L28 27 Z" />
                        <path d="M30 12 L34 12 L36 27 L28 27 Z" transform="rotate(72 32 32)" />
                        <path d="M30 12 L34 12 L36 27 L28 27 Z" transform="rotate(144 32 32)" />
                        <path d="M30 12 L34 12 L36 27 L28 27 Z" transform="rotate(216 32 32)" />
                        <path d="M30 12 L34 12 L36 27 L28 27 Z" transform="rotate(288 32 32)" />
                      </g>
                      {/* Center Hub & Lug Nuts */}
                      <circle cx="32" cy="32" r="7" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
                      <circle cx="32" cy="32" r="3" fill="#e2e8f0" />
                    </svg>
                  </span>
                </button>

                <button
                  className="nav-logout-btn"
                  onClick={() => { logout(); go('/auth'); }}
                  title="Sign out of Speed Auto Care"
                >
                  <i className="fa-solid fa-right-from-bracket"></i>
                  <span>{t('Logout', 'লগআউট')}</span>
                </button>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
