// Local decision store. The Interro API exposes compliance-decision *reads* but no
// partner-writable approve/deny endpoint, so a reviewer's decision + comment is
// recorded here (localStorage) for the demo. In production this would POST to a
// compliance-decision write endpoint — see the marked seam in DecisionBar.

import type { Decision, DecisionValue } from '../types';

const KEY = 'interro.portal.decisions.v1';

function readAll(): Record<string, Decision> {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<string, Decision>) : {};
  } catch {
    return {};
  }
}

function writeAll(map: Record<string, Decision>): void {
  localStorage.setItem(KEY, JSON.stringify(map));
}

export function getDecision(verificationId: string): Decision | undefined {
  return readAll()[verificationId];
}

export function getAllDecisions(): Record<string, Decision> {
  return readAll();
}

export function recordDecision(params: {
  verificationId: string;
  decision: DecisionValue;
  comment: string;
  reviewer: string;
}): Decision {
  const decision: Decision = {
    verificationId: params.verificationId,
    decision: params.decision,
    comment: params.comment,
    reviewer: params.reviewer,
    decidedAt: new Date().toISOString(),
  };
  const all = readAll();
  all[params.verificationId] = decision;
  writeAll(all);
  return decision;
}
