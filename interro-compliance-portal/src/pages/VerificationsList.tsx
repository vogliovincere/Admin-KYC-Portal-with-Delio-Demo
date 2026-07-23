import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, Search, Inbox, User, Building2 } from 'lucide-react';
import { useAuth } from '../App';
import { AppLayout } from '../components/AppLayout';
import { ApplicationStatusPill, RiskBadge, TypeBadge } from '../components/badges';
import { FilterDropdown, type FilterOption } from '../components/FilterDropdown';
import { fetchVerifications } from '../lib/api';
import { summarizeRisk } from '../lib/risk';
import { applicationStatus, APPLICATION_STATUS_LABELS } from '../lib/applicationStatus';
import { displayName, formatDate } from '../lib/collected';
import { getDecision } from '../lib/decisions';
import type { Verification } from '../types';

const STATUS_OPTIONS: FilterOption[] = APPLICATION_STATUS_LABELS.map((label) => ({
  value: label,
  label,
}));

// Decision options reflect the portal's own decisions (not Alloy's).
const DECISION_OPTIONS: FilterOption[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'denied', label: 'Denied' },
];

// The portal decision for a verification, as a filter key.
function decisionKey(verificationId: string): 'pending' | 'approved' | 'denied' {
  return getDecision(verificationId)?.decision ?? 'pending';
}

function DecisionIndicator({ verificationId }: { verificationId: string }) {
  const decision = getDecision(verificationId);
  if (!decision) {
    return <span className="text-xs text-slate-400">Pending</span>;
  }
  const cls =
    decision.decision === 'approved'
      ? 'text-accent'
      : 'text-red-600';
  return (
    <span className={`text-xs font-medium ${cls}`}>
      {decision.decision === 'approved' ? 'Approved' : 'Denied'} (portal)
    </span>
  );
}

export function VerificationsList() {
  const { reviewer, signOut } = useAuth();
  const navigate = useNavigate();
  const [verifications, setVerifications] = useState<Verification[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  // Multi-select filters. Empty set = no filter (show all).
  const [statusSel, setStatusSel] = useState<Set<string>>(new Set());
  const [decisionSel, setDecisionSel] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setVerifications(null);
    fetchVerifications()
      .then((v) => {
        if (!cancelled) setVerifications(v);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load verifications.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!verifications) return [];
    const q = query.trim().toLowerCase();
    return verifications.filter((v) => {
      // Application status filter (multi-select).
      if (statusSel.size > 0 && !statusSel.has(applicationStatus(v).label)) return false;
      // Decision filter (multi-select) — the portal's own decision, not Alloy's.
      if (decisionSel.size > 0 && !decisionSel.has(decisionKey(v.verificationId))) return false;
      // Search is by applicant name only.
      if (!q) return true;
      return displayName(v).toLowerCase().includes(q);
    });
  }, [verifications, query, statusSel, decisionSel]);

  if (!reviewer) return null;

  return (
    <AppLayout reviewer={reviewer} onSignOut={signOut}>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-interro tracking-tight">Verifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            {verifications ? `${verifications.length} total · ${filtered.length} shown` : 'Loading…'}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Applicant"
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
          />
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <FilterDropdown
          label="Application Status"
          options={STATUS_OPTIONS}
          selected={statusSel}
          onChange={setStatusSel}
        />
        <FilterDropdown
          label="Decision"
          options={DECISION_OPTIONS}
          selected={decisionSel}
          onChange={setDecisionSel}
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 flex items-start gap-3">
          <AlertTriangle className="text-red-500 shrink-0" size={20} />
          <div>
            <p className="text-sm font-medium text-red-700">Couldn't load verifications</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        </div>
      )}

      {!error && verifications === null && (
        <div className="rounded-xl border border-slate-200 bg-white p-12 flex items-center justify-center gap-2 text-slate-500">
          <Loader2 className="animate-spin" size={18} />
          <span className="text-sm">Loading verifications…</span>
        </div>
      )}

      {!error && verifications !== null && filtered.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center gap-2 text-slate-400">
          <Inbox size={28} />
          <p className="text-sm">No verifications match your filters.</p>
        </div>
      )}

      {!error && filtered.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3 font-medium">Applicant / Entity</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Application Status</th>
                  <th className="px-4 py-3 font-medium">Risk</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium">Decision</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => {
                  const risk = summarizeRisk(v);
                  const borderCls =
                    risk.rating === 'high'
                      ? 'border-l-4 border-l-red-400'
                      : risk.rating === 'medium'
                      ? 'border-l-4 border-l-amber-400'
                      : 'border-l-4 border-l-transparent';
                  const name = displayName(v);
                  const appStatus = applicationStatus(v);
                  const Icon = v.type === 'individual' ? User : Building2;
                  return (
                    <tr
                      key={v.verificationId}
                      onClick={() => navigate(`/verification/${v.type}/${v.verificationId}`)}
                      className={`cursor-pointer border-b border-slate-100 last:border-b-0 hover:bg-accent-soft/40 transition-colors ${borderCls}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Icon size={15} className="text-slate-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-medium text-slate-800 truncate">{name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <TypeBadge type={v.type} />
                      </td>
                      <td className="px-4 py-3">
                        <ApplicationStatusPill status={appStatus} />
                      </td>
                      <td className="px-4 py-3">
                        <RiskBadge rating={risk.rating} />
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
                        {formatDate(v.submittedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <DecisionIndicator verificationId={v.verificationId} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
