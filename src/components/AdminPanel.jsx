import React, { useState } from 'react';
import { ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { COMPLAINT_STATUSES } from '../constants/options';
import { findMatchesForLostReport, findMatchesForFoundReport } from '../utils/matching';
import { StatusBadge } from './StatusBadge';
import { ImageModal } from './ImageModal';

export function AdminPanel({
  lostReports,
  foundReports,
  onStatusChange,
  onFoundStatusChange,
  onDeleteLost,
  onDeleteFound,
}) {
  const [adminTab, setAdminTab] = useState('lost'); // 'lost' | 'found'
  const [filterStatus, setFilterStatus] = useState('all');
  const [previewImage, setPreviewImage] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filtered = lostReports.filter((r) =>
    filterStatus === 'all' ? true : r.status === filterStatus
  );

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={20} style={{ color: 'var(--primary)' }} />
            Campus Security &amp; Admin Desk
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Review student complaints, verify potential lost/found matches, and update recovery statuses.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${adminTab === 'lost' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAdminTab('lost')}
            >
              Lost Complaints ({lostReports.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${adminTab === 'found' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAdminTab('found')}
            >
              Found Items ({foundReports.length})
            </button>
          </div>

          {adminTab === 'lost' && (
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 165 }}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              aria-label="Filter admin complaints by status"
            >
              <option value="all">All Statuses</option>
              {COMPLAINT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {adminTab === 'lost' ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Item &amp; Description</th>
                <th>Student</th>
                <th>Location &amp; Date</th>
                <th>Smart Match</th>
                <th>Current Status</th>
                <th>Update Status</th>
                <th>Remove</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No complaints match this status filter.
                  </td>
                </tr>
              ) : (
                filtered.map((report) => {
                  const topMatch = findMatchesForLostReport(report, foundReports, 35)[0];
                  return (
                    <tr key={report.id}>
                      <td>
                        {report.imageUrl ? (
                          <img
                            src={report.imageUrl}
                            alt={report.itemName}
                            className="admin-thumb"
                            title="Click to enlarge"
                            onClick={() =>
                              setPreviewImage({ src: report.imageUrl, alt: report.itemName })
                            }
                          />
                        ) : (
                          <div className="no-photo-box">No photo</div>
                        )}
                      </td>
                      <td style={{ maxWidth: 260 }}>
                        <div style={{ fontWeight: 600 }}>{report.itemName}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {report.category}
                        </div>
                        <div style={{ fontSize: '0.8rem', marginTop: 4 }}>{report.description}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{report.studentName || 'Student'}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {report.studentEmail || report.studentId}
                        </div>
                      </td>
                      <td>
                        <div>{report.location}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {report.lostDate}
                        </div>
                      </td>
                      <td>
                        {topMatch ? (
                          <div style={{ fontSize: '0.78rem', color: '#5b21b6' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                              <Sparkles size={13} /> {topMatch.score}% · {topMatch.foundReport.itemName}
                            </span>
                            <div style={{ color: 'var(--text-muted)' }}>
                              {topMatch.foundReport.handoffLocation}
                            </div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            No match yet
                          </span>
                        )}
                      </td>
                      <td>
                        <StatusBadge status={report.status} />
                      </td>
                      <td>
                        <select
                          className="form-control"
                          style={{ minWidth: 165, padding: '6px 10px', fontSize: '0.82rem' }}
                          value={report.status}
                          onChange={(e) => onStatusChange(report.id, e.target.value)}
                          aria-label={`Change status for ${report.itemName}`}
                        >
                          {COMPLAINT_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        {confirmDeleteId === report.id ? (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => {
                                onDeleteLost(report.id);
                                setConfirmDeleteId(null);
                              }}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => setConfirmDeleteId(report.id)}
                            title={`Remove ${report.itemName}`}
                          >
                            <Trash2 size={14} /> Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Found Item &amp; Description</th>
                <th>Reported By</th>
                <th>Found Location &amp; Handoff</th>
                <th>Matching Complaint</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {foundReports.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No found items logged yet.
                  </td>
                </tr>
              ) : (
                foundReports.map((found) => {
                  const topLostMatch = findMatchesForFoundReport(found, lostReports, 35)[0];
                  const isClaimed = found.status === 'claimed';
                  return (
                    <tr key={found.id}>
                      <td>
                        {found.imageUrl ? (
                          <img
                            src={found.imageUrl}
                            alt={found.itemName}
                            className="admin-thumb"
                            title="Click to enlarge"
                            onClick={() =>
                              setPreviewImage({ src: found.imageUrl, alt: found.itemName })
                            }
                          />
                        ) : (
                          <div className="no-photo-box">No photo</div>
                        )}
                      </td>
                      <td style={{ maxWidth: 260 }}>
                        <div style={{ fontWeight: 600 }}>{found.itemName}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {found.category}
                        </div>
                        <div style={{ fontSize: '0.8rem', marginTop: 4 }}>{found.description}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{found.finderName || 'Student'}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {found.finderEmail || found.finderId}
                        </div>
                      </td>
                      <td>
                        <div>{found.location}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {found.foundDate} · Turn-in: {found.handoffLocation || 'Security Desk'}
                        </div>
                      </td>
                      <td>
                        {topLostMatch ? (
                          <div style={{ fontSize: '0.78rem', color: '#5b21b6' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                              <Sparkles size={13} /> {topLostMatch.score}% · {topLostMatch.lostReport.itemName}
                            </span>
                            <div style={{ color: 'var(--text-muted)' }}>
                              Lost by: {topLostMatch.lostReport.studentName || 'Student'}
                            </div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            No matching complaint
                          </span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`status-badge ${isClaimed ? 'status-slate' : 'status-emerald'}`}
                        >
                          {isClaimed ? 'Claimed' : 'Available'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              onFoundStatusChange(found.id, isClaimed ? 'available' : 'claimed')
                            }
                          >
                            {isClaimed ? 'Mark Available' : 'Mark Claimed'}
                          </button>

                          {confirmDeleteId === found.id ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => {
                                  onDeleteFound(found.id);
                                  setConfirmDeleteId(null);
                                }}
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setConfirmDeleteId(found.id)}
                              title={`Remove ${found.itemName}`}
                            >
                              <Trash2 size={14} /> Remove
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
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
