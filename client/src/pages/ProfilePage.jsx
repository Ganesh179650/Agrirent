import React, { useState } from 'react';

export function ProfilePage({ auth, toast }) {
  const [formData, setFormData] = useState({
    name: auth.user?.name || '',
    email: auth.user?.email || '',
    location: auth.user?.location || ''
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await auth.updateProfile(formData);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const roleLabels = {
    farmer: 'Farmer',
    owner: 'Equipment Owner'
  };

  return (
    <div className="container" style={{ padding: '2rem 1rem', maxWidth: '600px' }}>
      <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '1.5rem' }}>
        Profile
      </h1>

      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            fontWeight: 700
          }}>
            {auth.user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{auth.user?.name}</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
              {roleLabels[auth.user?.role]}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                className="form-input"
                value={auth.user?.phone}
                disabled
                style={{ background: 'var(--gray-100)' }}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '0.25rem' }}>
                Phone number cannot be changed
              </p>
            </div>

            <div>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="form-label">Email (optional)</label>
              <input
                type="email"
                className="form-input"
                value={formData.email || auth.user?.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="form-label">Location (City, State)</label>
              <input
                type="text"
                className="form-input"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., Springfield, IL"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
            style={{ marginTop: '1.5rem', width: '100%' }}
          >
            {saving ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                Saving...
              </span>
            ) : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Account Info Card */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>
          Account Information
        </h3>
        <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
          <p style={{ marginBottom: '0.5rem' }}>
            <strong>Member since:</strong> {new Date(auth.user?.created_at || Date.now()).toLocaleDateString()}
          </p>
          <p style={{ marginBottom: '0.5rem' }}>
            <strong>Account type:</strong> {roleLabels[auth.user?.role]}
          </p>
          <p>
            <strong>User ID:</strong> {auth.user?.id?.slice(0, 8)}...
          </p>
        </div>
      </div>
    </div>
  );
}
