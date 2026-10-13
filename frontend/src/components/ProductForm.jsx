import React, { useState } from 'react';
import api from '../api';
import { Upload, Image as ImageIcon } from 'lucide-react';

const CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Grains',
  'Pulses',
  'Oilseeds',
  'Dairy & Honey',
  'Spices',
  'Other'
];

const PRESET_IMAGES = [
  { label: 'Tomatoes', url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80' },
  { label: 'Potatoes', url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop&q=80' },
  { label: 'Onions', url: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600&auto=format&fit=crop&q=80' },
  { label: 'Wheat/Grains', url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=80' },
  { label: 'Basmati Rice', url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80' },
  { label: 'Mangoes', url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&auto=format&fit=crop&q=80' },
  { label: 'Mustard Seeds', url: 'https://images.unsplash.com/photo-1628189679122-3860bb4f7287?w=600&auto=format&fit=crop&q=80' },
  { label: 'Spinach/Greens', url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&auto=format&fit=crop&q=80' }
];

const ProductForm = ({ initialData = {}, onSubmit, isSubmitting = false }) => {
  const [formData, setFormData] = useState({
    name: initialData.name || '',
    category: initialData.category || 'Vegetables',
    price: initialData.price || '',
    quantity: initialData.quantity || '',
    location: initialData.location || '',
    description: initialData.description || '',
    image: initialData.image || '',
  });

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('file', file);

    setUploading(true);
    setUploadError('');

    try {
      const response = await api.post('/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFormData((prev) => ({ ...prev, image: response.data.url }));
    } catch (err) {
      console.error(err);
      setUploadError('Failed to upload image. You can also paste an image URL directly.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="form-group">
        <label className="form-label">Product Name *</label>
        <input
          type="text"
          name="name"
          className="form-input"
          placeholder="e.g. Fresh Red Tomatoes, Organic Wheat"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div className="form-group">
          <label className="form-label">Category *</label>
          <select
            name="category"
            className="form-select"
            value={formData.category}
            onChange={handleChange}
            required
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Price (₹ per unit/kg) *</label>
          <input
            type="number"
            step="0.5"
            name="price"
            className="form-input"
            placeholder="e.g. 40"
            value={formData.price}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div className="form-group">
          <label className="form-label">Available Quantity *</label>
          <input
            type="text"
            name="quantity"
            className="form-input"
            placeholder="e.g. 100 kg, 25 Dozens, 50 Quintals"
            value={formData.quantity}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Location / Village / City *</label>
          <input
            type="text"
            name="location"
            className="form-input"
            placeholder="e.g. Nashik, Maharashtra"
            value={formData.location}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Product Description</label>
        <textarea
          name="description"
          rows="3"
          className="form-textarea"
          placeholder="Describe how the produce was grown, harvest time, organic practices, minimum order etc."
          value={formData.description}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Product Image</label>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
          <input
            type="url"
            name="image"
            className="form-input"
            placeholder="Paste image URL (or pick a sample below)"
            value={formData.image}
            onChange={handleChange}
          />
          <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
            <Upload size={16} />
            {uploading ? 'Uploading...' : 'Upload File'}
            <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>
        </div>

        {uploadError && <p style={{ color: '#ef4444', fontSize: '0.85rem' }}>{uploadError}</p>}

        {/* Quick presets for convenience */}
        <div style={{ marginTop: '6px' }}>
          <span style={{ fontSize: '0.8rem', color: '#6b7280', display: 'block', marginBottom: '4px' }}>
            Or quick select a sample photo:
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {PRESET_IMAGES.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem', padding: '3px 8px' }}
                onClick={() => setFormData((prev) => ({ ...prev, image: preset.url }))}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {formData.image && (
          <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src={formData.image}
              alt="Preview"
              style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #e5e7eb' }}
            />
            <span style={{ fontSize: '0.8rem', color: '#166534' }}>✓ Image loaded preview</span>
          </div>
        )}
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={isSubmitting || uploading}
        style={{ marginTop: '10px' }}
      >
        {isSubmitting ? 'Saving Product...' : (initialData.id ? 'Update Product' : 'List Product on Market')}
      </button>
    </form>
  );
};

export default ProductForm;
