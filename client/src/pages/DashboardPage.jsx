import React, { useState, useEffect } from 'react';
import { listings, requests } from '../utils/api';

export function DashboardPage({ auth, toast, navigate }) {
  const [stats, setStats] = useState(null);
  const [listingsData, setListingsData] = useState([]);
  const [requestsData, setRequestsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const statsRes = await requests.getDashboardStats();
      setStats(statsRes.stats);

      if (auth.isOwner) {
        const listingsRes = await listings.getMyListings();
        setListingsData(listingsRes.listings);
        const requestsRes = await requests.getOwnerRequests();
        setRequestsData(requestsRes.requests);
      } else {
        const listingsRes = await listings.getAll();
        setListingsData(listingsRes.listings);
        const requestsRes = await requests.getFarmerRequests();
        setRequestsData(requestsRes.requests);
      }
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAction = async (requestId, status) => {
    try {
      await requests.updateStatus(requestId, status);
      toast.success(`Request ${status} successfully`);
      loadDashboardData();
    } catch (err) {
      toast.error(err.message || 'Failed to update request');
    }
  };

  const handleCompleteWork = async (requestId) => {
    try {
      await requests.completeWork(requestId);
      toast.success('Work marked as completed successfully');
      loadDashboardData();
    } catch (err) {
      toast.error(err.message || 'Failed to mark work as completed');
    }
  };

  const handleCancelWork = async (requestId) => {
    if (!window.confirm('Are you sure you want to cancel this accepted request?')) return;
    try {
      await requests.cancelWork(requestId);
      toast.success('Request cancelled successfully');
      loadDashboardData();
    } catch (err) {
      toast.error(err.message || 'Failed to cancel request');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'badge-warning',
      accepted: 'badge-success',
      rejected: 'badge-danger',
      completed: 'badge-info',
      cancelled: 'badge-danger'
    };
    return <span className={`badge ${styles[status]}`}>{status}</span>;
  };

  const getListingStatusBadge = (status) => {
    const styles = {
      available: 'badge-success',
      rented: 'badge-warning',
      maintenance: 'badge-info'
    };
    return <span className={`badge ${styles[status]}`}>{status}</span>;
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>
          Dashboard
        </h1>
        {auth.isOwner && (
          <button
            onClick={() => navigate('#/create')}
            className="btn btn-primary"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14"/><path d="M12 5v14"/>
            </svg>
            Add Equipment
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        {auth.isOwner ? (
          <StatCard
            title="Total Earned"
            value={`₹${stats?.totalEarnings?.toFixed(2) || '0.00'}`}
            icon="💰"
          />
        ) : (
          <StatCard
            title="Total Spent"
            value={`₹${stats?.totalSpent?.toFixed(2) || '0.00'}`}
            icon="💳"
          />
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--gray-200)' }}>
        <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')}>
          Overview
        </TabButton>
        <TabButton active={activeTab === 'listings'} onClick={() => setActiveTab('listings')}>
          Active Rentals
        </TabButton>
        <TabButton active={activeTab === 'requests'} onClick={() => setActiveTab('requests')}>
          {auth.isOwner ? 'Rental Requests' : 'My Requests'}
        </TabButton>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div>
          {auth.isOwner ? (
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>
                My Equipment (Active Rentals)
              </h3>
              {listingsData.length > 0 ? (
                <div className="grid-listings" style={{ marginBottom: '2rem' }}>
                  {listingsData.slice(0, 3).map(listing => (
                    <div key={listing.id} className="card" style={{ position: 'relative' }}>
                      <div style={{
                        position: 'absolute',
                        top: '0.75rem',
                        right: '0.75rem',
                        zIndex: 1
                      }}>
                        {getListingStatusBadge(listing.status)}
                      </div>
                      
                      <div style={{ aspectRatio: '16/10', overflow: 'hidden' }}>
                        <img
                          src={listing.images?.[0] || '/tractor.svg'}
                          alt={listing.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                      
                      <div style={{ padding: '1rem' }}>
                        <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{listing.title}</h3>
                        <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                          ₹{listing.price}/{listing.price_unit} • {listing.location}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--gray-500)', marginBottom: '1rem' }}>No equipment listed yet</p>
              )}
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>
                Available Equipment (Active Rentals)
              </h3>
              {listingsData.length > 0 ? (
                <div className="grid-listings" style={{ marginBottom: '2rem' }}>
                  {listingsData.slice(0, 6).map(listing => (
                    <div
                      key={listing.id}
                      className="card"
                      style={{ position: 'relative', cursor: 'pointer' }}
                      onClick={() => navigate(`#/listing/${listing.id}`)}
                    >
                      <div style={{
                        position: 'absolute',
                        top: '0.75rem',
                        right: '0.75rem',
                        zIndex: 1
                      }}>
                        {getListingStatusBadge(listing.status)}
                      </div>

                      <div style={{ aspectRatio: '16/10', overflow: 'hidden' }}>
                        <img
                          src={listing.images?.[0] || '/tractor.svg'}
                          alt={listing.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>

                      <div style={{ padding: '1rem' }}>
                        <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{listing.title}</h3>
                        <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                          ₹{listing.price}/{listing.price_unit} • {listing.location}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '0.25rem' }}>
                          Owner: {listing.owner_name}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--gray-500)', marginBottom: '1rem' }}>No equipment available</p>
              )}
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>
                Recent Activity
              </h3>
              {requestsData.slice(0, 5).length > 0 ? (
                requestsData.slice(0, 5).map(request => (
                  <RequestRow
                    key={request.id}
                    request={request}
                    isOwner={false}
                    onView={() => navigate(`#/listing/${request.listing_id}`)}
                    onComplete={handleCompleteWork}
                    onCancel={handleCancelWork}
                  />
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <p style={{ color: 'var(--gray-500)', marginBottom: '1rem' }}>
                    You haven't made any rental requests yet
                  </p>
                  <button
                    onClick={() => navigate('#/browse')}
                    className="btn btn-primary"
                  >
                    Browse Equipment
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'listings' && (
        auth.isOwner ? (
          <div className="grid-listings">
            {listingsData.map(listing => (
              <div key={listing.id} className="card" style={{ position: 'relative' }}>
                <div style={{
                  position: 'absolute',
                  top: '0.75rem',
                  right: '0.75rem',
                  zIndex: 1
                }}>
                  {getListingStatusBadge(listing.status)}
                </div>

                <div style={{ aspectRatio: '16/10', overflow: 'hidden' }}>
                  <img
                    src={listing.images?.[0] || '/tractor.svg'}
                    alt={listing.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                <div style={{ padding: '1rem' }}>
                  <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{listing.title}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.75rem' }}>
                    ₹{listing.price}/{listing.price_unit} • {listing.location}
                  </p>

                  {listing.pending_requests > 0 && (
                    <div style={{
                      padding: '0.5rem 0.75rem',
                      background: 'var(--warning)',
                      color: 'white',
                      borderRadius: 'var(--radius)',
                      fontSize: '0.75rem',
                      marginBottom: '0.75rem',
                      display: 'inline-block'
                    }}>
                      {listing.pending_requests} pending request{listing.pending_requests > 1 ? 's' : ''}
                    </div>
                  )}

                  <button
                    onClick={() => navigate(`#/edit/${listing.id}`)}
                    className="btn btn-secondary btn-sm"
                    style={{ width: '100%' }}
                  >
                    Edit Listing
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid-listings">
            {listingsData.map(listing => (
              <div
                key={listing.id}
                className="card"
                style={{ position: 'relative', cursor: 'pointer' }}
                onClick={() => navigate(`#/listing/${listing.id}`)}
              >
                <div style={{
                  position: 'absolute',
                  top: '0.75rem',
                  right: '0.75rem',
                  zIndex: 1
                }}>
                  {getListingStatusBadge(listing.status)}
                </div>

                <div style={{ aspectRatio: '16/10', overflow: 'hidden' }}>
                  <img
                    src={listing.images?.[0] || '/tractor.svg'}
                    alt={listing.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                <div style={{ padding: '1rem' }}>
                  <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{listing.title}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                    ₹{listing.price}/{listing.price_unit} • {listing.location}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '0.25rem' }}>
                    Owner: {listing.owner_name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {activeTab === 'requests' && (
        <div>
          {requestsData.length > 0 ? (
            requestsData.map(request => (
              <RequestRow
                key={request.id}
                request={request}
                isOwner={auth.isOwner}
                onAction={handleRequestAction}
                onView={() => navigate(`#/listing/${request.listing_id}`)}
                onComplete={handleCompleteWork}
                onCancel={handleCancelWork}
              />
            ))
          ) : (
            <p style={{ color: 'var(--gray-500)', textAlign: 'center', padding: '2rem' }}>
              No requests found
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{icon}</div>
      <div style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>{value}</div>
      <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>{title}</div>
    </div>
  );
}

function TabButton({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '0.75rem 1rem',
        background: 'none',
        border: 'none',
        borderBottom: active ? '2px solid var(--primary)' : '2px solid transparent',
        color: active ? 'var(--primary)' : 'var(--gray-500)',
        fontWeight: active ? 600 : 400,
        cursor: 'pointer'
      }}
    >
      {children}
    </button>
  );
}

function RequestRow({ request, isOwner, onAction, onView, onComplete, onCancel }) {
  const statusColors = {
    pending: 'var(--warning)',
    accepted: 'var(--success)',
    rejected: 'var(--danger)',
    completed: 'var(--info)',
    cancelled: 'var(--danger)'
  };

  return (
    <div className="card" style={{ padding: '1rem', marginBottom: '0.75rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <img
        src={request.images?.[0] || '/tractor.svg'}
        alt={request.listing_title}
        style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: 'var(--radius)', cursor: 'pointer' }}
        onClick={onView}
      />
      
      <div style={{ flex: 1, minWidth: 0 }}>
        <h4
          style={{ fontWeight: 600, marginBottom: '0.25rem', cursor: 'pointer', ':hover': { color: 'var(--primary)' } }}
          onClick={onView}
        >
          {request.listing_title}
        </h4>
        
        <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
          {new Date(request.start_date).toLocaleDateString()} {request.start_time ? `at ${request.start_time}` : ''}
          {' • '}
          {request.acres ? `${request.acres} acres • ` : ''}
          <strong>₹{request.total_price?.toFixed(2)}</strong>
        </p>
        {request.message && (
          <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginTop: '0.25rem', fontStyle: 'italic' }}>
            "{request.message}"
          </p>
        )}
        
        <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', display: 'flex', alignItems: 'center' }}>
          {isOwner ? `From: ${request.farmer_name}` : `Owner: ${request.owner_name}`}
          {isOwner && request.farmer_phone && (
            <a href={`tel:${request.farmer_phone}`} style={{ marginLeft: '1rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>
              📞 Call Farmer
            </a>
          )}
          {!isOwner && request.owner_phone && (
            <a href={`tel:${request.owner_phone}`} style={{ marginLeft: '1rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>
              📞 Call Owner
            </a>
          )}
        </p>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span
          className="badge"
          style={{
            background: statusColors[request.status] + '20',
            color: statusColors[request.status]
          }}
        >
          {request.status}
        </span>
        
        {isOwner && request.status === 'pending' && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => onAction(request.id, 'accepted')}
              className="btn btn-primary btn-sm"
            >
              Accept
            </button>
            <button
              onClick={() => onAction(request.id, 'rejected')}
              className="btn btn-danger btn-sm"
            >
              Reject
            </button>
          </div>
        )}

        {!isOwner && request.status === 'accepted' && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => onComplete(request.id)}
              className="btn btn-primary btn-sm"
            >
              Complete Work
            </button>
            <button
              onClick={() => onCancel(request.id)}
              className="btn btn-danger btn-sm"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
