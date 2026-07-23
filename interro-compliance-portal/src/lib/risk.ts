// Risk normalizer — the "simple way to return the key elements of the verification
// result." Turns the raw, provider-specific vendor blob + riskTags + reviewReasons
// into a compact set of flags a reviewer can act on: PEP, OFAC, Sanctions,
// Watchlist, Adverse Media. Pure and defensive — every input may be missing.

import type {
  RiskAssessment,
  RiskFlag,
  RiskFlagKind,
  RiskOverall,
  RiskRating,
  Verification,
} from '../types';

function lc(s: unknown): string {
  return typeof s === 'string' ? s.toLowerCase() : '';
}

function anyMatch(haystack: string[], needles: string[]): string | undefined {
  for (const h of haystack) {
    const hl = h.toLowerCase();
    if (needles.some((n) => hl.includes(n))) return h;
  }
  return undefined;
}

export function summarizeRisk(v: Verification): RiskAssessment {
  const riskTags = v.summary?.riskTags ?? [];
  const reviewReasons = v.reviewReasons ?? [];
  const flags: RiskFlag[] = [];
  const seen = new Set<RiskFlagKind>();

  const push = (flag: RiskFlag) => {
    if (seen.has(flag.kind)) return;
    seen.add(flag.kind);
    flags.push(flag);
  };

  const lex = v.dataVendorResponses?.lexisNexisInstantID?.data;
  const watch = lex?.watchlists;
  const comply = v.dataVendorResponses?.complyAdvantage?.data;
  const categories = (comply?.watchlistCategories ?? []).map(lc);
  const matchedLists = (comply?.matchedLists ?? []).map(lc);
  const complyMatchCount = typeof comply?.matchCount === 'number' ? comply.matchCount : 0;

  const tagHay = [...riskTags, ...reviewReasons];

  // OFAC / SDN
  const ofacNum = typeof watch?.ofac === 'number' ? watch.ofac : 0;
  const ofacSdn = watch?.ofacSdn === true;
  const ofacTag = anyMatch(tagHay, ['ofac', 'sdn']);
  if (ofacNum > 0 || ofacSdn || ofacTag) {
    push({
      kind: 'OFAC',
      severity: 'high',
      label: 'OFAC / SDN match',
      source: ofacNum > 0 || ofacSdn ? 'LexisNexis InstantID' : 'Risk tags',
      detail: ofacTag || (ofacSdn ? 'OFAC SDN list hit' : 'OFAC watchlist hit'),
    });
  }

  // PEP
  const pepNum = typeof watch?.pep === 'number' ? watch.pep : 0;
  const pepCategory = categories.some((c) => c.includes('pep') || c.includes('political'));
  const pepTag = anyMatch(tagHay, ['pep', 'politically exposed']);
  if (pepNum > 0 || pepCategory || pepTag) {
    push({
      kind: 'PEP',
      severity: 'high',
      label: 'Politically Exposed Person',
      source: pepNum > 0 ? 'LexisNexis InstantID' : pepCategory ? 'ComplyAdvantage' : 'Risk tags',
      detail: pepTag || 'Subject flagged as a PEP',
    });
  }

  // Sanctions (ComplyAdvantage categories / matched lists / tags)
  const sanctionCat = categories.find((c) => c.includes('sanction'));
  const sanctionList = matchedLists.find((c) => c.includes('sanction'));
  const sanctionTag = anyMatch(tagHay, ['sanction']);
  if (sanctionCat || sanctionList || sanctionTag) {
    push({
      kind: 'SANCTIONS',
      severity: 'high',
      label: 'Sanctions list match',
      source: sanctionCat || sanctionList ? 'ComplyAdvantage' : 'Risk tags',
      detail: sanctionTag || sanctionList || 'Sanctions screening hit',
    });
  }

  // Adverse media
  const adverseCat = categories.find((c) => c.includes('adverse') || c.includes('media'));
  const adverseTag = anyMatch(tagHay, ['adverse media', 'adverse-media']);
  if (adverseCat || adverseTag) {
    push({
      kind: 'ADVERSE_MEDIA',
      severity: 'medium',
      label: 'Adverse media',
      source: adverseCat ? 'ComplyAdvantage' : 'Risk tags',
      detail: adverseTag || 'Negative news screening hit',
    });
  }

  // Generic watchlist (only if nothing more specific already covers it)
  const watchlistCount = typeof lex?.watchlistCount === 'number' ? lex.watchlistCount : 0;
  const watchlistTag = anyMatch(tagHay, ['watchlist', 'watch list']);
  if ((complyMatchCount > 0 || watchlistCount > 0 || watchlistTag) && flags.length === 0) {
    push({
      kind: 'WATCHLIST',
      severity: 'medium',
      label: 'Watchlist match',
      source: complyMatchCount > 0 ? 'ComplyAdvantage' : watchlistCount > 0 ? 'LexisNexis InstantID' : 'Risk tags',
      detail: watchlistTag || 'Screening returned a watchlist match',
    });
  }

  // Overall rollup.
  const status = lc(v.status);
  const riskLevel = v.summary?.riskLevel || v.riskRating || 'Low';
  const rl = lc(riskLevel);
  const requiresManualReview = Boolean(v.requiresManualReview);

  let overall: RiskOverall = 'clear';
  const hasHighFlag = flags.some((f) => f.severity === 'high');
  if (status === 'denied' || status === 'blocked' || hasHighFlag || rl === 'critical') {
    overall = 'hit';
  } else if (
    requiresManualReview ||
    status.includes('review') ||
    flags.length > 0 ||
    rl === 'high' ||
    rl === 'medium'
  ) {
    overall = 'review';
  }

  // Reviewer-facing rating — strictly low | medium | high.
  //   high   → a PEP or any watchlist-type hit (OFAC / sanctions / watchlist)
  //   medium → a tag denoting a mismatch on any PII data (name/DOB/SSN/address),
  //            or an adverse-media hit
  //   low    → everything else
  const hasWatchlistOrPep = flags.some(
    (f) => f.kind === 'PEP' || f.kind === 'OFAC' || f.kind === 'SANCTIONS' || f.kind === 'WATCHLIST',
  );
  const piiMismatch = Boolean(anyMatch(tagHay, ['mismatch', 'not match', 'no match', 'does not match']));
  const hasAdverseMedia = flags.some((f) => f.kind === 'ADVERSE_MEDIA');

  let rating: RiskRating = 'low';
  if (hasWatchlistOrPep) rating = 'high';
  else if (piiMismatch || hasAdverseMedia) rating = 'medium';

  return {
    overall,
    rating,
    riskLevel,
    requiresManualReview,
    flags,
    riskTags,
    reviewReasons,
  };
}
