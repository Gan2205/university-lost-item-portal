import React, { useState, useMemo } from 'react';
import {
  Search,
  MapPin,
  Calendar,
  Tag,
  PlusCircle,
  PackageCheck,
  Sparkles,
} from 'lucide-react';
import { ITEM_CATEGORIES } from '../constants/options';
import { StatusBadge } from './StatusBadge';
import { ImageModal } from './ImageModal';

export function CampusFeed({
  lostReports,
  foundReports,
  onNavigate,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // all | lost | found
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [previewImage, setPreviewImage] = useState(null);

  const stats = useMemo(() => {
    const activeLost = lostReports.filter((r) => r.status !== 'resolved' && r.status !== 'closed').length;
    const matchedCount = lostReports.filter((r) => r.status === 'matching_found_item').length;
    const resolvedCount = lostReports.filter((r) => r.status === 'resolved').length;
    return {
      activeLost,
      foundCount: foundReports.length,
      matchedCount,
      resolvedCount,
    };
  }, [lostReports, foundReports]);

  const combinedItems = useMemo(() => {
    const lost = lostReports.map((r) => ({
      ...r,
      reportType: 'lost',
      dateValue: r.lostDate,
    }));
    const found = foundReports.map((f) => ({
      ...f,
      reportType: 'found',
      dateValue: f.foundDate,
    }));

    return [...lost, ...found]
      .filter((item) => {
        if (typeFilter !== 'all' && item.reportType !== typeFilter) return false;
        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const haystack = `${item.itemName} ${item.description} ${item.location} ${item.category}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [lostReports, foundReports, typeFilter, categoryFilter, searchQuery]);

  return (
    <div>
      <section className="hero-card">
        <div>
          <h1>Lost something on campus? Let&apos;s bring it back.</h1>
          <p>
            Submit a formal lost-item complaint, log found belongings, and let smart
            matching connect lost reports with campus security &amp; student discoveries.
          </p>
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-white"
            onClick={() => onNavigate('report-lost')}
          >
            <PlusCircle size={18} />
            I Lost Something
          </button>
          <button
            type="button"
            className="btn btn-outline-white"
            onClick={() => onNavigate('report-found')}
          >
            <PackageCheck size={18} />
            I Found Something
          </button>
        </div>
      </section>

      <section className="stats-grid" aria-label="Campus portal statistics">
        <div className="stat-card">
          <div className="stat-label">Active Lost Complaints</div>
          <div className="stat-value">{stats.activeLost}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Found Items Logged</div>
          <div className="stat-value">{stats.foundCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Potential Matches</div>
          <div className="stat-value" style={{ color: '#6d28d9' }}>
            {stats.matchedCount}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Items Recovered</div>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>
            {stats.resolvedCount}
          </div>
        </div>
      </section>

      <section className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            className="form-control"
            placeholder="Search by item name, description, or campus building..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 160 }}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by report type"
        >
          <option value="all">All Reports</option>
          <option value="lost">Lost Complaints</option>
          <option value="found">Found Items</option>
        </select>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 200 }}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {ITEM_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </section>

      {combinedItems.length === 0 ? (
        <div className="empty-state">
          <Sparkles size={28} style={{ marginBottom: 8, opacity: 0.6 }} />
          <div style={{ fontWeight: 600 }}>No matching items found</div>
          <div style={{ fontSize: '0.85rem', marginTop: 4 }}>
            Try adjusting your search keywords or category filters.
          </div>
        </div>
      ) : (
        <div className="items-grid">
          {combinedItems.map((item) => (
            <article key={item.id} className="item-card">
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.itemName}
                  className="item-card-img"
                  style={{ cursor: 'zoom-in' }}
                  onClick={() =>
                    setPreviewImage({ src: item.imageUrl, alt: item.itemName })
                  }
                />
              )}
              <div className="item-card-body">
                <div className="item-meta-row">
                  <span className={`type-tag ${item.reportType}`}>
                    {item.reportType === 'lost' ? 'Lost Report' : 'Found Item'}
                  </span>
                  {item.reportType === 'lost' ? (
                    <StatusBadge status={item.status} />
                  ) : (
                    <span className="status-badge status-emerald">Available</span>
                  )}
                </div>

                <h3 className="item-title">{item.itemName}</h3>
                <p className="item-desc">{item.description}</p>

                <div className="item-details">
                  <div className="item-detail-row">
                    <Tag size={14} />
                    <span>{item.category}</span>
                  </div>
                  <div className="item-detail-row">
                    <MapPin size={14} />
                    <span>
                      {item.location}
                      {item.handoffLocation ? ` · Turn-in: ${item.handoffLocation}` : ''}
                    </span>
                  </div>
                  <div className="item-detail-row">
                    <Calendar size={14} />
                    <span>
                      {item.reportType === 'lost' ? 'Lost on ' : 'Found on '}
                      {item.dateValue}
                      {item.approximateTime ? ` at ${item.approximateTime}` : ''}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ImageModal
        src={previewImage?.src}
        alt={previewImage?.alt}
        onClose={() => setPreviewImage(null)}
      />
    </div>
  );
}
