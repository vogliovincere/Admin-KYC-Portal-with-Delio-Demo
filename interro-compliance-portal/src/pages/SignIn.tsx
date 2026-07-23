import { useState } from 'react';
import type { FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';

function deriveName(email: string): string {
  const local = email.split('@')[0] ?? email;
  return local
    .split(/[.\-_+]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join(' ') || 'Reviewer';
}

export function SignIn() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/';

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Enter both an email and a password to continue.');
      return;
    }
    signIn({ name: deriveName(email), email: email.trim() });
    navigate(from, { replace: true });
  }

  return (
    <div className="min-h-full flex items-center justify-center bg-gradient-to-br from-interro via-interro to-interro-hover px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-6">
          <img src="/interro-logo.png" alt="Interro" className="h-10 mb-4 bg-white/95 rounded-lg px-3 py-2" />
          <h1 className="text-white text-xl font-semibold tracking-tight">Compliance Portal</h1>
          <p className="text-white/70 text-sm mt-1 text-center">
            Review KYC and KYB verifications, screening results, and documents.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-black/5 p-6 sm:p-8">
          <h2 className="text-base font-semibold text-slate-900 mb-1">Sign in</h2>
          <p className="text-sm text-slate-500 mb-6">Use your reviewer credentials to continue.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                Work email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-lg bg-interro hover:bg-interro-hover text-white font-medium text-sm py-2.5 transition-colors"
            >
              Sign in
            </button>
          </form>

          <p className="text-xs text-slate-400 mt-5 text-center">
            Demo environment — use any email and password.
          </p>
        </div>
      </div>
    </div>
  );
}
