import React, { useState, useRef } from 'react';
import { Upload, X, AlertCircle, PackageCheck } from 'lucide-react';
import { ITEM_CATEGORIES, CAMPUS_LOCATIONS } from '../constants/options';
import { validateImageFile } from '../services/dataService';

export function FoundReportForm({ onSubmit, onCancel, isSubmitting = false }) {
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    itemName: '',
    category: ITEM_CATEGORIES[0],
    description: '',
    location: '',
    foundDate: new Date().toISOString().slice(0, 10),
    approximateTime: '',
    handoffLocation: 'Campus Security Desk (Admin Block)',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [error, setError] = useState('');

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      validateImageFile(file);
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  function removeImage() {
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.itemName.trim() || !form.category || !form.description.trim() || !form.location.trim() || !form.foundDate) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      await onSubmit({
        ...form,
        imageFile,
      });
    } catch (err) {
      setError(err.message || 'Could not submit found item report.');
    }
  }

  return (
    <div className="form-container card">
      <div className="card-header">
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Report a Found Item</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Found something on campus? Log it here so our matching engine notifies the owner.
          </p>
        </div>
        <span className="type-tag found">Finder Report</span>
      </div>

      <form className="card-body" onSubmit={handleSubmit}>
        {error && (
          <div className="alert alert-error">
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} />
              {error}
            </span>
          </div>
        )}

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="found-item-name">
              <span>Item name</span>
              <span className="req-tag">Required</span>
            </label>
            <input
              id="found-item-name"
              className="form-control"
              type="text"
              placeholder="e.g., Black Leather Wallet, Water Bottle"
              value={form.itemName}
              onChange={(e) => handleChange('itemName', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="found-category">
              <span>Item category</span>
              <span className="req-tag">Required</span>
            </label>
            <select
              id="found-category"
              className="form-control"
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
              required
            >
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group full">
            <label className="form-label" htmlFor="found-description">
              <span>Item description</span>
              <span className="req-tag">Required</span>
            </label>
            <textarea
              id="found-description"
              className="form-control"
              rows={3}
              placeholder="Describe visible details (avoid sharing sensitive ID numbers publicly)..."
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="found-location">
              <span>Found location</span>
              <span className="req-tag">Required</span>
            </label>
            <input
              id="found-location"
              className="form-control"
              list="found-campus-locations"
              placeholder="Where was it discovered?"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              required
            />
            <datalist id="found-campus-locations">
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="found-date">
              <span>Found date</span>
              <span className="req-tag">Required</span>
            </label>
            <input
              id="found-date"
              className="form-control"
              type="date"
              value={form.foundDate}
              onChange={(e) => handleChange('foundDate', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="found-time">
              <span>Approximate time</span>
              <span className="opt-tag">Optional</span>
            </label>
            <input
              id="found-time"
              className="form-control"
              type="time"
              value={form.approximateTime}
              onChange={(e) => handleChange('approximateTime', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="found-handoff">
              <span>Turned in / Handoff location</span>
              <span className="opt-tag">Recommended</span>
            </label>
            <input
              id="found-handoff"
              className="form-control"
              type="text"
              placeholder="e.g., Library Front Security Desk"
              value={form.handoffLocation}
              onChange={(e) => handleChange('handoffLocation', e.target.value)}
            />
          </div>

          <div className="form-group full">
            <label className="form-label">
              <span>Upload photograph</span>
              <span className="opt-tag">Optional · JPG, PNG, or WebP (max 5 MB)</span>
            </label>

            <div
              className="upload-box"
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <Upload size={22} style={{ color: 'var(--primary)', marginBottom: 6 }} />
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                {imagePreview ? 'Click to replace photograph' : 'Click to upload photo of found item'}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Helps the rightful owner recognize it immediately
              </div>
            </div>

            {imagePreview && (
              <div className="upload-preview">
                <img src={imagePreview} alt="Found item preview" />
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  style={{ marginTop: 8, display: 'flex' }}
                  onClick={removeImage}
                >
                  <X size={14} /> Remove photo
                </button>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
          {onCancel && (
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            <PackageCheck size={17} />
            {isSubmitting ? 'Submitting...' : 'Submit Found Item Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
