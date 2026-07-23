// Interro KYC/KYB session creation + persona -> CIP prefill mapping.
//
// The new embedded UI is a lightweight Web SDK (@interroco/kyc-kyb-websdk). Unlike
// the old local iframe (which received prefill via a PREFILL postMessage), the SDK
// takes only a `sessionUrl`. Prefill therefore happens server-side at session
// creation time, via the `cip` object on POST /v1/sessions. This module builds
// that body from a Delio investor persona and calls the host's /api/interro proxy
// (which injects the Interro API key server-side — never in the browser).

import type { Investor } from '../types';

export type InterroPathType = 'individual' | 'entity' | 'fresh';

export interface InterroSession {
  sessionId: string;
  sessionUrl: string;
  sessionToken: string;
  status: string;
}

interface CipAddress {
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

// The Interro CIP schema models a phone as { countryCode, number }, not a raw
// string. Parse a persona's free-form phone into that shape. Returns undefined
// when there is nothing usable (the field is optional).
function toPhone(input?: string): { countryCode: string; number: string } | undefined {
  if (!input) return undefined;
  const digits = input.replace(/\D/g, '');
  if (!digits) return undefined;
  // US-style: 11 digits starting with a country code, or a bare 10-digit number.
  if (digits.length === 11 && digits.startsWith('1')) {
    return { countryCode: '+1', number: digits.slice(1) };
  }
  if (digits.length === 10) {
    return { countryCode: '+1', number: digits };
  }
  // Anything else: keep the leading digit(s) as a best-effort country code.
  return { countryCode: '+1', number: digits };
}

// Convert a MM/DD/YYYY (or already-ISO) date string to yyyy-MM-dd, which the
// Interro CIP schema expects. Returns undefined for empty/unparseable input.
function toIsoDate(input?: string): string | undefined {
  if (!input) return undefined;
  const trimmed = input.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const m = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const [, mm, dd, yyyy] = m;
    return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
  }
  return undefined;
}

// Strip formatting from an SSN/EIN so only digits remain (Interro expects digits).
function digitsOnly(input?: string): string | undefined {
  if (!input) return undefined;
  const d = input.replace(/\D/g, '');
  return d.length ? d : undefined;
}

function investorAddress(investor: Investor): CipAddress {
  return {
    addressLine1: investor.streetAddress || undefined,
    addressLine2: investor.apartment || undefined,
    city: investor.city || undefined,
    state: investor.state || undefined,
    postalCode: investor.postalCode || undefined,
    country: investor.country?.code || 'US',
  };
}

function firstLast(investor: Investor): { firstName: string; lastName: string } {
  const first = investor.firstName || investor.name.split(' ')[0] || '';
  const last = investor.lastName || investor.name.split(' ').slice(1).join(' ') || '';
  return { firstName: first, lastName: last };
}

// Build the `cip` object for POST /v1/sessions from a persona. Returns undefined
// for a fresh start (no persona) so the embed lands on its own blank flow.
export function buildCip(
  investor: Investor | null,
  pathType: InterroPathType,
): Record<string, unknown> | undefined {
  if (!investor || pathType === 'fresh') return undefined;

  if (pathType === 'entity') {
    // Entity CIP prefills entity-level fields only. UBO/control-person collection
    // is always interactive in the embedded UI, so it is intentionally omitted.
    return {
      entity: {
        legalName: investor.entityName || investor.name,
        entityType: 'llc',
        // Personas carry a file number, not an EIN; synthesize a demo EIN so the
        // entity screening step has an identifier to work with.
        ein: digitsOnly(investor.entityFileNumber) || '123456789',
        stateOfIncorporation: investor.entityState || investor.state || 'DE',
        countryOfIncorporation: investor.country?.code || 'US',
        email: investor.email || undefined,
        phone: toPhone(investor.phone),
        address: {
          addressLine1: investor.streetAddress || undefined,
          addressLine2: investor.apartment || undefined,
          city: investor.city || undefined,
          state: investor.entityState || investor.state || undefined,
          postalCode: investor.postalCode || undefined,
          country: investor.country?.code || 'US',
        },
      },
    };
  }

  const { firstName, lastName } = firstLast(investor);
  return {
    individual: {
      firstName,
      lastName,
      dateOfBirth: toIsoDate(investor.dob),
      ssn: digitsOnly(investor.taxId),
      email: investor.email || undefined,
      phone: toPhone(investor.phone),
      address: investorAddress(investor),
    },
  };
}

const INTERRO_THEME = {
  primaryColor: '#123524',
  accentColor: '#339966',
  textColor: '#18181B',
  headingColor: '#123524',
  fontFamily: "'Aptos', 'Segoe UI', system-ui, sans-serif",
  clientName: 'Delio',
};

// A same-origin dev host (localhost / 127.0.0.1) can't be registered as an
// allowed origin — the API's WAF blocks those strings. Filter them out and
// always keep the portal origin so `allowedOrigins` stays non-empty (required).
function buildAllowedOrigins(): string[] {
  const origin = window.location.origin;
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  const list = ['https://dev-portal.interro.co'];
  if (!isLocal) list.unshift(origin);
  return Array.from(new Set(list));
}

// The create response points sessionUrl at the portal host. When we're on a
// local dev origin, rewrite it to this origin's same-origin embed proxy so the
// SDK frames a page that (a) is same-origin and (b) has its framing headers
// stripped. On a deployed https origin, leave it as-is.
function toEmbeddableSessionUrl(sessionUrl: string): string {
  const origin = window.location.origin;
  const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  if (!isLocal) return sessionUrl;
  try {
    const u = new URL(sessionUrl);
    // e.g. https://dev-portal.interro.co/embedded/kyc-kyb/v/TOKEN
    //   ->  http://localhost:5173/embedded/kyc-kyb/v/TOKEN
    return `${origin}${u.pathname}${u.search}`;
  } catch {
    return sessionUrl;
  }
}

export interface CreateSessionParams {
  investor: Investor | null;
  pathType: InterroPathType;
  // Stable-ish external id so the compliance portal can correlate this run.
  externalId: string;
}

// Create an Interro verification session for the given persona/path. Calls the
// host's /api/interro proxy, which injects the API key + idempotency key.
export async function createInterroSession(params: CreateSessionParams): Promise<InterroSession> {
  const { investor, pathType, externalId } = params;
  const apiPathType = pathType === 'fresh' ? 'individual' : pathType;
  const cip = buildCip(investor, pathType);

  const body: Record<string, unknown> = {
    pathType: apiPathType,
    organizationId: 'org-default',
    callbackUrl: 'https://dev-portal.interro.co/embedded/kyc-kyb/complete',
    // Origins allowed to embed the verification UI. The API's WAF rejects any
    // request body containing `localhost`/`127.0.0.1` (SSRF rule), so a local
    // dev origin can't be registered here — and it doesn't need to be: on
    // localhost we frame the UI through this origin's same-origin embed proxy
    // (see vite.config.ts), which strips the framing headers. In a deployed
    // https environment the real origin IS included so framing is scoped.
    allowedOrigins: buildAllowedOrigins(),
    // kycVariant only applies to individual/joint paths.
    ...(apiPathType === 'entity' ? {} : { kycVariant: 'complete' }),
    theme: INTERRO_THEME,
    kycKybCorrelationId: externalId,
  };
  if (apiPathType === 'entity') {
    body.externalBusinessId = externalId;
  } else {
    body.externalUserId = externalId;
  }
  if (cip) body.cip = cip;

  const res = await fetch('/api/interro/v1/sessions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // A fresh idempotency key per create call (the proxy also backfills one).
      'X-Idempotency-Key':
        globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.round(Math.random() * 1e9)}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Interro session create failed (${res.status}): ${detail.slice(0, 300)}`);
  }

  const json = (await res.json()) as InterroSession;
  if (!json.sessionUrl) throw new Error('Interro session response missing sessionUrl');
  return { ...json, sessionUrl: toEmbeddableSessionUrl(json.sessionUrl) };
}

// Generate a demo external id that encodes the persona so verifications are easy
// to spot in the compliance portal (e.g. "delio-7-a1b2c3").
export function makeExternalId(personaId: string): string {
  const rand = (globalThis.crypto?.randomUUID?.() ?? `${Math.random()}`).replace(/\D/g, '').slice(0, 6);
  return `delio-${personaId}-${rand}`;
}
