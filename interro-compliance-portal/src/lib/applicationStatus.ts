// Maps an Interro verification status to an *application* status: where the
// applicant is in completing their KYC/KYB application.
//
// Paradigm: in this product the Interro-portal client performs the compliance
// review themselves. We deliberately do NOT surface Alloy's own decision
// (approved / denied / manual-review-required) as a status — that is the
// client's call, made in the portal. So every terminal/vendor-decision status
// collapses to "Submitted" (the applicant finished; it's now the client's to
// review). Only the applicant's progress through the flow is shown.
//
// The input keys are Interro's documented verification statuses (the
// `VerificationStatus` enum in the kyc-kyb-service), serialized PascalCase by the
// API (e.g. "PendingStepUp"); we normalize so snake_case works too.

import type { Verification } from '../types';

export type StatusTone = 'slate' | 'blue' | 'amber' | 'green' | 'red';

export type ApplicationStage = 'in_progress' | 'submitted' | 'stopped';

export interface ApplicationStatus {
  label: string;
  hint: string;
  tone: StatusTone;
  stage: ApplicationStage;
  // True once the applicant has finished the application (it's ready for the
  // client's review), regardless of any vendor decision.
  submitted: boolean;
}

interface Def {
  label: string;
  hint: string;
  tone: StatusTone;
  stage: ApplicationStage;
}

const IN_PROGRESS: Def = {
  label: 'In progress',
  hint: 'Applicant is completing the application',
  tone: 'blue',
  stage: 'in_progress',
};
const SUBMITTED: Def = {
  label: 'Submitted',
  hint: 'Application complete — ready for your review',
  tone: 'green',
  stage: 'submitted',
};

const STATUS_MAP: Record<string, Def> = {
  // Still completing the application (applicant has more to do, or it's processing).
  documentspending: { ...IN_PROGRESS, label: 'Documents pending', hint: 'Awaiting document upload' },
  pending: { ...IN_PROGRESS },
  inprogress: { ...IN_PROGRESS },
  pendingstepup: { ...IN_PROGRESS, label: 'In progress', hint: 'Additional verification step in progress' },
  pendingaction: { ...IN_PROGRESS, hint: 'Waiting on the applicant' },
  pendingdatarequest: { ...IN_PROGRESS, hint: 'Awaiting more information from the applicant' },
  datacorrectionneeded: { ...IN_PROGRESS, hint: 'Applicant is correcting submitted data' },
  reconfirmationinprogress: { ...IN_PROGRESS, label: 'Reconfirming', hint: 'Periodic re-verification underway' },
  vendorerror: { ...IN_PROGRESS, label: 'Processing', hint: 'Verification is processing' },

  // Applicant finished — collapse every vendor outcome into "Submitted". The
  // client reviews the risk/data and decides; we never show Alloy's verdict.
  done: { ...SUBMITTED },
  success: { ...SUBMITTED },
  approved: { ...SUBMITTED },
  denied: { ...SUBMITTED },
  blocked: { ...SUBMITTED },
  pendingreview: { ...SUBMITTED },
  underreview: { ...SUBMITTED },

  // Did not finish.
  expired: { label: 'Expired', hint: 'Session expired before completion', tone: 'slate', stage: 'stopped' },
  cancelled: { label: 'Cancelled', hint: 'Applicant did not finish', tone: 'slate', stage: 'stopped' },
};

// The distinct application-status labels, in display order — used to build the
// list filter. Matches the `label`s produced by applicationStatus().
export const APPLICATION_STATUS_LABELS = [
  'In progress',
  'Documents pending',
  'Reconfirming',
  'Processing',
  'Submitted',
  'Expired',
  'Cancelled',
] as const;

function normalize(status?: string | null): string {
  return (status ?? '').toLowerCase().replace(/[^a-z]/g, '');
}

export function applicationStatus(v: Verification): ApplicationStatus {
  const def = STATUS_MAP[normalize(v.status)] ?? IN_PROGRESS;
  return { ...def, submitted: def.stage === 'submitted' };
}
