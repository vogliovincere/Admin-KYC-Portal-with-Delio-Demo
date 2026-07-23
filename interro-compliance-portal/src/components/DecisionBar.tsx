import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { getDecision, recordDecision } from '../lib/decisions';
import type { Decision, DecisionValue } from '../types';
import { formatDate } from '../lib/collected';

export function DecisionBar({
  verificationId,
  reviewer,
}: {
  verificationId: string;
  reviewer: string;
}) {
  const [decision, setDecision] = useState<Decision | undefined>(() => getDecision(verificationId));
  const [editing, setEditing] = useState(!decision);
  const [comment, setComment] = useState('');

  function submit(value: DecisionValue) {
    if (!comment.trim()) return;
    const recorded = recordDecision({ verificationId, decision: value, comment: comment.trim(), reviewer });
    setDecision(recorded);
    setEditing(false);
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm p-5">
      <h2 className="text-sm font-semibold text-interro mb-4">Decision</h2>

      {decision && !editing && (
        <div className="space-y-3">
          <div
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
              decision.decision === 'approved'
                ? 'bg-accent-soft text-accent'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {decision.decision === 'approved' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {decision.decision === 'approved' ? 'Approved' : 'Denied'}
          </div>
          <p className="text-xs text-slate-500">
            By <span className="font-medium text-slate-700">{decision.reviewer}</span> on{' '}
            {formatDate(decision.decidedAt)}
          </p>
          <div className="rounded-lg bg-slate-50 border border-slate-100 p-3 text-sm text-slate-700 whitespace-pre-wrap">
            {decision.comment}
          </div>
          <button
            onClick={() => {
              setEditing(true);
              setComment('');
            }}
            className="text-xs font-medium text-accent hover:underline"
          >
            Change decision
          </button>
        </div>
      )}

      {editing && (
        <div className="space-y-3">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment explaining your decision (required)…"
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent resize-none"
          />
          <div className="flex gap-2">
            <button
              disabled={!comment.trim()}
              onClick={() => submit('approved')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent text-white text-sm font-medium py-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent/90 transition-colors"
            >
              <CheckCircle2 size={16} />
              Approve
            </button>
            <button
              disabled={!comment.trim()}
              onClick={() => submit('denied')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 text-white text-sm font-medium py-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-red-700 transition-colors"
            >
              <XCircle size={16} />
              Deny
            </button>
          </div>
          {decision && (
            <button
              onClick={() => setEditing(false)}
              className="text-xs font-medium text-slate-400 hover:text-slate-600"
            >
              Cancel
            </button>
          )}
        </div>
      )}

      <p className="text-[11px] text-slate-400 mt-4">
        Recorded in the portal. (Production: POST to Interro compliance-decision endpoint.)
      </p>
    </section>
  );
}
