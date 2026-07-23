// Small reusable badge/pill components used across the portal.

import type { RiskRating, VerificationType } from '../types';
import type { ApplicationStatus, StatusTone } from '../lib/applicationStatus';
import { User, Building2, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';

const STATUS_TONE_CLS: Record<StatusTone, string> = {
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  green: 'bg-accent-soft text-accent border-accent/30',
  red: 'bg-red-50 text-red-700 border-red-200',
};

// Shows where the applicant is in completing their application. `withHint` adds
// the one-line explanation beneath the pill (used in the list's dedicated column).
export function ApplicationStatusPill({
  status,
  withHint = false,
}: {
  status: ApplicationStatus;
  withHint?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span
        className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${STATUS_TONE_CLS[status.tone]}`}
      >
        {status.label}
      </span>
      {withHint && <span className="text-[11px] text-slate-400 leading-tight">{status.hint}</span>}
    </div>
  );
}

export function StatusPill({ status }: { status?: string }) {
  const s = (status ?? '').toLowerCase();
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  if (s === 'approved') cls = 'bg-accent-soft text-accent border-accent/30';
  else if (s === 'denied' || s === 'blocked') cls = 'bg-red-50 text-red-700 border-red-200';
  else if (s.includes('review') || s.includes('stepup') || s.includes('step-up')) {
    cls = 'bg-amber-50 text-amber-700 border-amber-200';
  }
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}
    >
      {status || 'Unknown'}
    </span>
  );
}

const RISK_META: Record<RiskRating, { label: string; cls: string; Icon: typeof ShieldCheck }> = {
  low: { label: 'Low', cls: 'bg-accent-soft text-accent border-accent/30', Icon: ShieldCheck },
  medium: { label: 'Medium', cls: 'bg-amber-50 text-amber-700 border-amber-200', Icon: ShieldQuestion },
  high: { label: 'High', cls: 'bg-red-50 text-red-700 border-red-300', Icon: ShieldAlert },
};

export function RiskBadge({ rating }: { rating: RiskRating }) {
  const meta = RISK_META[rating];
  const Icon = meta.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${meta.cls}`}
    >
      <Icon size={13} strokeWidth={2.5} />
      {meta.label}
    </span>
  );
}

export function TypeBadge({ type }: { type: VerificationType }) {
  const Icon = type === 'individual' ? User : Building2;
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600 whitespace-nowrap">
      <Icon size={12} />
      {type === 'individual' ? 'Individual' : 'Entity'}
    </span>
  );
}
