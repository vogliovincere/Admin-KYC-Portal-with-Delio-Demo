import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Bookmark, ChevronRight, Check, X, FileText, Settings2, CheckCircle, AlertCircle } from 'lucide-react';
import { opportunities, investors } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import { InterroKyc } from '../../components/InterroKyc';

// Mock wallet balance for the LP
const mockWalletBalance = {
  GBP: 250000,
  USD: 175000,
};

type JourneyStep = 'sign_nda' | 'indicate_commitment' | 'kyc_aml' | 'payment' | 'subscription_agreement';

interface InvestAsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (investorId: string) => void;
}

function InvestAsModal({ isOpen, onClose, onSelect }: InvestAsModalProps) {
  if (!isOpen) return null;

  // The demo personas pulled from mockData. Real prefill data
  // (name/email/phone/address) lives on these records.
  const currentInvestor = investors.find((i) => i.id === '7') ?? investors[0];
  const entityAccount = investors.find((i) => i.id === 'davies-holdings') ?? investors[0];
  // Curated risk persona — its address ZIP triggers an OFAC hit in the Alloy
  // sandbox so the compliance review shows a real risk flag.
  const flaggedInvestor = investors.find((i) => i.id === 'flagged-lp') ?? investors[0];

  // Sentinel id for the "fresh start" option — no persona, no prefill.
  const NEW_LP_ID = 'new-lp-account';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-wpm-light rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-wpm-primary" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Invest as</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-gray-600 mb-6">
          Please select the account you'd like to use to invest, or choose 'Invest as current user'. You will need to switch back to your current account later, this can be done using the option at the top of your screen.
        </p>

        <div className="space-y-3">
          <button
            onClick={() => onSelect(currentInvestor.id)}
            className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-wpm-primary hover:bg-wpm-light/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-wpm-secondary text-white rounded-full flex items-center justify-center text-sm font-medium">
                JD
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-900">Invest as current user</p>
                <p className="text-sm text-gray-500">{currentInvestor.name}</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          <button
            onClick={() => onSelect(entityAccount.id)}
            className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-wpm-primary hover:bg-wpm-light/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                LP
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-900">{entityAccount.name}</p>
                <p className="text-sm text-gray-500">{entityAccount.email}</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          <button
            onClick={() => onSelect(flaggedInvestor.id)}
            className="w-full flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-wpm-primary hover:bg-wpm-light/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                JB
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-900">{flaggedInvestor.name}</p>
                <p className="text-sm text-gray-500">{flaggedInvestor.email}</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          <button
            onClick={() => onSelect(NEW_LP_ID)}
            className="w-full flex items-center justify-between p-4 border border-dashed border-gray-300 rounded-xl hover:border-wpm-primary hover:bg-wpm-light/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-sm font-medium">
                +
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-gray-900">New LP Account</p>
                  <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded text-[10px] font-semibold uppercase tracking-wide">
                    New
                  </span>
                </div>
                <p className="text-sm text-gray-500">Start a fresh KYC from scratch</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function OpportunityDetail() {
  const { id } = useParams<{ id: string }>();
  const {
    userRole,
    user,
    startInvestment,
    updateInvestment,
    activeInvestorId,
    setActiveInvestorId,
    isKycComplete,
    markKycComplete,
  } = useApp();
  const [showInvestModal, setShowInvestModal] = useState(false);
  const [showJourney, setShowJourney] = useState(false);
  const [currentStep, setCurrentStep] = useState<JourneyStep>('sign_nda');
  const [completedSteps, setCompletedSteps] = useState<JourneyStep[]>([]);
  const [ndaAgreed, setNdaAgreed] = useState(false);
  const [commitment, setCommitment] = useState('');
  const [currentInvestmentId, setCurrentInvestmentId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'ach_debit' | 'ach_credit' | 'wire'>('ach_debit');
  const [paymentInitiated, setPaymentInitiated] = useState(false);

  const opportunity = opportunities.find((o) => o.id === id);

  if (!opportunity) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Opportunity not found.</p>
      </div>
    );
  }

  const handleInvestorSelect = (investorId: string) => {
    const persona = investors.find((i) => i.id === investorId) ?? null;
    setActiveInvestorId(investorId);
    setShowInvestModal(false);
    setShowJourney(true);

    // Create investment in shared state
    const investmentId = `inv-${Date.now()}`;
    setCurrentInvestmentId(investmentId);
    startInvestment({
      investorId: persona?.id ?? user.id,
      investorName: persona?.name ?? user.name,
      opportunityId: opportunity.id,
      opportunityName: opportunity.name,
      currentStep: 'Sign NDA',
      stepNumber: 1,
      totalSteps: 5,
      commitment: null,
      currency: opportunity.currency,
    });
  };

  const handleNdaSubmit = () => {
    if (ndaAgreed) {
      setCompletedSteps([...completedSteps, 'sign_nda']);
      setCurrentStep('indicate_commitment');
      if (currentInvestmentId) {
        updateInvestment(currentInvestmentId, { currentStep: 'Indicate Commitment', stepNumber: 2 });
      }
    }
  };

  const advancePastKyc = () => {
    setCompletedSteps((prev) => prev.includes('kyc_aml') ? prev : [...prev, 'kyc_aml']);
    setCurrentStep('payment');
    if (currentInvestmentId) {
      updateInvestment(currentInvestmentId, { currentStep: 'Payment', stepNumber: 4 });
    }
  };

  const handleCommitmentSubmit = () => {
    if (commitment) {
      setCompletedSteps([...completedSteps, 'indicate_commitment']);
      const nextStep: JourneyStep = activeInvestorId && isKycComplete(activeInvestorId)
        ? 'payment'
        : 'kyc_aml';
      setCurrentStep(nextStep);
      if (currentInvestmentId) {
        updateInvestment(currentInvestmentId, {
          currentStep: nextStep === 'payment' ? 'Payment' : 'KYC/AML Verification',
          stepNumber: nextStep === 'payment' ? 4 : 3,
          commitment: parseFloat(commitment.replace(/,/g, '')) || null,
        });
      }
      // If KYC already complete this session, auto-mark step done so it shows ticked.
      if (nextStep === 'payment') {
        setCompletedSteps((prev) => prev.includes('kyc_aml') ? prev : [...prev, 'kyc_aml']);
      }
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount) + ' ' + currency;
  };

  const handlePaymentSubmit = () => {
    setPaymentInitiated(true);
    // For ACH Debit, auto-advance after delay
    if (paymentMethod === 'ach_debit') {
      setTimeout(() => {
        setCompletedSteps([...completedSteps, 'payment']);
        setCurrentStep('subscription_agreement');
        if (currentInvestmentId) {
          updateInvestment(currentInvestmentId, { currentStep: 'Subscription Agreement', stepNumber: 5 });
        }
        setPaymentInitiated(false);
      }, 2000);
    }
  };

  const handlePaymentContinue = () => {
    setCompletedSteps([...completedSteps, 'payment']);
    setCurrentStep('subscription_agreement');
    if (currentInvestmentId) {
      updateInvestment(currentInvestmentId, { currentStep: 'Subscription Agreement', stepNumber: 5 });
    }
    setPaymentInitiated(false);
  };

  const handleSubscriptionComplete = () => {
    setCompletedSteps([...completedSteps, 'subscription_agreement']);
    if (currentInvestmentId) {
      updateInvestment(currentInvestmentId, { currentStep: 'Complete', status: 'completed' });
    }
  };

  const isJourneyComplete = completedSteps.includes('subscription_agreement');

  const renderJourneyContent = () => {
    if (isJourneyComplete) {
      return (
        <div className="text-center py-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Investment Complete!</h3>
          <p className="text-sm text-gray-600 mb-4">
            Your investment in {opportunity.name} has been submitted successfully. You will receive confirmation shortly.
          </p>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-left">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-4 h-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
              <span className="text-sm font-medium text-emerald-700">Payment Status</span>
            </div>
            <p className="text-sm text-emerald-600">
              Your payment is being processed via Interro. Interest will begin accruing T+1 after settlement.
            </p>
          </div>
        </div>
      );
    }

    switch (currentStep) {
      case 'sign_nda':
        return (
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Sign NDA</h3>
            <p className="text-sm text-gray-600 mb-4">
              In order to progress and make your commitment we require you to sign the NDA.
            </p>
            <p className="text-sm text-gray-500 mb-4">
              You have pending documents that require your attention. Please review, sign, or complete these first, then return to continue.
            </p>

            <div className="border border-gray-200 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">NDA</span>
                <button className="text-sm text-wpm-primary hover:text-wpm-dark">
                  Click to complete
                </button>
              </div>
              <span className="text-xs text-yellow-600">Awaiting completion</span>
            </div>

            {/* NDA Content Preview */}
            <div className="border border-gray-200 rounded-lg p-4 mb-4 max-h-64 overflow-y-auto text-xs text-gray-600">
              <h4 className="font-semibold mb-2">Non-Disclosure Agreement (NDA)</h4>
              <p className="mb-2"><strong>1. Confidential Information</strong></p>
              <p className="mb-2">For the purposes of this Agreement, "Confidential Information" means any non-public, proprietary, or sensitive information disclosed by the Company to the Investor in connection with a potential private market investment. This includes, without limitation, financial statements, business models, forecasts, pitch materials, technical data, customer information, and any other information designated as confidential at the time of disclosure.</p>

              <p className="mb-2"><strong>2. Obligations of the Investor</strong></p>
              <p className="mb-2">The Investor agrees to: Maintain the confidentiality of all Confidential Information received. Use such information solely for the purpose of evaluating a potential investment in the Company. Not disclose Confidential Information to any third party, except to professional advisors who are bound by confidentiality obligations.</p>

              <p className="mb-2"><strong>3. Exclusions</strong></p>
              <p className="mb-2">Confidential Information does not include information that: Is or becomes publicly available through no fault of the Investor. Was already lawfully known to the Investor prior to disclosure. Is independently developed by the Investor without use of the Company's Confidential Information. Is required to be disclosed by law or regulation, provided the Investor gives the Company prompt notice.</p>

              <p className="mb-2"><strong>4. Term</strong></p>
              <p className="mb-2">This Agreement shall remain in effect for a period of two (2) years from the date of execution, unless otherwise extended in writing by the Parties.</p>

              <p className="mb-2"><strong>5. Miscellaneous</strong></p>
              <p className="mb-2">This Agreement shall be governed by and construed in accordance with the laws set out. Any disputes arising under this Agreement shall be resolved in a court of competent jurisdiction.</p>
            </div>

            <label className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                checked={ndaAgreed}
                onChange={(e) => setNdaAgreed(e.target.checked)}
                className="rounded border-gray-300 text-wpm-primary focus:ring-wpm-primary"
              />
              <span className="text-sm text-gray-700">
                I/Mr John Doe on the March 26, 2026, agree to the above.
              </span>
            </label>

            <div className="flex gap-3">
              <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
                Save
              </button>
              <button
                onClick={handleNdaSubmit}
                disabled={!ndaAgreed}
                className="px-4 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit
              </button>
            </div>
          </div>
        );

      case 'indicate_commitment':
        return (
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Indicate Your Commitment</h3>
            <p className="text-sm text-gray-600 mb-4">
              Please indicate how much you would like to invest in this opportunity. The minimum investment is £100,000.
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Investment Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">£</span>
                <input
                  type="text"
                  placeholder="100,000"
                  value={commitment}
                  onChange={(e) => setCommitment(e.target.value)}
                  className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Minimum investment: £100,000</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Investment Type</label>
              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-wpm-primary cursor-pointer">
                  <input type="radio" name="investmentType" defaultChecked className="text-wpm-primary" />
                  <div>
                    <span className="text-sm font-medium text-gray-900">Capital Contribution</span>
                    <p className="text-xs text-gray-500">Standard equity investment</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-wpm-primary cursor-pointer">
                  <input type="radio" name="investmentType" className="text-wpm-primary" />
                  <div>
                    <span className="text-sm font-medium text-gray-900">Loan Note</span>
                    <p className="text-xs text-gray-500">Fixed return investment</p>
                  </div>
                </label>
              </div>
            </div>

            <button
              onClick={handleCommitmentSubmit}
              disabled={!commitment}
              className="w-full px-4 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm Commitment
            </button>
          </div>
        );

      case 'kyc_aml': {
        const isNewLp = activeInvestorId === 'new-lp-account';
        const activeInvestor = activeInvestorId && !isNewLp
          ? investors.find((i) => i.id === activeInvestorId) ?? null
          : null;
        // Path type is fully determined by which persona was chosen at "Invest as".
        // - "New LP Account" => fresh start, no prefill, embed lands on Welcome.
        // - Corporate personas => entity flow.
        // - Individual personas => individual flow.
        const pathType: 'individual' | 'entity' | 'fresh' = isNewLp
          ? 'fresh'
          : activeInvestor?.type === 'corporate' ? 'entity' : 'individual';

        return (
          <div className="-mx-6">
            <div className="px-6">
              <h3 className="font-semibold text-gray-900 mb-2">Complete your KYC/AML check</h3>
              <p className="text-sm text-gray-600 mb-4">
                Complete the verification below to continue with your investment.
              </p>
            </div>

            <InterroKyc
              investor={activeInvestor}
              pathType={pathType}
              personaId={activeInvestorId ?? 'fresh'}
              onComplete={() => {
                if (activeInvestorId) markKycComplete(activeInvestorId);
                advancePastKyc();
              }}
            />
          </div>
        );
      }

      case 'payment':
        const commitmentAmount = parseFloat(commitment.replace(/,/g, '')) || 100000;
        const walletBalance = mockWalletBalance[opportunity.currency as keyof typeof mockWalletBalance] || 0;
        const hasSufficientFunds = walletBalance >= commitmentAmount;

        if (paymentInitiated) {
          return (
            <div>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Initiated!</h3>
                <p className="text-gray-600">
                  {paymentMethod === 'ach_debit'
                    ? "Your payment has been submitted. You'll receive confirmation once the funds are received and reconciled."
                    : "Please complete your transfer using the instructions below."}
                </p>
              </div>

              {/* Wire/ACH Credit Instructions - shown after submit */}
              {(paymentMethod === 'ach_credit' || paymentMethod === 'wire') && (
                <>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">
                      {paymentMethod === 'wire' ? 'Wire Instructions' : 'ACH Credit Instructions'}
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Bank Name</span>
                        <span className="text-gray-900 font-medium">Cross River Bank</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Routing Number</span>
                        <span className="text-gray-900 font-mono">021214891</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Account Number</span>
                        <span className="text-gray-900 font-mono">8827401956</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Account Name</span>
                        <span className="text-gray-900">Interro Inc. FBO Client</span>
                      </div>
                      {paymentMethod === 'wire' && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">SWIFT/BIC</span>
                          <span className="text-gray-900 font-mono">CRVRUS3B</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Payment Reference - emphasized */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-emerald-700">Payment Reference (Required)</span>
                      <span className="font-mono font-bold text-emerald-900 text-lg">AFT4RD</span>
                    </div>
                    <p className="text-xs text-emerald-600">
                      You MUST include this reference in your payment memo for automatic matching.
                    </p>
                  </div>

                  {/* Amount reminder */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Amount to Send</span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(commitmentAmount, opportunity.currency)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-amber-600 flex items-center gap-1 mb-4">
                    <AlertCircle className="w-3 h-3" />
                    Funds typically arrive within {paymentMethod === 'wire' ? '1 business day' : '1-2 business days'}
                  </p>

                  <button
                    onClick={handlePaymentContinue}
                    className="w-full px-4 py-3 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                  >
                    Continue
                  </button>
                </>
              )}
            </div>
          );
        }

        return (
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Make Payment</h3>
            <p className="text-sm text-gray-600 mb-4">
              Complete your investment by making a payment. Your funds will begin earning interest T+1 after settlement.
            </p>

            {/* Interro Payment Widget */}
            <div className="border border-emerald-200 rounded-xl overflow-hidden mb-4">
              {/* Widget Header */}
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                  <span className="text-white font-medium">Interro</span>
                </div>
                <span className="text-emerald-100 text-xs">Secure Payment</span>
              </div>

              {/* Widget Body */}
              <div className="bg-gradient-to-b from-emerald-50 to-white p-4">
                {/* Wallet Balance & Amount Due */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {/* Wallet Balance */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                    <p className="text-xs text-emerald-600 mb-1">Wallet Balance</p>
                    <p className="text-lg font-bold text-emerald-700">
                      {formatCurrency(walletBalance, opportunity.currency)}
                    </p>
                    <p className="text-xs text-emerald-600">Available</p>
                  </div>
                  {/* Amount Due */}
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 mb-1">Amount Due</p>
                    <p className="text-lg font-bold text-gray-900">
                      {formatCurrency(commitmentAmount, opportunity.currency)}
                    </p>
                    <p className="text-xs text-gray-500">Your Commitment</p>
                  </div>
                </div>

                {/* Sufficient Funds Indicator */}
                {hasSufficientFunds ? (
                  <div className="flex items-center gap-2 mb-4 p-2 bg-green-50 border border-green-200 rounded-lg">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-700">Sufficient funds available in your wallet</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 mb-4 p-2 bg-amber-50 border border-amber-200 rounded-lg">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span className="text-sm text-amber-700">Insufficient wallet balance - additional funds required</span>
                  </div>
                )}

                {/* Payment Method Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                  <div className="space-y-2">
                    <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors bg-white ${
                      paymentMethod === 'ach_debit' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-300'
                    }`}>
                      <input
                        type="radio"
                        name="journeyPaymentMethod"
                        checked={paymentMethod === 'ach_debit'}
                        onChange={() => setPaymentMethod('ach_debit')}
                        className="text-emerald-600"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900">ACH Debit</span>
                        <p className="text-xs text-gray-500">We pull from your linked bank account · 2-3 business days</p>
                      </div>
                    </label>
                    <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors bg-white ${
                      paymentMethod === 'ach_credit' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-300'
                    }`}>
                      <input
                        type="radio"
                        name="journeyPaymentMethod"
                        checked={paymentMethod === 'ach_credit'}
                        onChange={() => setPaymentMethod('ach_credit')}
                        className="text-emerald-600"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900">ACH Credit</span>
                        <p className="text-xs text-gray-500">You send from your bank to our account · 1-2 business days</p>
                      </div>
                    </label>
                    <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors bg-white ${
                      paymentMethod === 'wire' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-300'
                    }`}>
                      <input
                        type="radio"
                        name="journeyPaymentMethod"
                        checked={paymentMethod === 'wire'}
                        onChange={() => setPaymentMethod('wire')}
                        className="text-emerald-600"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900">Wire Transfer</span>
                        <p className="text-xs text-gray-500">You send wire to our account · Same or next day</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* ACH Debit - Bank Account Selector */}
                {paymentMethod === 'ach_debit' && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Debit From Account</label>
                    <select className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                      <option>Barclays ••••4821 (Verified)</option>
                      <option>HSBC ••••7392 (Verified)</option>
                      <option disabled>───────────────</option>
                      <option>+ Link new bank account</option>
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Bank accounts must be verified before use
                    </p>
                  </div>
                )}

                {/* ACH Credit / Wire - Note about instructions */}
                {(paymentMethod === 'ach_credit' || paymentMethod === 'wire') && (
                  <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-700">
                      {paymentMethod === 'wire' ? 'Wire' : 'ACH'} instructions will be provided after you initiate the payment.
                    </p>
                  </div>
                )}

                {/* Payment Reference */}
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-emerald-700">Payment Reference</span>
                    <span className="font-mono font-bold text-emerald-900">AFT4RD</span>
                  </div>
                  <p className="text-xs text-emerald-600 mt-1">
                    Include this reference for automatic reconciliation
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handlePaymentSubmit}
              className="w-full px-4 py-3 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
              Initiate Payment
            </button>

            <p className="text-xs text-gray-500 text-center mt-3">
              Payment processing powered by Interro. Your funds are protected.
            </p>
          </div>
        );

      case 'subscription_agreement':
        return (
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Complete Subscription Agreement</h3>
            <p className="text-sm text-gray-600 mb-4">
              Please sign the document to continue. Your signature will be added to the necessary investment paperwork.
            </p>

            <p className="text-sm text-gray-500 mb-4">
              Before we generate your document for signing, we may need a few details from you first. Please complete the steps below to move forward.
            </p>

            <div className="border border-gray-200 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Subscription Agreement (TM)</span>
                <button className="text-sm text-wpm-primary hover:text-wpm-dark flex items-center gap-1">
                  Click to complete
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs text-yellow-600">Awaiting completion</span>
            </div>

            <div className="flex gap-3">
              <button className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
                Complete Signature
              </button>
              <button
                onClick={handleSubscriptionComplete}
                className="flex-1 px-4 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors"
              >
                Skip for Demo
              </button>
            </div>
          </div>
        );
    }
  };

  const journeySteps = [
    { id: 'sign_nda' as JourneyStep, label: 'Sign NDA' },
    { id: 'indicate_commitment' as JourneyStep, label: 'Indicate Commitment' },
    { id: 'kyc_aml' as JourneyStep, label: 'Complete your KYC/AML check' },
    { id: 'payment' as JourneyStep, label: 'Make Payment', isInterro: true },
    { id: 'subscription_agreement' as JourneyStep, label: 'Complete Subscription Agreement' },
  ];

  return (
    <div className="flex h-full">
      {/* Main Content */}
      <div className={`flex-1 p-6 ${showJourney ? 'pr-96' : ''}`}>
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link to="/" className="hover:text-wpm-primary">Home</Link>
          <span>/</span>
          <Link to="/explore" className="hover:text-wpm-primary">Explore Opportunities</Link>
          <span>/</span>
          <span className="text-gray-900">{opportunity.name}</span>
        </div>

        {/* Hero */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
          <div className="flex">
            <div className="w-64 h-48 flex-shrink-0">
              <img
                src={opportunity.image}
                alt={opportunity.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                    {opportunity.name}
                  </h1>
                  <p className="text-sm text-gray-600 mb-4 max-w-xl">
                    {opportunity.description}
                  </p>
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                    <Check className="w-4 h-4" />
                    Newly Available
                  </span>
                </div>
                <button className="p-2 text-gray-400 hover:text-gray-600">
                  <Bookmark className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Key Actions */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Key Actions</h2>
            <span className="w-6 h-6 bg-wpm-primary text-white rounded-full flex items-center justify-center text-sm">
              1
            </span>
          </div>

          {userRole === 'lp' && !showJourney && (
            <div className="flex gap-3">
              <button
                onClick={() => setShowInvestModal(true)}
                className="px-6 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors"
              >
                Invest As
              </button>
              <button className="px-6 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
                Provide Feedback
              </button>
              <button className="px-6 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
                Actions
              </button>
            </div>
          )}

          {userRole === 'gp' && (
            <div className="flex gap-3">
              <Link
                to={`/manage-opportunity/${id}`}
                className="flex items-center gap-2 px-6 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors"
              >
                <Settings2 className="w-4 h-4" />
                Manage Opportunity
              </Link>
              <button className="px-6 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
                Preview
              </button>
              <button className="px-6 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
                Promote
              </button>
            </div>
          )}

          {showJourney && (
            <div>
              <span className="inline-block px-2 py-1 bg-green-100 text-green-700 text-xs rounded mb-2">
                Form Required
              </span>
              <p className="text-sm text-gray-600">NDA</p>
            </div>
          )}
        </div>

        {/* My Investment (when journey started) */}
        {showJourney && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">My Investment</h2>
              <span className="text-sm text-gray-500">Payment Reference: AFT4RD</span>
            </div>

            <div className="flex gap-8 mb-4">
              <div>
                <p className="text-sm text-gray-500">Committed</p>
                <p className="text-lg font-semibold">
                  {commitment ? `${parseInt(commitment).toLocaleString()} GBP` : 'None'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Received</p>
                <p className="text-lg font-semibold">None</p>
              </div>
            </div>

            <div className="flex gap-8 mb-4">
              <button className="text-sm text-wpm-primary hover:text-wpm-dark">
                Edit Investment
              </button>
              <button className="text-sm text-wpm-primary hover:text-wpm-dark">
                View All Steps
              </button>
              <button className="text-sm text-wpm-primary hover:text-wpm-dark">
                View Full Timeline
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Investment Progress</span>
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-wpm-primary rounded-full transition-all"
                  style={{ width: `${(completedSteps.length / 4) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Description */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
          <p className="text-sm text-gray-600 mb-4">
            {opportunity.description}
          </p>
          <p className="text-sm text-gray-600">
            Building on the success of its predecessor, the fund targets businesses that develop innovative, scalable solutions addressing global ecological challenges. Its core mission is to generate strong financial returns while creating measurable, positive environmental impact.
          </p>
        </div>
      </div>

      {/* Investment Journey Sidebar */}
      {showJourney && (
        <div className={`${currentStep === 'kyc_aml' ? 'w-[480px]' : 'w-96'} border-l border-gray-200 bg-white p-6 fixed right-0 top-16 bottom-0 overflow-y-auto`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-gray-900">Investment Journey</h2>
            <button onClick={() => setShowJourney(false)} className="text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress Steps */}
          <div className="mb-6">
            <p className="text-sm text-gray-500 mb-3">Previously Completed</p>
            {journeySteps.map((step) => {
              const isCompleted = completedSteps.includes(step.id);
              const isCurrent = currentStep === step.id;

              if (!isCompleted && !isCurrent) return null;

              return (
                <div key={step.id} className="flex items-center gap-3 mb-2">
                  {isCompleted ? (
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  ) : (
                    <div className="w-5 h-5 border-2 border-wpm-primary rounded-full" />
                  )}
                  <span className={`text-sm ${isCompleted ? 'text-gray-500' : 'text-gray-900'}`}>
                    {step.label}
                  </span>
                  {isCurrent && step.id === 'kyc_aml' && activeInvestorId && (
                    <span className="text-xs text-gray-500 ml-auto">
                      {activeInvestorId === 'new-lp-account'
                        ? 'new account'
                        : investors.find((i) => i.id === activeInvestorId)?.type === 'corporate' ? 'corporate' : 'individual'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="border-t border-gray-200 pt-6">
            <p className="text-sm text-gray-500 mb-4">What you need to do next</p>
            {renderJourneyContent()}
          </div>
        </div>
      )}

      {/* Invest As Modal */}
      <InvestAsModal
        isOpen={showInvestModal}
        onClose={() => setShowInvestModal(false)}
        onSelect={handleInvestorSelect}
      />
    </div>
  );
}
