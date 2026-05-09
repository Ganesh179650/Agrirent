import React, { useState } from 'react';

export function Header({ auth, navigate, installApp }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [];
  
  if (auth.isAuthenticated) {
    if (auth.isFarmer) {
      navItems.push({ label: 'Browse', path: '#/browse', icon: 'search' });
    }
    navItems.push({ label: 'Dashboard', path: '#/dashboard', icon: 'layout' });
    navItems.push({ label: 'Profile', path: '#/profile', icon: 'user' });
  } else {
    navItems.push(
      { label: 'Browse', path: '#/browse', icon: 'search' },
      { label: 'Login', path: '#/login', icon: 'log-in' },
      { label: 'Register', path: '#/register', icon: 'user-plus' }
    );
  }

  const getIcon = (name) => {
    const icons = {
      search: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
      layout: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>,
      plus: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
      user: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
      'log-in': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/></svg>,
      'user-plus': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>,
      'log-out': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>,
      menu: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>,
      x: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
      download: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
    };
    return icons[name] || null;
  };

  return (
    <header style={{
      background: 'white',
      borderBottom: '1px solid var(--gray-200)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="container">
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '64px'
        }}>
          <a href="#/" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'var(--primary)'
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 17h13.5a2.5 2.5 0 0 1 0 5v-5"/>
              <path d="M3 17v-5h13.5"/>
              <path d="M6 12V7a2 2 0 0 1 2-2h6l4 4v3"/>
              <circle cx="6.5" cy="17.5" r="2.5"/>
              <circle cx="16.5" cy="17.5" r="2.5"/>
            </svg>
            AgriRent
          </a>

          {/* Desktop Navigation */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem'
          }} className="desktop-nav">
            {navItems.map(item => (
              <a
                key={item.path}
                href={item.path}
                className="nav-link"
              >
                {getIcon(item.icon)}
                {item.label}
              </a>
            ))}
            {installApp && (
              <button
                onClick={installApp}
                className="nav-link"
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600 }}
              >
                {getIcon('download')}
                Install App
              </button>
            )}
            {auth.isAuthenticated && (
              <button
                onClick={auth.logout}
                className="nav-link"
                style={{ background: 'none', border: 'none' }}
              >
                {getIcon('log-out')}
                Logout
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'flex',
              padding: '0.5rem',
              background: 'none',
              border: 'none',
              color: 'var(--gray-600)'
            }}
            className="mobile-menu-btn"
          >
            {getIcon(mobileMenuOpen ? 'x' : 'menu')}
          </button>
        </nav>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
            padding: '0.5rem 0 1rem',
            borderTop: '1px solid var(--gray-200)'
          }} className="mobile-nav">
            {navItems.map(item => (
              <a
                key={item.path}
                href={item.path}
                className="nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                {getIcon(item.icon)}
                {item.label}
              </a>
            ))}
            {auth.isAuthenticated && (
              <button
                onClick={() => { auth.logout(); setMobileMenuOpen(false); }}
                className="nav-link"
                style={{ background: 'none', border: 'none', width: '100%', justifyContent: 'flex-start' }}
              >
                {getIcon('log-out')}
                Logout
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom Navigation for Mobile */}
      <div className="bottom-nav">
        {navItems.slice(0, 4).map(item => (
          <a
            key={item.path}
            href={item.path}
            className={`bottom-nav-item ${window.location.hash === item.path ? 'active' : ''}`}
          >
            {getIcon(item.icon)}
            <span style={{ fontSize: '0.625rem', marginTop: '0.25rem' }}>{item.label}</span>
          </a>
        ))}
        {installApp && (
          <button
            onClick={installApp}
            className="bottom-nav-item"
            style={{ background: 'none', border: 'none', color: 'var(--primary)' }}
          >
            {getIcon('download')}
            <span style={{ fontSize: '0.625rem', marginTop: '0.25rem' }}>Install</span>
          </button>
        )}
      </div>

      <style>{`
        .bottom-nav {
          display: none;
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: 64px;
          background: white;
          border-top: 1px solid var(--gray-200);
          z-index: 1000;
          padding-bottom: env(safe-area-inset-bottom);
        }

        .bottom-nav-item {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: var(--gray-500);
          text-decoration: none;
          transition: color 0.2s;
        }

        .bottom-nav-item.active {
          color: var(--primary);
        }

        @media (min-width: 768px) {
          .desktop-nav {
            display: flex !important;
          }
          .mobile-menu-btn,
          .mobile-nav-menu,
          .bottom-nav {
            display: none !important;
          }
        }
        @media (max-width: 767px) {
          .desktop-nav {
            display: none !important;
          }
          .bottom-nav {
            display: flex !important;
          }
          .main-content {
            padding-bottom: 80px !important;
          }
        }
      `}</style>
    </header>
  );
}
