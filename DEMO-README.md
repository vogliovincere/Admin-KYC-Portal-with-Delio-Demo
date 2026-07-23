# Interro Embedded KYC + Compliance Portal — Demo

Two apps that together demo the full loop: an LP completes KYC inside the Delio
prototype (via the Interro embeddable Web SDK), then a GP reviews and approves/denies
the investor in a standalone Interro compliance portal — both reading the **live
Interro DEV backend**.

| App | Path | Dev URL | Role |
|---|---|---|---|
| Delio host (LP invest flow + embedded KYC) | `Delio KYC Demo/wpm-platform` | http://localhost:5173 | LP |
| Interro Compliance Portal | `interro-compliance-portal` | http://localhost:5174 | GP / reviewer |

## What was built

- **Embedded KYC via the Web SDK.** The old local-iframe embed at the `kyc_aml`
  step was replaced with the lightweight `@interroco/kyc-kyb-websdk`. On reaching
  KYC, the host creates a real Interro session server-side (persona → `cip`
  prefill, persona type → `individual` vs `entity` path) and mounts the SDK. The
  completion event advances the invest flow exactly as before. The old
  `Embeddable-UI/` folder is untouched and no longer used by this step.
- **Standalone Interro compliance portal.** A separate branded SaaS app: sign-in,
  verifications list, and a detail view with the information collected in the KYC
  UI, a risk & screening panel (PEP / OFAC / Sanctions / Watchlist), retrieved
  documents, and Approve / Deny + comment.
- **Key-element risk summary.** A normalizer decodes Interro's `riskTags` + the raw
  vendor blob (LexisNexis watchlists, ComplyAdvantage matches) into clear flags so
  a reviewer instantly sees a PEP or OFAC hit.

## Run it

Prereq: Node 18+. No Alloy credentials needed — the new KYC path uses the Interro
DEV API through a built-in dev key.

```bash
# Terminal 1 — Delio host (LP side)
cd "Delio KYC Demo/wpm-platform"
npm install
npm run dev            # http://localhost:5173

# Terminal 2 — Interro compliance portal (GP side)
cd interro-compliance-portal
npm install
npm run dev            # http://localhost:5174
```

Optional env overrides (either app, in `.env.local`): `INTERRO_API_KEY`,
`INTERRO_API_BASE` (default `https://dev-kyc-kyb.interro.co`).

## Demo script

**As the LP (Delio, :5173)**
1. Switch to the **LP view**, open an opportunity, click **Invest**.
2. On **"Invest as"**, pick a persona — this drives prefill and the KYC path:
   - **Jordan Blake** — individual path; address ZIP `41238` → **triggers a live OFAC hit** (the headline risk demo).
   - **John Doe** — individual path; expected to pass clean.
   - **Limited Partner Entity LLC** — **entity** path (KYB).
   - **New LP Account** — fresh start, no prefill.
3. Complete the verification in the embedded UI. It's a real Interro session,
   prefilled from the persona. On success the invest flow advances past KYC.

**As the GP (Portal, :5174)**
4. Open the portal, sign in (demo: any email + password).
5. The new verification appears at the top of the list (external reference starts
   with `delio-<persona>-…`). Open it.
6. Review: **Collected information** + verification signals, **Risk & screening**
   (for Jordan Blake, an OFAC flag), and **Documents**.
7. **Approve** or **Deny** with a comment. The decision is recorded in the portal.

## Sandbox risk triggers (Alloy DEV)

Outcomes are coerced by the address ZIP the applicant submits:
- `41238` → **OFAC hit**
- `33449` → **name mismatch**

Jordan Blake is pre-set to `41238`. Keep the ZIP unchanged in the embedded UI to
see the OFAC path.

## How it's wired

- Session creation: browser → `/api/interro/v1/sessions` (dev proxy / Vercel fn
  `api/interro/[...path].ts`) which injects the Interro API key server-side and
  returns only the `sessionUrl`. See `src/lib/interroSession.ts`,
  `src/components/InterroKyc.tsx`.
- Portal reads: `/api/interro/*` proxy injects the key; `src/lib/api.ts` merges
  KYC + KYB; `src/lib/risk.ts` builds the flags; `src/lib/collected.ts` extracts
  displayable data; documents render from the API's presigned `uploads[]` URLs.

## Known limitations (by design, for the demo)

- **Approve/Deny + comments are recorded in the portal (localStorage), not pushed
  to Interro** — the API exposes compliance-decision *reads* but no partner-writable
  approve/deny endpoint. The production seam is marked in `DecisionBar.tsx`.
- **Raw PII** (full SSN, etc.) is behind Interro's internal identity-profile scope
  and is not shown; the portal shows the resolved identity, entity snapshot,
  beneficial owners, verification signals, and documents.
- **Document links are time-limited** (presigned URLs, ~15 min); re-open the
  verification to refresh them.
- The embedded KYC UI itself was **not modified**.
