import React, { useState, useEffect } from 'react';
import { listings, requests } from '../utils/api';

export function ListingDetailPage({ auth, toast, navigate, params }) {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({
    start_date: '',
    start_time: '',
    acres: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadListing();
  }, [params.id]);

  const loadListing = async () => {
    try {
      setLoading(true);
      const data = await listings.getById(params.id);
      setListing(data.listing);
    } catch (err) {
      toast.error('Failed to load listing');
      navigate('#/browse');
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <h2>Listing not found</h2>
        <button onClick={() => navigate('#/browse')} className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Browse Equipment
        </button>
      </div>
    );
  }

  const isOwner = auth.user?.id === listing.owner_id;

  return (
    <div className="container" style={{ padding: '2rem 1rem' }}>
      <button
        onClick={() => navigate('#/browse')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'none',
          border: 'none',
          color: 'var(--gray-600)',
          marginBottom: '1.5rem',
          cursor: 'pointer'
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m15 18-6-6 6-6"/>
        </svg>
        Back to Browse
      </button>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 400px',
        gap: '2rem',
        '@media (max-width: 900px)': { gridTemplateColumns: '1fr' }
      }}>
        {/* Left Column - Images & Details */}
        <div>
          {/* Main Image */}
          <div className="card" style={{ marginBottom: '1rem' }}>
            <div style={{
              aspectRatio: '16/10',
              overflow: 'hidden',
              borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0'
            }}>
              <img
                src={listing.images?.[0] || '/tractor.svg'}
                alt={listing.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            </div>

            {/* Thumbnail Gallery */}
            {listing.images?.length > 1 && (
              <div style={{ padding: '1rem', display: 'flex', gap: '0.5rem', overflowX: 'auto' }}>
                {listing.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`${listing.title} ${idx + 1}`}
                    style={{
                      width: '80px',
                      height: '60px',
                      objectFit: 'cover',
                      borderRadius: 'var(--radius)',
                      cursor: 'pointer',
                      border: idx === 0 ? '2px solid var(--primary)' : '2px solid transparent'
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
              Description
            </h2>
            <p style={{ color: 'var(--gray-600)', lineHeight: 1.6 }}>
              {listing.description || 'No description provided.'}
            </p>
          </div>
        </div>

        {/* Right Column - Info & Actions */}
        <div>
          <div className="card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
            <span className="badge badge-info">{listing.category}</span>
            
            <h1 style={{
              fontSize: '1.5rem',
              fontWeight: 700,
              margin: '0.75rem 0'
            }}>
              {listing.title}
            </h1>

            <div style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '0.25rem',
              marginBottom: '1rem'
            }}>
              <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)' }}>
                ₹{listing.price}
              </span>
              <span style={{ color: 'var(--gray-500)' }}>/ {listing.price_unit}</span>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--gray-600)',
              marginBottom: '1.5rem'
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              {listing.location}
            </div>

            <div style={{
              padding: '1rem',
              background: 'var(--gray-50)',
              borderRadius: 'var(--radius)',
              marginBottom: '1.5rem'
            }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem' }}>
                Owner Information
              </h3>
              <p style={{ fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                <strong>{listing.owner_name}</strong>
              </p>
              {listing.owner_phone && (
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                  📞 {listing.owner_phone}
                </p>
              )}
            </div>

            {isOwner ? (
              <button
                onClick={() => navigate(`#/edit/${listing.id}`)}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                Edit Listing
              </button>
            ) : (
              <>
                {listing.owner_phone && (
                  <a
                    href={`tel:${listing.owner_phone}`}
                    className="btn btn-primary"
                    style={{ width: '100%', textDecoration: 'none', marginBottom: '0.75rem' }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '0.5rem' }}>
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                    </svg>
                    Call Owner
                  </a>
                )}

                {!auth.isAuthenticated ? (
                  <button
                    onClick={() => navigate('#/login')}
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                  >
                    Login to Send Request
                  </button>
                ) : auth.isFarmer ? (
                  showRequestForm ? (
                    <div style={{ marginTop: '0.5rem' }}>
                      <form onSubmit={handleRequest}>
                        <div style={{ marginBottom: '0.75rem' }}>
                          <label className="form-label">Start Date *</label>
                          <input
                            type="date"
                            className="form-input"
                            min={today}
                            value={requestForm.start_date}
                            onChange={(e) => setRequestForm({ ...requestForm, start_date: e.target.value })}
                            required
                          />
                        </div>
                        <div style={{ marginBottom: '0.75rem' }}>
                          <label className="form-label">Start Time *</label>
                          <input
                            type="time"
                            className="form-input"
                            value={requestForm.start_time}
                            onChange={(e) => setRequestForm({ ...requestForm, start_time: e.target.value })}
                            required
                          />
                        </div>
                        <div style={{ marginBottom: '0.75rem' }}>
                          <label className="form-label">How many acres? *</label>
                          <input
                            type="number"
                            className="form-input"
                            value={requestForm.acres}
                            onChange={(e) => setRequestForm({ ...requestForm, acres: e.target.value })}
                            placeholder="Enter number of acres"
                            min="0.1"
                            step="0.1"
                            required
                          />
                        </div>
                        <div style={{ marginBottom: '0.75rem' }}>
                          <label className="form-label">Message to Owner (optional)</label>
                          <textarea
                            className="form-input form-textarea"
                            value={requestForm.message}
                            onChange={(e) => setRequestForm({ ...requestForm, message: e.target.value })}
                            placeholder="Tell the owner about your rental needs..."
                            style={{ minHeight: '80px' }}
                          />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => setShowRequestForm(false)}
                            className="btn btn-secondary"
                            style={{ flex: 1 }}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={submitting}
                            style={{ flex: 1 }}
                          >
                            {submitting ? 'Sending...' : 'Send Request'}
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowRequestForm(true)}
                      className="btn btn-primary"
                      style={{ width: '100%', background: 'var(--success)' }}
                      disabled={listing.status !== 'available'}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '0.5rem' }}>
                        <path d="M5 12h14"/><path d="M12 5v14"/>
                      </svg>
                      {listing.status === 'available' ? 'Send Rental Request' : 'Not Available'}
                    </button>
                  )
                ) : null}
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );

  async function handleRequest(e) {
    e.preventDefault();
    if (!auth.isAuthenticated) {
      navigate('#/login');
      return;
    }
    if (!auth.isFarmer) {
      toast.error('Only farmers can send rental requests');
      return;
    }

    setSubmitting(true);
    try {
      await requests.create({
        listing_id: listing.id,
        ...requestForm
      });
      toast.success('Rental request sent successfully!');
      setShowRequestForm(false);
      navigate('#/dashboard');
    } catch (err) {
      toast.error(err.message || 'Failed to send request');
    } finally {
      setSubmitting(false);
    }
  }
}
