import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { Reviewer } from './components/AppLayout';
import { SignIn } from './pages/SignIn';
import { VerificationsList } from './pages/VerificationsList';
import { VerificationDetail } from './pages/VerificationDetail';

const STORAGE_KEY = 'interro.portal.reviewer';

interface AuthContextValue {
  reviewer: Reviewer | null;
  signIn: (reviewer: Reviewer) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

function readStoredReviewer(): Reviewer | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Reviewer) : null;
  } catch {
    return null;
  }
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [reviewer, setReviewer] = useState<Reviewer | null>(() => readStoredReviewer());

  const value = useMemo<AuthContextValue>(
    () => ({
      reviewer,
      signIn: (r: Reviewer) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
        setReviewer(r);
      },
      signOut: () => {
        localStorage.removeItem(STORAGE_KEY);
        setReviewer(null);
      },
    }),
    [reviewer],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { reviewer } = useAuth();
  const location = useLocation();
  if (!reviewer) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<SignIn />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <VerificationsList />
            </RequireAuth>
          }
        />
        <Route
          path="/verification/:type/:id"
          element={
            <RequireAuth>
              <VerificationDetail />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
