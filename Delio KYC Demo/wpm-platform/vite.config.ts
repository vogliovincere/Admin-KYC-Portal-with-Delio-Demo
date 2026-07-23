import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import zlib from 'node:zlib'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiBase = env.VITE_API_BASE_URL || 'https://ialta.sandbox.alloy.com/'

  // Alloy basic auth: workflow-token + secret. Resolved server-side by the dev proxy
  // so the secret never reaches the browser. The same injection happens in production
  // via api/alloy/[...path].ts.
  // Prefer the ALLOY_* names; fall back to VITE_WORKFLOW_* (Embeddable-UI's names) so
  // either pair works in wpm-platform/.env.local.
  const key = env.ALLOY_KEY || env.VITE_WORKFLOW_TOKEN
  const cred = env.ALLOY_SECRET || env.VITE_WORKFLOW_SECRET
  if (!key || !cred) {
    // eslint-disable-next-line no-console
    console.warn(
      '[alloy-proxy] no credentials found — set ALLOY_KEY/ALLOY_SECRET or VITE_WORKFLOW_TOKEN/VITE_WORKFLOW_SECRET in .env.local'
    )
  }
  const alloyAuth =
    key && cred
      ? 'Basic ' + Buffer.from(`${key}:${cred}`).toString('base64')
      : undefined

  // Interro KYC/KYB backend. The embedded verification UI is created via a
  // server-to-server POST /v1/sessions using the Interro API key. We keep the
  // key server-side (dev proxy here; api/interro/[...path].ts in prod) so it
  // never reaches the browser. The browser POSTs the session body (pathType +
  // cip prefill) to /api/interro/v1/sessions and this proxy injects X-Api-Key.
  const interroBase = env.INTERRO_API_BASE || 'https://dev-kyc-kyb.interro.co'
  const interroKey = env.INTERRO_API_KEY || 'interro_dev_apikey_2026'
  // The embedded verification UI (the page the SDK frames) is served here.
  const interroPortalBase = env.INTERRO_PORTAL_BASE || 'https://dev-portal.interro.co'

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api/alloy': {
          target: apiBase,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api\/alloy/, ''),
          ...(alloyAuth ? { headers: { Authorization: alloyAuth } } : {}),
        },
        // Delio's own server-to-server calls (create session, read verification
        // results for the flow). Injects the Interro API key server-side.
        '/api/interro': {
          target: interroBase,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api\/interro/, ''),
          headers: { 'X-Api-Key': interroKey },
        },

        // ── Same-origin embed proxy ────────────────────────────────────────
        // The embedded verification page (dev-portal.interro.co/embedded/*) sets
        // `X-Frame-Options: SAMEORIGIN` and no dynamic `frame-ancestors`, so a
        // browser refuses to frame it cross-origin from this dev host. We proxy
        // the page + its assets through this origin (making it same-origin) and
        // strip the framing headers, so the SDK can embed it. The embedded UI
        // source is NOT modified — this is a network-layer shim only.
        //
        // The embedded SPA talks to the Interro API at its absolute base
        // (https://dev-kyc-kyb.interro.co) with a Bearer sessionToken. That base
        // is rewritten in the served HTML/JS to the same-origin '/interro-embed-api'
        // path (below), so its calls avoid the API's cross-origin CORS block too.
        '/embedded': {
          target: interroPortalBase,
          changeOrigin: true,
          secure: false,
          selfHandleResponse: true,
          configure: (proxy) => {
            // Ask upstream for identity encoding so we can rewrite text bodies;
            // still decompress defensively below in case a CDN ignores it.
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.setHeader('accept-encoding', 'identity')
            })
            proxy.on('proxyRes', (proxyRes, _req, res) => {
              const headers = { ...proxyRes.headers }
              // Strip everything that would block cross-origin framing.
              delete headers['x-frame-options']
              delete headers['content-security-policy']
              delete headers['content-security-policy-report-only']

              const ct = String(headers['content-type'] || '')
              const isText = ct.includes('html') || ct.includes('javascript')

              if (!isText) {
                res.writeHead(proxyRes.statusCode || 502, headers)
                proxyRes.pipe(res)
                return
              }

              const chunks: Buffer[] = []
              proxyRes.on('data', (c: Buffer) => chunks.push(c))
              proxyRes.on('end', () => {
                let body = Buffer.concat(chunks)
                const enc = String(proxyRes.headers['content-encoding'] || '')
                try {
                  if (enc === 'gzip') body = zlib.gunzipSync(body)
                  else if (enc === 'br') body = zlib.brotliDecompressSync(body)
                  else if (enc === 'deflate') body = zlib.inflateSync(body)
                } catch {
                  /* fall back to raw body */
                }
                // Point the SPA's API base at our same-origin passthrough so its
                // Bearer-authed calls don't hit the API's cross-origin CORS wall.
                const text = body
                  .toString('utf8')
                  .split(interroBase)
                  .join('/interro-embed-api')
                const out = Buffer.from(text, 'utf8')
                delete headers['content-encoding']
                headers['content-length'] = String(out.length)
                res.writeHead(proxyRes.statusCode || 200, headers)
                res.end(out)
              })
            })
          },
        },

        // Pure passthrough for the embedded SPA's own API calls (Bearer
        // sessionToken auth — no key injection). Rewritten into the bundle above.
        '/interro-embed-api': {
          target: interroBase,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/interro-embed-api/, ''),
        },
      },
    },
  }
})
