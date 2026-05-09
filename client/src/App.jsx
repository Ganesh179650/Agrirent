import React, { useState, useEffect } from 'react';
import { useAuth } from './hooks/useAuth';
import { useToast } from './hooks/useToast';
import { Header } from './components/Header';
import { ToastContainer } from './components/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { BrowsePage } from './pages/BrowsePage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import { CreateListingPage } from './pages/CreateListingPage';
import { EditListingPage } from './pages/EditListingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { Footer } from './components/Footer';

function App() {
  const [route, setRoute] = useState({ page: 'landing', params: {} });
  const auth = useAuth();
  const toast = useToast();
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const installApp = async () => {
    if (!deferredPrompt) {
      alert('To install this app on your mobile/desktop:\n\n1. Use Chrome or Edge browser.\n2. Note: Automatic install requires HTTPS. Since you are on a local network (HTTP), you may need to use "Add to Home Screen" from your browser menu manually.\n3. On iPhone: Tap the Share button and select "Add to Home Screen".');
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1) || '/';
      const [path, ...rest] = hash.split('?');
      const params = Object.fromEntries(new URLSearchParams(rest.join('?')));

      if (path === '/' || path === '') {
        setRoute({ page: 'landing', params });
      } else if (path === '/login') {
        setRoute({ page: 'login', params });
      } else if (path === '/register') {
        setRoute({ page: 'register', params });
      } else if (path === '/browse') {
        setRoute({ page: 'browse', params });
      } else if (path.startsWith('/listing/')) {
        setRoute({ page: 'listing', params: { id: path.split('/')[2], ...params } });
      } else if (path === '/create') {
        setRoute({ page: 'create', params });
      } else if (path.startsWith('/edit/')) {
        setRoute({ page: 'edit', params: { id: path.split('/')[2], ...params } });
      } else if (path === '/dashboard') {
        setRoute({ page: 'dashboard', params });
      } else if (path === '/profile') {
        setRoute({ page: 'profile', params });
      } else {
        setRoute({ page: 'landing', params });
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (path) => {
    window.location.hash = path;
  };

  const renderPage = () => {
    const pageProps = { auth, toast, navigate, params: route.params };

    switch (route.page) {
      case 'landing':
        return <LandingPage {...pageProps} />;
      case 'login':
        return auth.isAuthenticated ? <LandingPage {...pageProps} /> : <LoginPage {...pageProps} />;
      case 'register':
        return auth.isAuthenticated ? <LandingPage {...pageProps} /> : <RegisterPage {...pageProps} />;
      case 'browse':
        return <BrowsePage {...pageProps} />;
      case 'listing':
        return <ListingDetailPage {...pageProps} />;
      case 'create':
        return auth.isOwner ? <CreateListingPage {...pageProps} /> : <LandingPage {...pageProps} />;
      case 'edit':
        return auth.isOwner ? <EditListingPage {...pageProps} /> : <LandingPage {...pageProps} />;
      case 'dashboard':
        return auth.isAuthenticated ? <DashboardPage {...pageProps} /> : <LoginPage {...pageProps} />;
      case 'profile':
        return auth.isAuthenticated ? <ProfilePage {...pageProps} /> : <LoginPage {...pageProps} />;
      default:
        return <LandingPage {...pageProps} />;
    }
  };

  return (
    <div className="app" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header auth={auth} navigate={navigate} installApp={!isStandalone ? installApp : null} />
      <main className="main-content" style={{ flex: 1 }}>
        {renderPage()}
      </main>
      <Footer />
      <ToastContainer toasts={toast.toasts} removeToast={toast.removeToast} />
    </div>
  );
}

export default App;
