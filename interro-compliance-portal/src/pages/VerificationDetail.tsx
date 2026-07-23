import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  CheckCircle2,
  User,
  Building2,
} from 'lucide-react';
import { useAuth } from '../App';
import { AppLayout } from '../components/AppLayout';
import { ApplicationStatusPill, RiskBadge, TypeBadge } from '../components/badges';
import { DocumentsPanel } from '../components/DocumentsPanel';
import { DecisionBar } from '../components/DecisionBar';
import { fetchVerification } from '../lib/api';
import { summarizeRisk } from '../lib/risk';
import { applicationStatus } from '../lib/applicationStatus';
import { displayName, extractCollectedInfo, extractSignals } from '../lib/collected';
import type { RiskFlag, RiskSeverity, Verification, VerificationType } from '../types';

const SEVERITY_STYLES: Record<RiskSeverity, { cardCls: string; iconCls: string; Icon: typeof ShieldAlert }> = {
  high: { cardCls: 'border-red-200 bg-red-50', iconCls: 'text-red-600', Icon: ShieldAlert },
  medium: { cardCls: 'border-amber-200 bg-amber-50', iconCls: 'text-amber-600', Icon: ShieldQuestion },
  low: { cardCls: 'border-slate-200 bg-slate-50', iconCls: 'text-slate-500', Icon: ShieldCheck },
};

function FlagCard({ flag }: { flag: RiskFlag }) {
  const meta = SEVERITY_STYLES[flag.severity];
  const Icon = meta.Icon;
  return (
    <div className={`rounded-lg border p-3 flex items-start gap-3 ${meta.cardCls}`}>
      <Icon size={20} className={`shrink-0 mt-0.5 ${meta.iconCls}`} />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-800">{flag.label}</p>
        <p className="text-xs text-slate-500 mt-0.5">Source: {flag.source}</p>
        {flag.detail && <p className="text-xs text-slate-600 mt-1">{flag.detail}</p>}
      </div>
    </div>
  );
}

export function VerificationDetail() {
  const { reviewer, signOut } = useAuth();
  const params = useParams<{ type: string; id: string }>();
  const [verification, setVerification] = useState<Verification | null>(null);
  const [error, setError] = useState<string | null>(null);

  const type = params.type as VerificationType | undefined;
  const id = params.id;

  useEffect(() => {
    if (!type || !id) return;
    let cancelled = false;
    setVerification(null);
    setError(null);
    fetchVerification(type, id)
      .then((v) => {
        if (!cancelled) setVerification(v);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load verification.');
      });
    return () => {
      cancelled = true;
    };
  }, [type, id]);

  if (!reviewer) return null;

  return (
    <AppLayout reviewer={reviewer} onSignOut={signOut}>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-interro mb-4"
      >
        <ArrowLeft size={15} />
        Back to verifications
      </Link>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 flex items-start gap-3">
          <AlertTriangle className="text-red-500 shrink-0" size={20} />
          <div>
            <p className="text-sm font-medium text-red-700">Couldn't load this verification</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        </div>
      )}

      {!error && !verification && (
        <div className="rounded-xl border border-slate-200 bg-white p-12 flex items-center justify-center gap-2 text-slate-500">
          <Loader2 className="animate-spin" size={18} />
          <span className="text-sm">Loading verification…</span>
        </div>
      )}

      {!error && verification && (
        <VerificationDetailBody verification={verification} reviewer={reviewer.name} />
      )}
    </AppLayout>
  );
}

function VerificationDetailBody({
  verification: v,
  reviewer,
}: {
  verification: Verification;
  reviewer: string;
}) {
  const risk = summarizeRisk(v);
  const groups = extractCollectedInfo(v);
  const signals = extractSignals(v);
  const name = displayName(v);
  const externalRef = v.externalUserId || v.externalBusinessId;
  const appStatus = applicationStatus(v);
  const Icon = v.type === 'individual' ? User : Building2;

  return (
    <div>
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-5 mb-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-lg bg-interro-soft text-interro flex items-center justify-center shrink-0">
            <Icon size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-slate-900 truncate">{name}</h1>
            <p className="text-xs text-slate-400 font-mono truncate">
              {externalRef ? `${externalRef} · ` : ''}
              {v.verificationId}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={v.type} />
          <ApplicationStatusPill status={appStatus} />
          <RiskBadge rating={risk.rating} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm p-5">
            <h2 className="text-sm font-semibold text-interro mb-4">Collected information</h2>
            {signals.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {signals.map((s) => (
                  <span
                    key={s.label}
                    className="inline-flex items-center gap-1 rounded-full bg-accent-soft text-accent px-2.5 py-1 text-xs font-medium"
                  >
                    <CheckCircle2 size={12} />
                    {s.label}
                  </span>
                ))}
              </div>
            )}
            <div className="space-y-4">
              {groups.map((g) => (
                <div key={g.title}>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                    {g.title}
                  </h3>
                  <dl className="divide-y divide-slate-100 rounded-lg border border-slate-100">
                    {g.items.map((it) => (
                      <div key={it.label} className="flex justify-between gap-4 px-3 py-2 text-sm">
                        <dt className="text-slate-500">{it.label}</dt>
                        <dd className="text-slate-800 font-medium text-right">{it.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 italic mt-4">
              Raw identity fields (full SSN, etc.) are held under Interro's protected identity scope and are
              not shown here.
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white shadow-sm p-5">
            <h2 className="text-sm font-semibold text-interro mb-4">Risk &amp; screening</h2>
            <div className="mb-4">
              <RiskBadge rating={risk.rating} />
              {risk.requiresManualReview && (
                <span className="ml-2 text-xs font-medium text-amber-700">Manual review required</span>
              )}
            </div>

            {risk.flags.length === 0 ? (
              <div className="rounded-lg border border-accent/30 bg-accent-soft p-4 flex items-center gap-3 text-accent">
                <ShieldCheck size={20} />
                <p className="text-sm font-medium">No screening hits</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {risk.flags.map((f) => (
                  <FlagCard key={f.kind} flag={f} />
                ))}
              </div>
            )}

            {risk.riskTags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {risk.riskTags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center rounded-full bg-slate-100 text-slate-600 px-2 py-0.5 text-xs"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}

            {risk.reviewReasons.length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                  Review reasons
                </h3>
                <ul className="list-disc list-inside text-sm text-slate-600 space-y-0.5">
                  {risk.reviewReasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <DocumentsPanel v={v} />
        </div>

        <div className="space-y-6">
          <DecisionBar verificationId={v.verificationId} reviewer={reviewer} />
        </div>
      </div>
    </div>
  );
}
