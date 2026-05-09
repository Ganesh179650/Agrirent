import React from 'react';

export function Footer() {
  return (
    <footer style={{
      background: 'var(--white)',
      borderTop: '1px solid var(--gray-200)',
      padding: '2rem 1rem',
      marginTop: 'auto',
      textAlign: 'center'
    }}>
      <div className="container">
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--gray-800)' }}>
            Customer Care
          </h3>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '1.5rem',
            fontSize: '0.875rem',
            color: 'var(--gray-600)'
          }}>
            <a href="tel:9949411053" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 500 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              9949411053
            </a>
            <a href="mailto:gr179650@gmail.com" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 500 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
              gr179650@gmail.com
            </a>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '1rem' }}>
            © {new Date().getFullYear()} AgriRent. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
