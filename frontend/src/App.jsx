import { useState, useEffect, lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import Toast from './components/Toast';

const loadLandingPage = () => import('./pages/LandingPage');
const loadOwnerDashboard = () => import('./pages/OwnerDashboard');
const loadCenterDashboard = () => import('./pages/CenterDashboard');
const loadAdminDashboard = () => import('./pages/AdminDashboard');
const loadMessagesPage = () => import('./pages/MessagesPage');
const loadServicesPage = () => import('./pages/ServicesPricingPage');
const loadOffersPage = () => import('./pages/OffersPage');
const loadPartsPage = () => import('./pages/PartsPage');
const loadAboutPage = () => import('./pages/AboutPage');
const loadGalleryPage = () => import('./pages/GalleryPage');
const loadContactPage = () => import('./pages/ContactPage');

const LandingPage = lazy(loadLandingPage);
const OwnerDashboard = lazy(loadOwnerDashboard);
const CenterDashboard = lazy(loadCenterDashboard);
const AdminDashboard = lazy(loadAdminDashboard);
const MessagesPage = lazy(loadMessagesPage);
const ServicesPricingPage = lazy(loadServicesPage);
const OffersPage = lazy(loadOffersPage);
const PartsPage = lazy(loadPartsPage);
const AboutPage = lazy(loadAboutPage);
const GalleryPage = lazy(loadGalleryPage);
const ContactPage = lazy(loadContactPage);

const PageLoaderFallback = () => (
  <div
    style={{
      minHeight: '55vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#cbd5e1',
      fontSize: '0.92rem',
      gap: '10px',
    }}
  >
    <i className="fa-solid fa-spinner fa-spin" style={{ color: '#f2b84b' }}></i>
    <span>Loading page...</span>
  </div>
);

function AppContent() {
  const { user, isAuthenticated } = useAuth();
  const [currentPath, setCurrentPath] = useState(() => {
    const hash = window.location.hash || '#/';
    return hash.replace('#', '') || '/';
  });
  const [toasts, setToasts] = useState([]);
  const [preselectedBooking, setPreselectedBooking] = useState(null);

  // Toast notification helper
  const showToast = (message, type = 'info') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto dismiss after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync hash routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash || '#/';
      const path = hash.replace('#', '') || '/';
      setCurrentPath(path);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Preload authenticated route chunks in background so tab switching is instant
  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const timer = setTimeout(() => {
      const roleLoader =
        user?.role === 'admin'
          ? loadAdminDashboard
          : user?.role === 'center'
            ? loadCenterDashboard
            : loadOwnerDashboard;
      Promise.allSettled([
        loadLandingPage(),
        roleLoader(),
        loadServicesPage(),
        loadOffersPage(),
        loadPartsPage(),
        loadAboutPage(),
        loadContactPage(),
        loadMessagesPage(),
      ]);
    }, 250);
    return () => clearTimeout(timer);
  }, [isAuthenticated, user?.role]);

  const navigateTo = (path) => {
    window.location.hash = `#${path}`;
    setCurrentPath(path);
  };

  // Route normalization: safely fallback unknown routes to '/'
  const KNOWN_ROUTES = ['/', '/owner', '/center', '/workshop', '/admin', '/services', '/offers', '/parts', '/about', '/gallery', '/contact', '/messages'];
  const normalizedPath = KNOWN_ROUTES.includes(currentPath) ? currentPath : '/';

  // Enforce auth route guard: '/' and public info pages are always accessible; unauthenticated protected routes redirect to '/'
  const PUBLIC_ROUTES = ['/', '/services', '/offers', '/parts', '/about', '/gallery', '/contact'];
  const activeRoute = isAuthenticated
    ? normalizedPath
    : (PUBLIC_ROUTES.includes(normalizedPath) ? normalizedPath : '/');

  // Apply unified dark frosted glass theme across all public pages and role dashboards
  useEffect(() => {
    document.body.classList.add('has-dashboard-video');
    return () => {
      document.body.classList.remove('has-dashboard-video');
    };
  }, []);

  // Ensure URL hash reflects '/' when unauthenticated user hits a protected route
  useEffect(() => {
    if (!isAuthenticated && !PUBLIC_ROUTES.includes(normalizedPath)) {
      window.location.hash = '#/';
    }
  }, [isAuthenticated, normalizedPath]);

  return (
    <>
      {/* Background Glowing Ambient Orbs */}
      <div className="glow-bg-orbs">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      {/* Main Top Header Navbar */}
      <Navbar currentPath={activeRoute} onNavigate={navigateTo} />

      {/* Main View Router */}
      <main className="main-container" id="app-view">
        <Suspense fallback={<PageLoaderFallback />}>
        {activeRoute === '/' && (
          <LandingPage
            onNavigate={navigateTo}
            showToast={showToast}
            onBookService={(serviceId, categoryId, tier) => {
              if (!isAuthenticated) {
                window.dispatchEvent(new CustomEvent('carcarex-open-landing-signin'));
                return;
              }
              setPreselectedBooking({ serviceId, categoryId, tier });
              navigateTo('/owner');
            }}
          />
        )}

        {isAuthenticated && activeRoute === '/admin' && (
          <AdminDashboard showToast={showToast} />
        )}

        {isAuthenticated && (activeRoute === '/center' || activeRoute === '/workshop') && (
          <CenterDashboard onNavigate={navigateTo} showToast={showToast} />
        )}

        {isAuthenticated && activeRoute === '/owner' && (
          <OwnerDashboard
            onNavigate={navigateTo}
            showToast={showToast}
            preselectedBooking={preselectedBooking}
            onClearPreselectedBooking={() => setPreselectedBooking(null)}
          />
        )}

        {activeRoute === '/services' && (
          <ServicesPricingPage
            onNavigate={navigateTo}
            showToast={showToast}
            onBookService={(serviceId, categoryId, tier) => {
              if (!isAuthenticated) {
                navigateTo('/');
                setTimeout(() => window.dispatchEvent(new CustomEvent('carcarex-open-landing-signin')), 120);
                return;
              }
              setPreselectedBooking({ serviceId, categoryId, tier });
              navigateTo('/owner');
            }}
          />
        )}

        {activeRoute === '/offers' && (
          <OffersPage
            onNavigate={navigateTo}
            onBookService={(serviceId, categoryId, tier) => {
              if (!isAuthenticated) {
                navigateTo('/');
                setTimeout(() => window.dispatchEvent(new CustomEvent('carcarex-open-landing-signin')), 120);
                return;
              }
              setPreselectedBooking({ serviceId, categoryId, tier });
              navigateTo('/owner');
            }}
          />
        )}

        {activeRoute === '/parts' && (
          <PartsPage
            onNavigate={navigateTo}
            onBookService={(serviceId, categoryId, tier) => {
              if (!isAuthenticated) {
                navigateTo('/');
                setTimeout(() => window.dispatchEvent(new CustomEvent('carcarex-open-landing-signin')), 120);
                return;
              }
              setPreselectedBooking({ serviceId, categoryId, tier });
              navigateTo('/owner');
            }}
          />
        )}

        {activeRoute === '/about' && (
          <AboutPage onNavigate={navigateTo} />
        )}

        {activeRoute === '/gallery' && (
          <GalleryPage onNavigate={navigateTo} />
        )}

        {activeRoute === '/contact' && (
          <ContactPage onNavigate={navigateTo} showToast={showToast} />
        )}

        {activeRoute === '/messages' && isAuthenticated && (
          <MessagesPage showToast={showToast} />
        )}
        </Suspense>
      </main>

      {/* AI Floating Chatbot */}
      <Chatbot onNavigate={navigateTo} isAuthPage={false} />

      {/* Toast Notification Container */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
