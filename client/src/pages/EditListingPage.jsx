import React, { useState, useEffect } from 'react';
import { listings } from '../utils/api';

export function EditListingPage({ auth, toast, navigate, params }) {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    price: '',
    price_unit: 'acre',
    location: '',
    status: 'available'
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const categories = ['Tractor', 'Harvester', 'Seeder', 'Sprayer', 'Plough', 'Cultivator', 'Baler', 'Mower', 'Tiller', 'Other'];
  const statuses = [
    { value: 'available', label: 'Available', color: 'var(--success)' },
    { value: 'rented', label: 'Rented', color: 'var(--warning)' },
    { value: 'maintenance', label: 'Maintenance', color: 'var(--gray-500)' }
  ];

  useEffect(() => {
    loadListing();
  }, [params.id]);

  const loadListing = async () => {
    try {
      const data = await listings.getById(params.id);
      const listing = data.listing;
      
      if (listing.owner_id !== auth.user?.id) {
        toast.error('You can only edit your own listings');
        navigate('#/dashboard');
        return;
      }

      setFormData({
        title: listing.title,
        category: listing.category,
        description: listing.description || '',
        price: listing.price,
        price_unit: listing.price_unit || 'acre',
        location: listing.location,
        status: listing.status
      });
      setExistingImages(listing.images || []);
    } catch (err) {
      toast.error('Failed to load listing');
      navigate('#/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleNewImageChange = (e) => {
    const files = Array.from(e.target.files);
    const totalImages = existingImages.length + newImages.length + files.length;
    
    if (totalImages > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    
    setNewImages(prev => [...prev, ...files]);
    
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(prev => [...prev, ...newPreviews]);
  };

  const removeExistingImage = (index) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, value);
      });
      formDataToSend.append('existing_images', JSON.stringify(existingImages));
      newImages.forEach(img => formDataToSend.append('images', img));

      await listings.update(params.id, formDataToSend);
      toast.success('Listing updated successfully!');
      navigate('#/dashboard');
    } catch (err) {
      toast.error(err.message || 'Failed to update listing');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      return;
    }

    try {
      await listings.delete(params.id);
      toast.success('Listing deleted successfully');
      navigate('#/dashboard');
    } catch (err) {
      toast.error(err.message || 'Failed to delete listing');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 1rem', maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 700 }}>
          Edit Equipment
        </h1>
        <button
          onClick={handleDelete}
          className="btn btn-danger"
        >
          Delete Listing
        </button>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div>
            <label className="form-label">Equipment Name *</label>
            <input
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                {statuses.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Price (₹) *</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="number"
                className="form-input"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                min="1"
                step="1"
                required
                style={{ flex: 1 }}
              />
              <select
                className="form-select"
                value={formData.price_unit}
                onChange={(e) => setFormData({ ...formData, price_unit: e.target.value })}
                style={{ width: 'auto' }}
              >
                <option value="acre">per acre</option>
                <option value="hour">per hour</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Location *</label>
            <input
              type="text"
              className="form-input"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="form-label">Description</label>
            <textarea
              className="form-input form-textarea"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
            />
          </div>

          {/* Images */}
          <div>
            <label className="form-label">Images (up to 5)</label>
            
            {/* Existing Images */}
            {existingImages.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.5rem' }}>
                  Current images:
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {existingImages.map((url, idx) => (
                    <div key={idx} style={{ position: 'relative' }}>
                      <img
                        src={url}
                        alt={`Current ${idx + 1}`}
                        style={{
                          width: '100px',
                          height: '75px',
                          objectFit: 'cover',
                          borderRadius: 'var(--radius)'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(idx)}
                        style={{
                          position: 'absolute',
                          top: '-8px',
                          right: '-8px',
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: 'var(--danger)',
                          color: 'white',
                          border: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add New Images */}
            {existingImages.length + newImages.length < 5 && (
              <div style={{
                border: '2px dashed var(--gray-300)',
                borderRadius: 'var(--radius)',
                padding: '1rem',
                textAlign: 'center'
              }}>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleNewImageChange}
                  style={{ display: 'none' }}
                  id="new-image-upload"
                />
                <label htmlFor="new-image-upload" style={{ cursor: 'pointer', color: 'var(--primary)', fontSize: '0.875rem' }}>
                  + Add more images ({5 - existingImages.length - newImages.length} remaining)
                </label>
              </div>
            )}

            {/* New Image Previews */}
            {previewUrls.length > 0 && (
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                {previewUrls.map((url, idx) => (
                  <div key={idx} style={{ position: 'relative' }}>
                    <img
                      src={url}
                      alt={`New ${idx + 1}`}
                      style={{
                        width: '100px',
                        height: '75px',
                        objectFit: 'cover',
                        borderRadius: 'var(--radius)'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removeNewImage(idx)}
                      style={{
                        position: 'absolute',
                        top: '-8px',
                        right: '-8px',
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'var(--danger)',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem' }}>
          <button
            type="button"
            onClick={() => navigate('#/dashboard')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                Saving...
              </span>
            ) : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
