// Top app bar shell used by every protected page.

import type { ReactNode } from 'react';
import { LogOut } from 'lucide-react';

export interface Reviewer {
  name: string;
  email: string;
}

export function AppLayout({
  reviewer,
  onSignOut,
  children,
}: {
  reviewer: Reviewer;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const initials = reviewer.name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-full flex flex-col">
      <header className="bg-interro text-white sticky top-0 z-20 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight lowercase">interro</span>
            <span className="text-xs uppercase tracking-wider text-white/60 font-medium hidden sm:inline">
              Compliance
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-accent text-white flex items-center justify-center text-xs font-semibold">
                {initials || '?'}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-sm font-medium">{reviewer.name}</div>
                <div className="text-[11px] text-white/60">{reviewer.email}</div>
              </div>
            </div>
            <button
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-white/90 hover:bg-white/10 transition-colors"
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6">{children}</main>
    </div>
  );
}
