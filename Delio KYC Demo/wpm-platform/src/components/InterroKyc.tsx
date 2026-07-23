import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { mount, type InterroHandle } from '@interroco/kyc-kyb-websdk';
import type { Investor } from '../types';
import {
  createInterroSession,
  makeExternalId,
  type InterroPathType,
} from '../lib/interroSession';

interface InterroKycProps {
  investor: Investor | null;
  pathType: InterroPathType;
  // Persona id used to build the external id so the compliance portal can
  // correlate this verification back to the demo run.
  personaId: string;
  onComplete: () => void;
}

type Phase = 'creating' | 'mounted' | 'failed' | 'expired' | 'error';

/**
 * Embeds the Interro verification UI via the lightweight Web SDK.
 *
 * Flow: create a session server-side (persona -> cip prefill, path -> individual
 * vs entity) through the /api/interro proxy, then mount the SDK against the
 * returned sessionUrl. Terminal SDK events drive the host UI — on
 * `interro:flow:completed` we call `onComplete()` (which marks KYC done and
 * advances the invest flow), exactly the seam the old iframe used via KYC_COMPLETE.
 *
 * The old PREFILL/EMBED_READY/KYC_COMPLETE postMessage handshake is gone: the SDK
 * forbids sending PII over postMessage, so prefill moved to session creation.
 */
export function InterroKyc({ investor, pathType, personaId, onComplete }: InterroKycProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<Phase>('creating');
  const [errorMsg, setErrorMsg] = useState<string>('');
  // Bumped to force a full re-create + re-mount on retry.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let handle: InterroHandle | null = null;

    setPhase('creating');
    setErrorMsg('');

    (async () => {
      try {
        const session = await createInterroSession({
          investor,
          pathType,
          externalId: makeExternalId(personaId),
        });
        if (cancelled) return;
        const container = containerRef.current;
        if (!container) return;

        handle = mount({ container, sessionUrl: session.sessionUrl });
        setPhase('mounted');

        // Register handlers synchronously after mount (before any await) so an
        // already-terminal session is not missed.
        handle.on('interro:flow:completed', () => {
          onComplete();
        });
        handle.on('interro:flow:failed', (payload) => {
          if (cancelled) return;
          const reason = typeof payload.reason === 'string' ? payload.reason : '';
          setErrorMsg(reason || 'Verification could not be completed.');
          setPhase('failed');
        });
        handle.on('interro:session:expired', () => {
          if (cancelled) return;
          setPhase('expired');
        });
        handle.on('session:expired', () => {
          if (cancelled) return;
          setPhase('expired');
        });
        handle.on('sdk:ready:timeout', () => {
          if (cancelled) return;
          setErrorMsg('The verification UI took too long to load.');
          setPhase('error');
        });
        handle.on('sdk:load:failed', () => {
          if (cancelled) return;
          setErrorMsg('The verification UI failed to load.');
          setPhase('error');
        });
      } catch (err) {
        if (cancelled) return;
        setErrorMsg(err instanceof Error ? err.message : String(err));
        setPhase('error');
      }
    })();

    return () => {
      cancelled = true;
      handle?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [investor, pathType, personaId, attempt]);

  const retry = () => setAttempt((n) => n + 1);

  return (
    <div style={{ width: '100%', margin: 0, padding: 0 }}>
      {phase === 'creating' && (
        <div className="flex items-center justify-center gap-2 py-16 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Preparing your secure verification…</span>
        </div>
      )}

      {(phase === 'error' || phase === 'expired') && (
        <div className="mx-6 my-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-amber-900">
                {phase === 'expired' ? 'Your verification session expired' : 'We hit a snag loading verification'}
              </p>
              {errorMsg && <p className="text-sm text-amber-800 mt-1 break-words">{errorMsg}</p>}
              <button
                onClick={retry}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-700"
              >
                <RefreshCw className="w-4 h-4" />
                Start a new session
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'failed' && (
        <div className="mx-6 my-4 rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-red-900">Verification was not successful</p>
              {errorMsg && <p className="text-sm text-red-800 mt-1 break-words">{errorMsg}</p>}
              <p className="text-sm text-red-800 mt-2">
                The compliance team will review the details. You can continue and they will follow up.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* The SDK injects and auto-resizes its iframe inside this container. It must
          size to content (no fixed height), so we only constrain the max width. */}
      <div ref={containerRef} style={{ maxWidth: 720, margin: '0 auto', width: '100%' }} />
    </div>
  );
}
