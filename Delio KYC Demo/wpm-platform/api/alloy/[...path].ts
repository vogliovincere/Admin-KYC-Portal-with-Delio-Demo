// Vercel serverless function: proxies /api/alloy/<...> to the Alloy sandbox API
// with HTTP Basic auth injected from server-side env. Mirrors the behaviour of
// the Vite dev-server proxy (see wpm-platform/vite.config.ts) so the embedded
// KYC widget can call the same /api/alloy/* paths in dev and in prod.
//
// Env vars (Vercel project settings):
//   ALLOY_KEY      — workflow token (server-side only, no VITE_ prefix)
//   ALLOY_SECRET   — workflow auth value
//   ALLOY_API_BASE — defaults to https://ialta.sandbox.alloy.com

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
  // Prefer ALLOY_*; fall back to VITE_WORKFLOW_* so either env-var pair works.
  const key = env.ALLOY_KEY || env.VITE_WORKFLOW_TOKEN;
  const pass = env.ALLOY_SECRET || env.VITE_WORKFLOW_SECRET;
  const apiBase = (env.ALLOY_API_BASE || 'https://ialta.sandbox.alloy.com').replace(/\/$/, '');

  if (!key || !pass) {
    res.status(500).setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify({ error: 'Alloy credentials not configured on server' }));
    return;
  }

  // Reconstruct the upstream path: /api/alloy/foo/bar -> /foo/bar
  const reqUrl = req.url ?? '';
  const pathPart = reqUrl.replace(/^\/api\/alloy/, '') || '/';

  const auth = 'Basic ' + Buffer.from(`${key}:${pass}`).toString('base64');

  const upstreamUrl = `${apiBase}${pathPart}`;

  const incomingContentType =
    (req.headers['content-type'] as string | undefined) || 'application/json';

  const method = (req.method || 'GET').toUpperCase();
  let bodyToForward: string | undefined;
  if (method !== 'GET' && method !== 'HEAD' && req.body !== undefined) {
    bodyToForward =
      typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
  }

  let upstreamResp: Response;
  try {
    upstreamResp = await fetch(upstreamUrl, {
      method,
      headers: {
        Authorization: auth,
        'Content-Type': incomingContentType,
        Accept: 'application/json',
      },
      body: bodyToForward,
    });
  } catch (err) {
    res.status(502).setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify({ error: 'Upstream Alloy request failed', detail: String(err) }));
    return;
  }

  const text = await upstreamResp.text();
  res.status(upstreamResp.status);
  const upstreamCt = upstreamResp.headers.get('content-type');
  if (upstreamCt) res.setHeader('Content-Type', upstreamCt);
  res.send(text);
}
