// Types modeling the Interro KYC/KYB verification API responses the portal reads.
// Fields mirror the live DEV responses from GET /v1/kyc/individuals and
// GET /v1/kyb/entities. Everything the vendor blob contains is kept loosely typed
// (Record<string, unknown>) because its shape varies by provider.

export type VerificationType = 'individual' | 'entity';

export interface Summary {
  riskLevel?: string; // Low | Medium | High | Critical
  riskTags?: string[];
  actionRecommended?: string;
}

export interface DocumentMeta {
  documentId?: string;
  documentType?: string;
  side?: string;
  status?: string;
  captureMethod?: string;
}

// An `uploads[]` entry carries a presigned S3 URL the browser can render directly.
export interface UploadMeta {
  id?: string;
  documentId?: string;
  documentType?: string;
  side?: string;
  fileName?: string;
  contentType?: string;
  url?: string; // presigned download URL (short-lived)
  expiresAt?: string;
}

// LexisNexis InstantID watchlist flags. pep/ofac are numeric counts (0 = clear);
// the rest are booleans. Extra keys tolerated.
export interface LexisWatchlists {
  pep?: number;
  ofac?: number;
  ofacSdn?: boolean;
  sdt?: boolean;
  fbi?: boolean;
  fincen?: boolean;
  nonSdn?: boolean;
  [k: string]: number | boolean | undefined;
}

export interface DataVendorResponses {
  lexisNexisInstantID?: { data?: { watchlists?: LexisWatchlists; watchlistCount?: number; [k: string]: unknown } };
  complyAdvantage?: {
    data?: {
      matchCount?: number;
      matches?: unknown[];
      matchedLists?: string[];
      watchlistSources?: string[];
      watchlistCategories?: string[];
      [k: string]: unknown;
    };
  };
  [k: string]: unknown;
}

// A single verification as returned by the API, unified across kyc/kyb. Raw kyb
// fields (entityStatus/entityRiskRating) are normalized into status/riskRating by
// the API client so the UI has one shape.
export interface Verification {
  type: VerificationType;
  verificationId: string;
  requestId?: string;
  organizationId?: string;
  externalUserId?: string | null;
  externalBusinessId?: string | null;
  kycKybCorrelationId?: string | null;
  submissionType?: string;
  status?: string; // Approved | Denied | Blocked | PendingReview | PendingStepUp | ...
  riskRating?: string | null; // Low | Medium | High | Critical
  requiresManualReview?: boolean;
  reviewReasons?: string[];
  summary?: Summary;
  documents?: DocumentMeta[];
  uploads?: UploadMeta[];
  dataVendorResponses?: DataVendorResponses;
  // Entity-only: the collected form snapshot + beneficial owners.
  entity?: Record<string, unknown> | null;
  beneficialOwnerResults?: Array<Record<string, unknown>>;
  createdAt?: string;
  submittedAt?: string | null;
  completedAt?: string | null;
  updatedAt?: string;
}

export type RiskFlagKind = 'OFAC' | 'PEP' | 'SANCTIONS' | 'WATCHLIST' | 'ADVERSE_MEDIA';
export type RiskSeverity = 'high' | 'medium' | 'low';

export interface RiskFlag {
  kind: RiskFlagKind;
  severity: RiskSeverity;
  label: string;
  source: string; // which vendor/field surfaced it
  detail?: string;
}

export type RiskOverall = 'clear' | 'review' | 'hit';

// The reviewer-facing rating shown in the Risk column. Only these three.
export type RiskRating = 'low' | 'medium' | 'high';

export interface RiskAssessment {
  overall: RiskOverall;
  // low | medium | high — high for a PEP/watchlist hit, medium for a PII
  // mismatch, low otherwise.
  rating: RiskRating;
  riskLevel: string; // Low/Medium/High/Critical (best available)
  requiresManualReview: boolean;
  flags: RiskFlag[];
  riskTags: string[];
  reviewReasons: string[];
}

export type DecisionValue = 'approved' | 'denied';

export interface Decision {
  verificationId: string;
  decision: DecisionValue;
  comment: string;
  reviewer: string;
  decidedAt: string;
}
