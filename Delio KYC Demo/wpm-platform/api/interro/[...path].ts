// Vercel serverless function: proxies /api/interro/<...> to the Interro KYC/KYB
// backend with the Interro API key injected from server-side env. Mirrors the
// Vite dev-server proxy (see wpm-platform/vite.config.ts) so the host app can
// create verification sessions via the same /api/interro/* paths in dev and prod.
//
// The browser POSTs /api/interro/v1/sessions with the session body (pathType +
// cip prefill); this function adds X-Api-Key and forwards to Interro. The key
// never reaches the browser.
//
// Env vars (Vercel project settings):
//   INTERRO_API_KEY  — Interro API key (server-side only; defaults to the DEV key)
//   INTERRO_API_BASE — defaults to https://dev-kyc-kyb.interro.co

export const config = { runtime: 'nodejs' };

interface VercelRequestLike {
  method?: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  setHeader: (name: string, value: string) => void;
  send: (body: string) => void;
  end: () => void;
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  const env = process.env;
  const apiKey = env.INTERRO_API_KEY || 'interro_dev_apikey_2026';
  const apiBase = (env.INTERRO_API_BASE || 'https://dev-kyc-kyb.interro.co').replace(/\/$/, '');

  // Reconstruct the upstream path: /api/interro/v1/sessions -> /v1/sessions
  const reqUrl = req.url ?? '';
  const pathPart = reqUrl.replace(/^\/api\/interro/, '') || '/';
  const upstreamUrl = `${apiBase}${pathPart}`;

  const incomingContentType =
    (req.headers['content-type'] as string | undefined) || 'application/json';

  const method = (req.method || 'GET').toUpperCase();
  let bodyToForward: string | undefined;
  if (method !== 'GET' && method !== 'HEAD' && req.body !== undefined) {
    bodyToForward = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
  }

  // POST /v1/sessions requires a fresh idempotency key per create call. Honor a
  // client-supplied one; otherwise generate one server-side.
  const idempotencyKey =
    (req.headers['x-idempotency-key'] as string | undefined) ||
    (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `${Date.now()}-${Math.round(Math.random() * 1e9)}`);

  let upstreamResp: Response;
  try {
    upstreamResp = await fetch(upstreamUrl, {
      method,
      headers: {
        'X-Api-Key': apiKey,
        'X-Idempotency-Key': idempotencyKey,
        'Content-Type': incomingContentType,
        Accept: 'application/json',
      },
      body: bodyToForward,
    });
  } catch (err) {
    res.status(502).setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify({ error: 'Upstream Interro request failed', detail: String(err) }));
    return;
  }

  const text = await upstreamResp.text();
  res.status(upstreamResp.status);
  const upstreamCt = upstreamResp.headers.get('content-type');
  if (upstreamCt) res.setHeader('Content-Type', upstreamCt);
  res.send(text);
}
