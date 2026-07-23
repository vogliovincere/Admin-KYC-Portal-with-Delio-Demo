# Interro Embedded KYC + Compliance Portal — Demo Design

**Date:** 2026-07-23
**Purpose:** A demo showing (1) the Interro embeddable KYC/KYB UI integrated into the Delio LP investing flow via the lightweight Web SDK, and (2) a standalone Interro-branded compliance portal where a GP reviews the verification and approves/denies the investor.

## Decisions (locked)
- **Portal form-factor:** standalone Interro-branded SaaS app (own sign-in, nav, layout), separate from Delio. Reads the Interro DEV API directly.
- **Risk data:** curated risk persona on 100% live data. One demo investor's CIP triggers a real OFAC/PEP/manual-review outcome; the standard persona passes clean.
- **Portal hosting:** runs locally for the demo (`npm run dev`, port 5174). No deployment required.
- **Repo hygiene:** work in `Delio KYC Demo/wpm-platform` in place; portal is a new sibling app. No commits/pushes to the user's org, no PRs. The old `Embeddable-UI/` folder is left untouched.

## Environment facts (verified against DEV on 2026-07-23)
- API base `https://dev-kyc-kyb.interro.co`, key `interro_dev_apikey_2026` (header `X-Api-Key`), `organizationId=org-default` ("Delio Platform").
- `POST /v1/sessions` → returns `{ sessionId, sessionToken, sessionUrl, ... }`. **201 confirmed.**
- Embed/session URL: `https://dev-portal.interro.co/embedded/kyc-kyb/v/<sessionToken>` (== returned `sessionUrl`).
- **Auth model (verified):**
  - Create session → `X-Api-Key`.
  - `GET /v1/sessions/{id}` and `/documents` → **session token (Bearer) only** (API key = 401).
  - `GET /v1/kyc/individuals[/{id}]`, `GET /v1/kyb/entities[/{id}]` → **API key works** (404 not 401 on bogus id).
- **List endpoint** `GET /v1/kyc/individuals?organizationId=org-default` returns full results incl. `summary.riskTags`, `riskRating`, `requiresManualReview`, `reviewReasons`, `documents[]`, `uploads[]` (with **presigned S3 download URLs**), and `dataVendorResponses` (LexisNexis `watchlists.pep/ofac/ofacSdn`, ComplyAdvantage `matches/watchlistCategories`). Same for `/v1/kyb/entities`.
- **No partner-writable approve/deny endpoint** — compliance decisions are read-only. GP decision + comment stored locally in the portal.
- **Full raw PII** (`/identity-profile`) is internal-scope only; not used. Portal shows CIP + vendor verification signals + documents.
- **SDK:** `@interroco/kyc-kyb-websdk` (public npm, v0.0.5; also vendored at `repos/interro-kyc-kyb-ui/packages/websdk`). `mount({ container, sessionUrl })`, events `interro:flow:completed|failed`, `session:expired`, `sdk:ready:timeout`. No PII over postMessage; prefill is done server-side via the `cip` field at session creation.

## Component A — Delio host integration (`wpm-platform`)
Replace the old local-iframe `KycEmbed` (in `src/pages/lp/OpportunityDetail.tsx`) with an SDK-based `InterroKyc` component. Preserve the existing seam exactly:
- Same `kyc_aml` step; on completion call `markKycComplete(activeInvestorId)` + `advancePastKyc()`.
- Persona → path: individual persona (`id:'7'`) → `pathType:"individual"`; corporate persona (`id:'davies-holdings'`) → `pathType:"entity"`; `new-lp-account` → individual, no CIP.
- Persona → prefill: mapped to the `cip` object (individual: firstName/lastName/dob/ssn/email/phone/address; entity: legalName/ein/state/type + jointPrimary/UBO where applicable) in `POST /v1/sessions`.
- **New server endpoint** `POST /api/interro/sessions` (Vercel fn `api/interro/[...path].ts` + Vite dev-proxy in `vite.config.ts`) — holds `X-Api-Key`, builds CIP from persona, returns only `{ sessionUrl, sessionId }` to the browser. Mirrors the existing `/api/alloy` proxy pattern.
- `@interroco/kyc-kyb-websdk` added to `wpm-platform` deps. `Embeddable-UI/` and `build:embed` left untouched (no longer invoked for this step).

## Component B — Interro Compliance Portal (new standalone app `interro-compliance-portal/`)
Vite + React + Tailwind, Interro brand (deep green `#123524`, accent `#339966`, Aptos). Looks like a real SaaS product.
- **Server** (tiny Node/Express, or Vite dev middleware) holds `X-Api-Key`, exposes:
  - `GET /api/verifications` → merged list from `/v1/kyc/individuals` + `/v1/kyb/entities`.
  - `GET /api/verifications/:type/:id` → single verification detail.
  - `GET /api/documents/proxy?url=<presigned>` → streams the presigned S3 doc for in-browser view.
  - `GET/POST /api/decisions` → local decision + comment store (JSON file).
- **UI:**
  - Sign-in screen (demo credentials).
  - Verifications table: applicant, type, status, risk rating, review-required badge, submitted date.
  - Detail view — three panels: (1) Collected information; (2) Risk & screening — `riskTags` chips + decoded PEP/OFAC/Sanctions/Watchlist flags from a **risk normalizer** module; (3) Documents (proxied presigned URLs, rendered).
  - Decision bar: Approve / Deny + required comment; persisted locally; shows prior decision on revisit.

## Risk normalizer (the "key elements" summarizer)
A pure function `summarizeRisk(verification)` → `{ overall: 'clear'|'review'|'hit', flags: [{ kind:'PEP'|'OFAC'|'SANCTIONS'|'WATCHLIST'|'ADVERSE_MEDIA', severity, source, detail }], riskTags: string[], reviewReasons: string[] }`. Inputs: `summary.riskTags`, `reviewReasons`, `dataVendorResponses.lexisNexisInstantID.data.watchlists` (pep/ofac/ofacSdn/sdt...), `dataVendorResponses.complyAdvantage.data.matches/matchedLists/watchlistCategories`. Reused by both list (badge) and detail (panel).

## Build order (resumable blocks)
1. Delio host SDK integration (Component A).
2. Portal shell + backend proxy (Component B skeleton).
3. Portal list + detail + risk normalizer.
4. Document retrieval proxy + approve/deny + comment.
5. End-to-end verification + demo run README.

## Known limitations (demo-safe, surfaced in UI)
- Approve/deny + comments stored in the portal, not pushed to Interro (no write endpoint). UI marks the production seam.
- No decrypted SSN/PII (internal scope); portal shows exposed data only.
- Presigned document URLs expire (~15 min); fetched fresh per view.
