# Admin KYC Portal + Delio Demo

Two apps that together demo the full KYC loop for Interro:

1. **Interro Compliance Portal** (`interro-compliance-portal/`) — a standalone,
   branded SaaS admin portal where a client reviews investors, sees the
   information collected in the embedded KYC UI, the risk/screening signals
   (PEP / OFAC / watchlist), and the submitted documents, then records an
   Approve / Deny decision with a comment.
2. **Delio host demo** (`Delio KYC Demo/wpm-platform/`) — the Delio LP invest
   prototype with the Interro embedded KYC UI integrated via the lightweight
   `@interroco/kyc-kyb-websdk`. An LP invests, reaches the KYC step, and completes
   verification in the embedded UI; the result then shows up in the portal.

See **[DEMO-README.md](./DEMO-README.md)** for the full run instructions, the
click-through demo script, the sandbox risk triggers, and the architecture notes.

## Quick start

```bash
# Terminal 1 — compliance portal (reviewer side)
cd interro-compliance-portal
npm install && npm run dev            # http://localhost:5174

# Terminal 2 — Delio host (LP side)
cd "Delio KYC Demo/wpm-platform"
npm install && npm run dev            # http://localhost:5173
```

## Configuration

- The Interro **DEV sandbox** API key is baked in as a fallback default so the
  demo runs out of the box. Override it (and the Alloy sandbox credentials used
  by the Delio host) via a local `.env.local` — see
  `Delio KYC Demo/wpm-platform/.env.example`. `.env.local` is git-ignored.
- No production secrets are committed to this repo.

## Not included here

This demo repo intentionally excludes Interro's backend/UI source, the internal
API spec, and any client-confidential material — it contains only the two demo
front-end apps.
