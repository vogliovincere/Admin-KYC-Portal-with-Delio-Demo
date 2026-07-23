// Interro verification API client. Calls go through the /api/interro dev proxy,
// which injects the Interro API key server-side. Reads verifications for the
// org and normalizes KYC (individual) and KYB (entity) records into one shape.

import type { Verification, VerificationType } from '../types';

const ORG_ID = 'org-default';

interface ListEnvelope {
  data?: unknown[];
}

function asArray(json: unknown): Record<string, unknown>[] {
  if (Array.isArray(json)) return json as Record<string, unknown>[];
  const env = json as ListEnvelope;
  if (env && Array.isArray(env.data)) return env.data as Record<string, unknown>[];
  return [];
}

// Normalize a raw record into the unified Verification shape. KYB records use
// entityStatus/entityRiskRating; fold those into status/riskRating.
function normalize(raw: Record<string, unknown>, type: VerificationType): Verification {
  const r = raw as Record<string, unknown>;
  const status = (r.status ?? r.entityStatus) as string | undefined;
  const riskRating = (r.riskRating ?? r.entityRiskRating) as string | null | undefined;
  return {
    type,
    verificationId: String(r.verificationId ?? ''),
    requestId: r.requestId as string | undefined,
    organizationId: r.organizationId as string | undefined,
    externalUserId: (r.externalUserId as string | null) ?? null,
    externalBusinessId: (r.externalBusinessId as string | null) ?? null,
    kycKybCorrelationId: (r.kycKybCorrelationId as string | null) ?? null,
    submissionType: r.submissionType as string | undefined,
    status,
    riskRating: riskRating ?? null,
    requiresManualReview: Boolean(r.requiresManualReview),
    reviewReasons: (r.reviewReasons as string[]) ?? [],
    summary: r.summary as Verification['summary'],
    documents: (r.documents as Verification['documents']) ?? [],
    uploads: (r.uploads as Verification['uploads']) ?? [],
    dataVendorResponses: r.dataVendorResponses as Verification['dataVendorResponses'],
    entity: (r.entity as Record<string, unknown> | null) ?? null,
    beneficialOwnerResults: (r.beneficialOwnerResults as Array<Record<string, unknown>>) ?? [],
    createdAt: r.createdAt as string | undefined,
    submittedAt: (r.submittedAt as string | null) ?? null,
    completedAt: (r.completedAt as string | null) ?? null,
    updatedAt: r.updatedAt as string | undefined,
  };
}

async function getJson(path: string): Promise<unknown> {
  const res = await fetch(path, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Interro API ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

export async function fetchVerifications(): Promise<Verification[]> {
  const [kyc, kyb] = await Promise.allSettled([
    getJson(`/api/interro/v1/kyc/individuals?organizationId=${ORG_ID}`),
    getJson(`/api/interro/v1/kyb/entities?organizationId=${ORG_ID}`),
  ]);

  const out: Verification[] = [];
  if (kyc.status === 'fulfilled') {
    for (const r of asArray(kyc.value)) out.push(normalize(r, 'individual'));
  }
  if (kyb.status === 'fulfilled') {
    for (const r of asArray(kyb.value)) out.push(normalize(r, 'entity'));
  }

  // Newest first by submittedAt/createdAt.
  out.sort((a, b) => {
    const ta = Date.parse(a.submittedAt || a.createdAt || '') || 0;
    const tb = Date.parse(b.submittedAt || b.createdAt || '') || 0;
    return tb - ta;
  });
  return out;
}

export async function fetchVerification(
  type: VerificationType,
  id: string,
): Promise<Verification> {
  const base = type === 'entity' ? 'v1/kyb/entities' : 'v1/kyc/individuals';
  const json = await getJson(`/api/interro/${base}/${encodeURIComponent(id)}`);
  return normalize(json as Record<string, unknown>, type);
}
