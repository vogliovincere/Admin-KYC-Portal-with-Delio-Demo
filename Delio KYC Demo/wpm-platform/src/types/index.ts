export type UserRole = 'gp' | 'lp';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Opportunity {
  id: string;
  name: string;
  description: string;
  image: string;
  minInvestment: number;
  fundingGoal?: number;
  currency: string;
  status: 'published' | 'awaiting_approval' | 'draft' | 'closed';
  structure: string;
  daysLeft?: number;
  category: string;
}

export interface Transaction {
  id: string;
  opportunityId: string;
  opportunityName: string;
  investorId: string;
  investorName: string;
  paymentReference: string;
  currentStep: string;
  stepNumber: number;
  totalSteps: number;
  investment: number;
  currency: string;
  status: 'in_progress' | 'completed';
}

export interface Investor {
  id: string;
  name: string;
  email: string;
  type: 'individual' | 'corporate';
  // Optional prefill fields used to seed the embedded KYC widget.
  // Only data a user would plausibly already have on file after sign-up.
  firstName?: string;
  lastName?: string;
  phone?: string;
  dob?: string;
  taxId?: string;
  country?: { code: string; name: string; flag?: string };
  state?: string;
  streetAddress?: string;
  city?: string;
  postalCode?: string;
  apartment?: string;
  // Corporate-only
  entityName?: string;
  entityFileNumber?: string;
  entityState?: string;
}

export interface WorkflowStep {
  id: string;
  name: string;
  type: 'standard' | 'kyc_aml' | 'custom' | 'branch' | 'payment';
  order: number;
  paymentConfig?: {
    offeringType: 'drawdown' | 'spv_evergreen';
    paymentRails: ('wire' | 'ach' | 'sepa' | 'swift')[];
    capitalCallEnabled?: boolean;
    distributionEnabled?: boolean;
  };
}

export interface Workflow {
  id: string;
  name: string;
  steps: WorkflowStep[];
  status: 'default' | 'published' | 'draft';
  createdAt: string;
  description?: string;
}

export interface Document {
  id: string;
  name: string;
  opportunityId?: string;
  signatures?: number;
  size?: string;
  modifiedAt?: string;
}

export interface InsightArticle {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  source: string;
  date: string;
  type: 'insight' | 'event';
}

export interface InvestmentJourneyStep {
  id: string;
  name: string;
  status: 'completed' | 'current' | 'pending';
  description?: string;
}

export interface Investment {
  id: string;
  opportunityId: string;
  investorId: string;
  committed: number;
  received: number;
  currency: string;
  currentStep: string;
  journeySteps: InvestmentJourneyStep[];
}
