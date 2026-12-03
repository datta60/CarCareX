import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import Toast from './components/Toast';
import AuthPage from './pages/AuthPage';
import OwnerDashboard from './pages/OwnerDashboard';
import CenterDashboard from './pages/CenterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import MessagesPage from './pages/MessagesPage';
import ServicesPricingPage from './pages/ServicesPricingPage';
import OffersPage from './pages/OffersPage';
import PartsPage from './pages/PartsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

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

  const navigateTo = (path) => {
    window.location.hash = `#${path}`;
    setCurrentPath(path);
  };

  // Route normalization: safely fallback unknown routes to '/'
  const KNOWN_ROUTES = ['/', '/owner', '/center', '/workshop', '/admin', '/services', '/offers', '/parts', '/about', '/contact', '/messages', '/auth'];
  const normalizedPath = KNOWN_ROUTES.includes(currentPath) ? currentPath : '/';

  // Enforce auth route guard
  const activeRoute = !isAuthenticated ? '/auth' : normalizedPath === '/auth' ? '/' : normalizedPath;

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
      <main className={`main-container ${activeRoute === '/auth' ? 'auth-main-container' : ''}`} id="app-view">
        {activeRoute === '/auth' && (
          <AuthPage
            onAuthSuccess={(authUser) => {
              const target = authUser?.role === 'admin' ? '/admin' : authUser?.role === 'center' ? '/center' : '/owner';
              navigateTo(target);
            }}
            showToast={showToast}
          />
        )}

        {isAuthenticated && (activeRoute === '/admin' || (activeRoute === '/' && user?.role === 'admin')) && (
          <AdminDashboard showToast={showToast} />
        )}

        {isAuthenticated && (activeRoute === '/center' || activeRoute === '/workshop' || (activeRoute === '/' && user?.role === 'center')) && (
          <CenterDashboard onNavigate={navigateTo} showToast={showToast} />
        )}

        {isAuthenticated && (activeRoute === '/owner' || (activeRoute === '/' && (!user?.role || user?.role === 'owner'))) && (
          <OwnerDashboard
            onNavigate={navigateTo}
            showToast={showToast}
            preselectedBooking={preselectedBooking}
            onClearPreselectedBooking={() => setPreselectedBooking(null)}
          />
        )}

        {activeRoute === '/services' && isAuthenticated && (
          <ServicesPricingPage
            onNavigate={navigateTo}
            showToast={showToast}
            onBookService={(serviceId, categoryId, tier) => {
              setPreselectedBooking({ serviceId, categoryId, tier });
              navigateTo('/');
            }}
          />
        )}

        {activeRoute === '/offers' && isAuthenticated && (
          <OffersPage
            onNavigate={navigateTo}
            onBookService={(serviceId, categoryId, tier) => {
              setPreselectedBooking({ serviceId, categoryId, tier });
              navigateTo('/');
            }}
          />
        )}

        {activeRoute === '/parts' && isAuthenticated && (
          <PartsPage
            onNavigate={navigateTo}
            onBookService={(serviceId, categoryId, tier) => {
              setPreselectedBooking({ serviceId, categoryId, tier });
              navigateTo('/');
            }}
          />
        )}

        {activeRoute === '/about' && isAuthenticated && (
          <AboutPage onNavigate={navigateTo} />
        )}

        {activeRoute === '/contact' && isAuthenticated && (
          <ContactPage onNavigate={navigateTo} showToast={showToast} />
        )}

        {activeRoute === '/messages' && isAuthenticated && (
          <MessagesPage showToast={showToast} />
        )}
      </main>

      {/* AI Floating Chatbot */}
      <Chatbot onNavigate={navigateTo} isAuthPage={activeRoute === '/auth'} />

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
