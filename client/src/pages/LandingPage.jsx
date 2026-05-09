import React from 'react';

export function LandingPage({ auth, navigate }) {
  const features = [
    {
      icon: 'search',
      title: 'Find Equipment',
      description: 'Browse thousands of farming machinery available for rent in your area'
    },
    {
      icon: 'calendar',
      title: 'Easy Booking',
      description: 'Send rental requests with your preferred dates in just a few clicks'
    },
    {
      icon: 'shield',
      title: 'Trusted Platform',
      description: 'Verified owners and secure transactions for peace of mind'
    }
  ];

  const categories = [
    { name: 'Tractor', count: '1,200+' },
    { name: 'Harvester', count: '450+' },
    { name: 'Seeder', count: '320+' },
    { name: 'Sprayer', count: '280+' },
    { name: 'Plough', count: '560+' },
    { name: 'Cultivator', count: '410+' }
  ];

  const getIcon = (name) => {
    const icons = {
      search: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
      calendar: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>,
      shield: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>,
      arrow: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
    };
    return icons[name] || null;
  };

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
        color: 'white',
        padding: '4rem 1rem'
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 800,
            marginBottom: '1rem',
            lineHeight: 1.2
          }}>
            Rent Farm Machinery<br />When You Need It
          </h1>
          <p style={{
            fontSize: '1.25rem',
            opacity: 0.9,
            maxWidth: '600px',
            margin: '0 auto 2rem'
          }}>
            Connect with machinery owners and rent equipment at affordable prices. 
            No purchase necessary, just farm smarter.
          </p>
          <div style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={() => navigate('#/browse')}
              className="btn btn-lg"
              style={{
                background: 'white',
                color: 'var(--primary)',
                fontWeight: 600
              }}
            >
              Browse Equipment
              {getIcon('arrow')}
            </button>
            {!auth.isAuthenticated && (
              <button
                onClick={() => navigate('#/register')}
                className="btn btn-lg"
                style={{
                  background: 'transparent',
                  color: 'white',
                  border: '2px solid white'
                }}
              >
                Get Started
              </button>
            )}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '4rem 1rem', background: 'white' }}>
        <div className="container">
          <h2 style={{
            textAlign: 'center',
            fontSize: '2rem',
            fontWeight: 700,
            marginBottom: '3rem',
            color: 'var(--gray-900)'
          }}>
            How AgriRent Works
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2rem'
          }}>
            {features.map((feature, index) => (
              <div
                key={feature.title}
                style={{
                  textAlign: 'center',
                  padding: '2rem'
                }}
              >
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem'
                }}>
                  {getIcon(feature.icon)}
                </div>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'var(--primary)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  margin: '0 auto 1rem'
                }}>
                  {index + 1}
                </div>
                <h3 style={{
                  fontSize: '1.25rem',
                  fontWeight: 600,
                  marginBottom: '0.5rem'
                }}>
                  {feature.title}
                </h3>
                <p style={{ color: 'var(--gray-500)' }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section style={{ padding: '4rem 1rem', background: 'var(--gray-50)' }}>
        <div className="container">
          <h2 style={{
            textAlign: 'center',
            fontSize: '2rem',
            fontWeight: 700,
            marginBottom: '3rem'
          }}>
            Popular Equipment Categories
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
            gap: '1rem'
          }}>
            {categories.map(cat => (
              <button
                key={cat.name}
                onClick={() => navigate(`#/browse?category=${cat.name}`)}
                style={{
                  background: 'white',
                  border: '1px solid var(--gray-200)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.5rem 1rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  ':hover': {
                    borderColor: 'var(--primary)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                <h3 style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  marginBottom: '0.25rem'
                }}>
                  {cat.name}
                </h3>
                <p style={{
                  fontSize: '0.875rem',
                  color: 'var(--primary)',
                  fontWeight: 500
                }}>
                  {cat.count} listings
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        padding: '4rem 1rem',
        background: 'var(--gray-900)',
        color: 'white'
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{
            fontSize: '2rem',
            fontWeight: 700,
            marginBottom: '1rem'
          }}>
            Own Farm Machinery?
          </h2>
          <p style={{
            fontSize: '1.125rem',
            opacity: 0.8,
            maxWidth: '500px',
            margin: '0 auto 2rem'
          }}>
            List your equipment on AgriRent and start earning from your idle machinery
          </p>
          <button
            onClick={() => navigate(auth.isAuthenticated ? '#/create' : '#/register')}
            className="btn btn-lg"
            style={{
              background: 'var(--primary)',
              color: 'white'
            }}
          >
            List Your Equipment
            {getIcon('arrow')}
          </button>
        </div>
      </section>
    </div>
  );
}
