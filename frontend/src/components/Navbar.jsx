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
      { path: '/messages', icon: 'fa-comments',       label: t('Messages', 'মেসেজ')  },
    ],
    center: [
      { path: '/center',   icon: 'fa-clipboard-list', label: t('Workshop Queue', 'ওয়ার্কশপ কিউ') },
      { path: '/services', icon: 'fa-tags',           label: t('Service Menu', 'সার্ভিস মেনু')   },
      { path: '/offers',   icon: 'fa-gift',           label: t('Offers', 'অফার') },
      { path: '/parts',    icon: 'fa-gears',          label: t('Parts', 'পার্টস') },
      { path: '/about',    icon: 'fa-circle-info',    label: t('About', 'আমাদের সম্পর্কে') },
      { path: '/messages', icon: 'fa-comments',       label: t('Messages', 'মেসেজ')       },
    ],
    admin: [
      { path: '/admin',    icon: 'fa-chart-line',     label: t('Control Room', 'কন্ট্রোল রুম') },
      { path: '/services', icon: 'fa-tags',           label: t('Service Menu', 'সার্ভিস মেনু') },
      { path: '/offers',   icon: 'fa-gift',           label: t('Offers', 'অফার') },
      { path: '/parts',    icon: 'fa-gears',          label: t('Parts', 'পার্টস') },
      { path: '/about',    icon: 'fa-circle-info',    label: t('About', 'আমাদের সম্পর্কে') },
    ],
  };

  const links = user ? (navLinks[user.role] || navLinks.owner) : [];

  const isLinkActive = (targetPath) => {
    if (currentPath === targetPath) return true;
    if (targetPath === '/owner' && currentPath === '/') return true;
    if (targetPath === '/center' && (currentPath === '/' || currentPath === '/workshop')) return true;
    if (targetPath === '/admin' && currentPath === '/') return true;
    return false;
  };

  const getRoleDisplay = (role) => {
    if (role === 'center') return 'Service Technician';
    if (role === 'admin') return 'System Admin';
    return 'Vehicle Owner';
  };

  const getRoleIcon = (role) => {
    if (role === 'center') return 'fa-screwdriver-wrench';
    if (role === 'admin') return 'fa-shield-halved';
    return 'fa-car-side';
  };

  return (
    <header className={`glass-header ${currentPath === '/auth' ? 'auth-navbar-transparent' : ''}`}>
      <div className={`navbar-inner ${currentPath === '/auth' ? 'auth-nav-wrapper' : ''}`}>
        {/* Brand Logo - Aligned left */}
        <div
          className="navbar-brand logo-area"
          onClick={() => go('/')}
          role="button"
          tabIndex={0}
          aria-label="CarCareX Home"
          onKeyDown={(e) => e.key === 'Enter' && go('/')}
        >
          <Logo size="sm" theme="dark" />
        </div>

        {/* Mobile toggle (only when user is authenticated) */}
        {user && (
          <button
            className="mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            <i className={`fa-solid ${mobileOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
          </button>
        )}

        {/* Nav Links & User Controls - Pushed to the right */}
        <nav className={`navbar-actions nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
          {!user ? (
            currentPath !== '/auth' ? (
              <button
                className="nav-link"
                onClick={() => go('/auth')}
              >
                <i className="fa-solid fa-right-to-bracket"></i>
                <span>Sign In</span>
              </button>
            ) : null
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
                  className="btn btn-sm btn-secondary"
                  onClick={toggleLang}
                  title="Switch Language (English / বাংলা)"
                  style={{ padding: '6px 10px', fontSize: '0.76rem', fontWeight: 700, borderRadius: '8px' }}
                >
                  {lang === 'en' ? 'EN | বাংলা' : 'বাংলা | EN'}
                </button>

                <button
                  className="nav-logout-btn"
                  onClick={() => { logout(); go('/auth'); }}
                  title="Sign out of CarCareX"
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
