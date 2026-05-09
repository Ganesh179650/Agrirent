import React, { useState, useEffect } from 'react';
import { listings } from '../utils/api';

export function BrowsePage({ auth, toast, navigate, params }) {
  const [allListings, setAllListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: params.category || '',
    location: params.location || '',
    minPrice: '',
    maxPrice: '',
    search: params.search || ''
  });

  const categories = ['Tractor', 'Harvester', 'Seeder', 'Sprayer', 'Plough', 'Cultivator', 'Baler', 'Mower', 'Tiller', 'Other'];

  useEffect(() => {
    loadListings();
  }, []);

  const loadListings = async () => {
    try {
      setLoading(true);
      const data = await listings.getAll();
      setAllListings(data.listings);
    } catch (err) {
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const filteredListings = allListings.filter(listing => {
    if (filters.category && listing.category !== filters.category) return false;
    if (filters.location && !listing.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
    if (filters.minPrice && listing.price < parseFloat(filters.minPrice)) return false;
    if (filters.maxPrice && listing.price > parseFloat(filters.maxPrice)) return false;
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        listing.title.toLowerCase().includes(searchLower) ||
        listing.description?.toLowerCase().includes(searchLower) ||
        listing.category.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const clearFilters = () => {
    setFilters({ category: '', location: '', minPrice: '', maxPrice: '', search: '' });
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem' }}>
      <h1 style={{
        fontSize: '1.875rem',
        fontWeight: 700,
        marginBottom: '1.5rem'
      }}>
        Browse Equipment
      </h1>

      {/* Filters */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem'
        }}>


          <div>
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Location</label>
            <input
              type="text"
              className="form-input"
              placeholder="City or state..."
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div>
              <label className="form-label">Min ₹</label>
              <input
                type="number"
                className="form-input"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Max ₹</label>
              <input
                type="number"
                className="form-input"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              />
            </div>
          </div>
        </div>

        {Object.values(filters).some(v => v) && (
          <button
            onClick={clearFilters}
            style={{
              marginTop: '1rem',
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Results count */}
      <p style={{
        fontSize: '0.875rem',
        color: 'var(--gray-500)',
        marginBottom: '1rem'
      }}>
        Showing {filteredListings.length} of {allListings.length} listings
      </p>

      {/* Listings Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="spinner" />
        </div>
      ) : filteredListings.length > 0 ? (
        <div className="grid-listings">
          {filteredListings.map(listing => (
            <ListingCard
              key={listing.id}
              listing={listing}
              onClick={() => navigate(`#/listing/${listing.id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--gray-400)" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.35-4.35"/>
          </svg>
          <h3>No listings found</h3>
          <p>Try adjusting your filters or search criteria</p>
        </div>
      )}
    </div>
  );
}

function ListingCard({ listing, onClick }) {
  const mainImage = listing.images?.[0] || '/tractor.svg';

  return (
    <div
      className="card"
      onClick={onClick}
      style={{
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        ':hover': {
          transform: 'translateY(-4px)',
          boxShadow: 'var(--shadow-lg)'
        }
      }}
    >
      <div style={{
        aspectRatio: '16/10',
        overflow: 'hidden',
        borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0'
      }}>
        <img
          src={mainImage}
          alt={listing.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover'
          }}
        />
      </div>

      <div style={{ padding: '1rem' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '0.5rem'
        }}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>
              {listing.category}
            </span>
            <span className={`badge badge-${listing.status === 'available' ? 'success' : listing.status === 'rented' ? 'warning' : 'secondary'}`} style={{ fontSize: '0.7rem', textTransform: 'capitalize' }}>
              {listing.status}
            </span>
          </div>
          <span style={{
            fontSize: '1.125rem',
            fontWeight: 700,
            color: 'var(--primary)'
          }}>
            ₹{listing.price}<span style={{ fontSize: '0.75rem', fontWeight: 400 }}>/{listing.price_unit}</span>
          </span>
        </div>

        <h3 style={{
          fontSize: '1.125rem',
          fontWeight: 600,
          marginBottom: '0.5rem',
          lineHeight: 1.3
        }}>
          {listing.title}
        </h3>
        <p style={{
          fontSize: '0.875rem',
          color: 'var(--gray-500)',
          marginBottom: '0.75rem',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>
          {listing.description || 'No description available'}
        </p>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.375rem',
          fontSize: '0.875rem',
          color: 'var(--gray-600)'
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          {listing.location}
        </div>
      </div>
    </div>
  );
}
