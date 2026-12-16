import React, { useState, useRef } from 'react';
import { Upload, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ITEM_CATEGORIES, CAMPUS_LOCATIONS } from '../constants/options';
import { validateImageFile } from '../services/dataService';

export function LostReportForm({
  onSubmit,
  onCancel,
  initialReport = null,
  isSubmitting = false,
}) {
  const isEditing = Boolean(initialReport);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    itemName: initialReport?.itemName || '',
    category: initialReport?.category || ITEM_CATEGORIES[0],
    description: initialReport?.description || '',
    location: initialReport?.location || '',
    lostDate: initialReport?.lostDate || new Date().toISOString().slice(0, 10),
    approximateTime: initialReport?.approximateTime || '',
    additionalInfo: initialReport?.additionalInfo || '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(initialReport?.imageUrl || '');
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
    if (!form.itemName.trim() || !form.category || !form.description.trim() || !form.location.trim() || !form.lostDate) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      await onSubmit({
        ...form,
        imageFile,
        imageUrl: imagePreview && !imageFile ? imagePreview : '',
      });
    } catch (err) {
      setError(err.message || 'Could not submit report.');
    }
  }

  return (
    <div className="form-container card">
      <div className="card-header">
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
            {isEditing ? 'Update Lost Item Complaint' : 'Submit a Lost Item Complaint'}
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Provide accurate details so campus security and finders can match your item quickly.
          </p>
        </div>
        <span className="type-tag lost">Student Portal</span>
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
            <label className="form-label" htmlFor="lost-item-name">
              <span>Item name</span>
              <span className="req-tag">Required</span>
            </label>
            <input
              id="lost-item-name"
              className="form-control"
              type="text"
              placeholder="e.g., Black Leather Wallet, Student ID Card"
              value={form.itemName}
              onChange={(e) => handleChange('itemName', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="lost-category">
              <span>Item category</span>
              <span className="req-tag">Required</span>
            </label>
            <select
              id="lost-category"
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
            <label className="form-label" htmlFor="lost-description">
              <span>Detailed description</span>
              <span className="req-tag">Required</span>
            </label>
            <textarea
              id="lost-description"
              className="form-control"
              rows={3}
              placeholder="Color, brand, stickers, contents, or distinguishing marks..."
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="lost-location">
              <span>Lost location</span>
              <span className="req-tag">Required</span>
            </label>
            <input
              id="lost-location"
              className="form-control"
              list="campus-locations-list"
              placeholder="e.g., College Library, Room SE-204"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              required
            />
            <datalist id="campus-locations-list">
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="lost-date">
              <span>Lost date</span>
              <span className="req-tag">Required</span>
            </label>
            <input
              id="lost-date"
              className="form-control"
              type="date"
              value={form.lostDate}
              onChange={(e) => handleChange('lostDate', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="lost-time">
              <span>Approximate time</span>
              <span className="opt-tag">Optional</span>
            </label>
            <input
              id="lost-time"
              className="form-control"
              type="time"
              value={form.approximateTime}
              onChange={(e) => handleChange('approximateTime', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="lost-extra">
              <span>Additional information</span>
              <span className="opt-tag">Optional</span>
            </label>
            <input
              id="lost-extra"
              className="form-control"
              type="text"
              placeholder="e.g., Floor, seat number, or urgent exam note"
              value={form.additionalInfo}
              onChange={(e) => handleChange('additionalInfo', e.target.value)}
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
                {imagePreview ? 'Click to replace photograph' : 'Click to upload item photograph'}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Helps campus staff verify ownership faster
              </div>
            </div>

            {imagePreview && (
              <div className="upload-preview">
                <img src={imagePreview} alt="Lost item preview" />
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
            <CheckCircle2 size={17} />
            {isSubmitting
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Submit Lost Item Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
