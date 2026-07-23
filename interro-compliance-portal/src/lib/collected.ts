// Extracts the "information collected through the embedded UI" for display.
//
// Note on fidelity: the partner-facing verification API does NOT return the raw
// decrypted PII the applicant typed (name/DOB/SSN live behind an internal-only
// identity-profile scope). What it DOES expose, and what we surface here, is:
//   - the resolved identity from the LexisNexis lookup (real name + location),
//   - the entity form snapshot (legal name, EIN, formation) for KYB,
//   - beneficial owners for KYB,
//   - per-field verification signals derived from riskTags (Name/DOB/SSN/Address
//     verified, phone match, document checks) — i.e. proof the data was entered
//     and checked.

import type { Verification } from '../types';

export interface InfoItem {
  label: string;
  value: string;
}

export interface InfoGroup {
  title: string;
  items: InfoItem[];
}

export interface VerificationSignal {
  label: string;
  state: 'pass' | 'info';
}

function str(v: unknown): string | undefined {
  if (v === null || v === undefined) return undefined;
  if (typeof v === 'string') return v.trim() || undefined;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return undefined;
}

function pick(obj: unknown, ...keys: string[]): string | undefined {
  if (!obj || typeof obj !== 'object') return undefined;
  const rec = obj as Record<string, unknown>;
  for (const k of keys) {
    const val = str(rec[k]);
    if (val) return val;
  }
  return undefined;
}

function joinAddress(a: unknown): string | undefined {
  if (!a || typeof a !== 'object') return undefined;
  const rec = a as Record<string, unknown>;
  const parts = [
    pick(rec, 'addressLine1', 'line_1', 'streetAddress'),
    pick(rec, 'addressLine2', 'line_2', 'apartment'),
    pick(rec, 'city'),
    pick(rec, 'state', 'addressState'),
    pick(rec, 'postalCode', 'postal_code', 'zip'),
    pick(rec, 'country', 'countryCode', 'country_code'),
  ].filter(Boolean);
  return parts.length ? parts.join(', ') : undefined;
}

// Best-available human name for an applicant/entity, for list & detail headers.
// The partner API redacts the raw CIP name, so for individuals we surface the
// identity LexisNexis resolved from the applicant's data; for entities we use the
// collected legal name. Falls back to a humanized external reference, then a
// generic label — never an empty string.
export function displayName(v: Verification): string {
  if (v.type === 'individual') {
    const lex = v.dataVendorResponses?.lexisNexisInstantID?.data as Record<string, unknown> | undefined;
    const reverse = lex?.reversePhone as Record<string, unknown> | undefined;
    const name = [pick(reverse, 'nameFirst'), pick(reverse, 'nameLast')].filter(Boolean).join(' ');
    if (name) return titleCase(name);
    return humanizeReference(v.externalUserId) || 'Individual applicant';
  }
  const e = (v.entity ?? undefined) as Record<string, unknown> | undefined;
  const legal = pick(e, 'legalName', 'entityName', 'business_name');
  if (legal) return legal;
  return humanizeReference(v.externalBusinessId) || 'Business entity';
}

// Turn a demo external reference like "delio-flagged-lp-8f21c0" into a readable
// fallback ("Delio Flagged LP") when no resolved identity is available yet.
function humanizeReference(ref?: string | null): string | undefined {
  if (!ref) return undefined;
  const parts = ref
    .split(/[-_]/)
    .filter((p) => p && !/^\d+$/.test(p) && !/^[0-9a-f]{5,}$/i.test(p));
  if (!parts.length) return undefined;
  return parts
    .map((p) => (p.length <= 3 ? p.toUpperCase() : p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()))
    .join(' ');
}

export function extractCollectedInfo(v: Verification): InfoGroup[] {
  const groups: InfoGroup[] = [];

  if (v.type === 'individual') {
    const lex = v.dataVendorResponses?.lexisNexisInstantID?.data as Record<string, unknown> | undefined;
    const reverse = lex?.reversePhone as Record<string, unknown> | undefined;
    const first = pick(reverse, 'nameFirst');
    const last = pick(reverse, 'nameLast');
    const items: InfoItem[] = [];
    const fullName = [first, last].filter(Boolean).join(' ');
    if (fullName) items.push({ label: 'Resolved name', value: titleCase(fullName) });
    const city = pick(reverse, 'addressCity');
    const state = pick(reverse, 'addressState');
    const loc = [city, state].filter(Boolean).join(', ');
    if (loc) items.push({ label: 'Resolved location', value: titleCase(loc) });
    const ssnState = pick(lex?.ssn, 'issuanceState');
    if (ssnState) items.push({ label: 'SSN issuance state', value: titleCase(ssnState) });
    if (items.length) groups.push({ title: 'Applicant', items });
  }

  if (v.type === 'entity' && v.entity) {
    const e = v.entity as Record<string, unknown>;
    const items: InfoItem[] = [];
    const add = (label: string, val?: string) => val && items.push({ label, value: val });
    add('Legal name', pick(e, 'legalName', 'entityName', 'business_name'));
    add('DBA name', pick(e, 'dbaName'));
    add('Entity type', pick(e, 'entityType', 'businessType'));
    add('EIN / Tax ID', pick(e, 'ein', 'taxId', 'business_federal_ein'));
    add('State of formation', pick(e, 'stateOfIncorporation', 'stateOfFormation'));
    add('Date of formation', pick(e, 'dateOfIncorporation', 'dateOfFormation'));
    add('Website', pick(e, 'website', 'business_url'));
    add('Address', joinAddress(e.address));
    if (items.length) groups.push({ title: 'Entity', items });
  }

  // Beneficial owners (KYB).
  const owners = v.beneficialOwnerResults ?? [];
  if (owners.length) {
    const items: InfoItem[] = [];
    owners.forEach((o, i) => {
      const name = [pick(o, 'firstName', 'name_first'), pick(o, 'lastName', 'name_last')]
        .filter(Boolean)
        .join(' ');
      const pct = pick(o, 'ownershipPercentage');
      const status = pick(o, 'status', 'entityStatus');
      const label = `Owner ${i + 1}`;
      const value = [name ? titleCase(name) : 'Beneficial owner', pct ? `${pct}%` : undefined, status]
        .filter(Boolean)
        .join(' · ');
      items.push({ label, value });
    });
    groups.push({ title: 'Beneficial owners', items });
  }

  // Identifiers group — always useful for correlation with the Delio run.
  const idItems: InfoItem[] = [];
  const extId = v.externalUserId || v.externalBusinessId || v.kycKybCorrelationId;
  if (extId) idItems.push({ label: 'External reference', value: String(extId) });
  idItems.push({ label: 'Verification ID', value: v.verificationId });
  if (v.submissionType) idItems.push({ label: 'Submission', value: v.submissionType });
  if (v.submittedAt) idItems.push({ label: 'Submitted', value: formatDate(v.submittedAt) });
  if (v.completedAt) idItems.push({ label: 'Completed', value: formatDate(v.completedAt) });
  groups.push({ title: 'Reference', items: idItems });

  return groups;
}

// Per-field verification signals derived from the riskTags vocabulary.
export function extractSignals(v: Verification): VerificationSignal[] {
  const tags = v.summary?.riskTags ?? [];
  const wanted = [
    'CIP Name Verified',
    'CIP DOB Verified',
    'CIP SSN Verified',
    'CIP Address Verified',
    'Phone Match',
    'Document Name Verified',
    'Document DOB Verified',
    'Document Address Verified',
    'Document Approved',
    'Name Verified',
    'DOB Verified',
    'Address Verified',
  ];
  const present = new Set(tags);
  return wanted
    .filter((w) => present.has(w))
    .map((label) => ({ label, state: 'pass' as const }));
}

function titleCase(s: string): string {
  return s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());
}

export function formatDate(iso?: string | null): string {
  if (!iso) return '—';
  const t = Date.parse(iso);
  if (!t) return '—';
  return new Date(t).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
