import React from 'react';
import { STATUS_MAP, COMPLAINT_STATUSES } from '../constants/options';

export function StatusBadge({ status }) {
  const info = STATUS_MAP[status] || STATUS_MAP.submitted;
  return (
    <span className={`status-badge status-${info.color}`} title={info.meaning}>
      {info.label}
    </span>
  );
}

export function StatusStepper({ status }) {
  const flow = COMPLAINT_STATUSES.filter((s) => s.value !== 'closed');
  const currentIndex = flow.findIndex((s) => s.value === status);

  if (status === 'closed') {
    return (
      <div className="stepper">
        <span className="step-chip current">Closed</span>
      </div>
    );
  }

  return (
    <div className="stepper" aria-label="Complaint progress">
      {flow.map((step, idx) => {
        let cls = 'step-chip';
        if (idx < currentIndex) cls += ' done';
        else if (idx === currentIndex) cls += ' current';
        return (
          <span key={step.value} className={cls} title={step.meaning}>
            {step.label}
          </span>
        );
      })}
    </div>
  );
}
