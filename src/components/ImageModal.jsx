import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function ImageModal({ src, alt, onClose }) {
  useEffect(() => {
    if (!src) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      className="image-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={alt || 'Item photograph'}
    >
      <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="image-modal-close"
          onClick={onClose}
          aria-label="Close image preview"
        >
          <X size={20} />
        </button>
        <img src={src} alt={alt || 'Uploaded item'} />
        {alt && <div className="image-modal-caption">{alt}</div>}
      </div>
    </div>
  );
}
