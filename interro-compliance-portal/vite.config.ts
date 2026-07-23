import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Interro Compliance Portal — standalone SaaS app for GP/compliance reviewers.
//
// Reads verifications from the Interro KYC/KYB backend. The Interro API key is
// injected here, server-side, so it never reaches the browser: the app calls
// /api/interro/* and this dev proxy adds X-Api-Key and forwards to Interro.
// (In production this proxy would be a real backend service — see README.)
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const interroBase = env.INTERRO_API_BASE || 'https://dev-kyc-kyb.interro.co'
  const interroKey = env.INTERRO_API_KEY || 'interro_dev_apikey_2026'

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5174,
      proxy: {
        '/api/interro': {
          target: interroBase,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api\/interro/, ''),
          headers: { 'X-Api-Key': interroKey },
        },
      },
    },
  }
})
