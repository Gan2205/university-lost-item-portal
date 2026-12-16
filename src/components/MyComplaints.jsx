import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Calendar,
  Pencil,
  Trash2,
  Sparkles,
  PlusCircle,
  ClipboardList,
} from 'lucide-react';
import {
  COMPLAINT_STATUSES,
  EDITABLE_STATUSES,
  STATUS_MAP,
} from '../constants/options';
import { findMatchesForLostReport } from '../utils/matching';
import { StatusBadge, StatusStepper } from './StatusBadge';
import { LostReportForm } from './LostReportForm';
import { ImageModal } from './ImageModal';

export function MyComplaints({
  lostReports,
  foundReports,
  currentUser,
  onUpdateReport,
  onWithdrawReport,
  onNavigate,
  highlightedReportId,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingReport, setEditingReport] = useState(null);
  const [confirmWithdrawId, setConfirmWithdrawId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const myReports = useMemo(() => {
    return lostReports
      .filter((r) => r.studentId === currentUser.uid)
      .filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [lostReports, currentUser.uid, statusFilter]);

  if (editingReport) {
    return (
      <LostReportForm
        initialReport={editingReport}
        isSubmitting={isSaving}
        onCancel={() => setEditingReport(null)}
        onSubmit={async (updates) => {
          setIsSaving(true);
          try {
            await onUpdateReport(editingReport.id, updates);
            setEditingReport(null);
          } finally {
            setIsSaving(false);
          }
        }}
      />
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 18,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.45rem' }}>My Complaints</h1>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Track complaint status, review smart found-item matches, and update or withdraw eligible reports.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            className="form-control"
            style={{ width: 'auto', minWidth: 180 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter complaints by status"
          >
            <option value="all">All Statuses</option>
            {COMPLAINT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('report-lost')}
          >
            <PlusCircle size={17} />
            New Complaint
          </button>
        </div>
      </div>

      {myReports.length === 0 ? (
        <div className="empty-state">
          <ClipboardList size={30} style={{ marginBottom: 8, opacity: 0.6 }} />
          <div style={{ fontWeight: 600 }}>No complaints in this view</div>
          <div style={{ fontSize: '0.85rem', marginTop: 4, marginBottom: 14 }}>
            Submit a formal lost-item complaint if you misplaced something on campus.
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('report-lost')}
          >
            Submit Lost Item Report
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {myReports.map((report) => {
            const isEligible = EDITABLE_STATUSES.has(report.status);
            const matches = findMatchesForLostReport(report, foundReports, 35);
            const statusMeta = STATUS_MAP[report.status] || STATUS_MAP.submitted;
            const isHighlighted = highlightedReportId === report.id;

            return (
              <article
                key={report.id}
                className="card"
                style={
                  isHighlighted
                    ? { borderColor: 'var(--primary)', boxShadow: '0 0 0 3px rgba(22, 101, 52, 0.14)' }
                    : undefined
                }
              >
                <div className="card-body">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 16,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 240 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <h3 style={{ margin: 0, fontSize: '1.12rem' }}>{report.itemName}</h3>
                        <StatusBadge status={report.status} />
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          ({statusMeta.meaning})
                        </span>
                      </div>

                      <StatusStepper status={report.status} />

                      <p style={{ margin: '8px 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        {report.description}
                      </p>

                      {report.additionalInfo && (
                        <p style={{ margin: '4px 0 8px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          <strong>Note:</strong> {report.additionalInfo}
                        </p>
                      )}

                      <div
                        style={{
                          display: 'flex',
                          gap: 16,
                          flexWrap: 'wrap',
                          fontSize: '0.82rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <span className="item-detail-row">
                          <MapPin size={14} /> {report.location}
                        </span>
                        <span className="item-detail-row">
                          <Calendar size={14} /> Lost {report.lostDate}
                          {report.approximateTime ? ` at ${report.approximateTime}` : ''}
                        </span>
                        <span>Category: {report.category}</span>
                      </div>
                    </div>

                    {report.imageUrl && (
                      <img
                        src={report.imageUrl}
                        alt={report.itemName}
                        onClick={() =>
                          setPreviewImage({ src: report.imageUrl, alt: report.itemName })
                        }
                        title="Click to enlarge"
                        style={{
                          width: 132,
                          height: 102,
                          objectFit: 'cover',
                          borderRadius: 10,
                          border: '1px solid var(--border)',
                          cursor: 'zoom-in',
                        }}
                      />
                    )}
                  </div>

                  {matches.length > 0 && report.status !== 'resolved' && report.status !== 'closed' && (
                    <div className="match-panel">
                      <div className="match-panel-title">
                        <Sparkles size={15} />
                        {matches.length} Potential Found-Item Match{matches.length > 1 ? 'es' : ''}
                      </div>
                      {matches.slice(0, 2).map(({ foundReport, score, reasons }) => (
                        <div
                          key={foundReport.id}
                          className="match-item"
                          style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}
                        >
                          {foundReport.imageUrl && (
                            <img
                              src={foundReport.imageUrl}
                              alt={foundReport.itemName}
                              onClick={() =>
                                setPreviewImage({
                                  src: foundReport.imageUrl,
                                  alt: `${foundReport.itemName} (Found Item)`,
                                })
                              }
                              style={{
                                width: 64,
                                height: 64,
                                objectFit: 'cover',
                                borderRadius: 8,
                                border: '1px solid var(--border)',
                                cursor: 'zoom-in',
                                flexShrink: 0,
                              }}
                            />
                          )}
                          <div style={{ flex: 1 }}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 8,
                                flexWrap: 'wrap',
                              }}
                            >
                              <strong>{foundReport.itemName}</strong>
                              <span className="match-score-pill">{score}% Match</span>
                            </div>
                            <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                              {foundReport.description}
                            </div>
                            <div style={{ marginTop: 6, fontSize: '0.78rem' }}>
                              <strong>Found at:</strong> {foundReport.location} ({foundReport.foundDate}) ·{' '}
                              <strong>Claim / Handoff:</strong> {foundReport.handoffLocation}
                            </div>
                            {reasons.length > 0 && (
                              <div style={{ marginTop: 4, fontSize: '0.75rem', color: '#5b21b6' }}>
                                Matched on: {reasons.join(' • ')}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: 10,
                      marginTop: 14,
                      paddingTop: 12,
                      borderTop: '1px solid var(--border)',
                      flexWrap: 'wrap',
                    }}
                  >
                    {isEligible ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setEditingReport(report)}
                        >
                          <Pencil size={14} /> Update Details
                        </button>

                        {confirmWithdrawId === report.id ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--danger)' }}>
                              Withdraw this complaint?
                            </span>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => {
                                onWithdrawReport(report.id);
                                setConfirmWithdrawId(null);
                              }}
                            >
                              Confirm Withdraw
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setConfirmWithdrawId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => setConfirmWithdrawId(report.id)}
                          >
                            <Trash2 size={14} /> Withdraw
                          </button>
                        )}
                      </>
                    ) : (
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        This complaint is {statusMeta.label.toLowerCase()} and can no longer be edited.
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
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
