import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, X, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

type TabType = 'transactions' | 'indications';
type FilterType = 'all' | 'in_progress' | 'completed';
type ViewType = 'my_view' | 'user_group';

interface LPTransaction {
  id: string;
  opportunityId: string;
  opportunityName: string;
  paymentReference: string;
  currentStep: string;
  stepNumber: number;
  totalSteps: number;
  investment: number | null;
  currency: string;
  status: 'in_progress' | 'completed';
  hasCapitalCall?: boolean;
  capitalCallAmount?: number;
  capitalCallDueDate?: string;
}

const mockLPTransactions: LPTransaction[] = [
  {
    id: '1',
    opportunityId: '3',
    opportunityName: 'BC Limited',
    paymentReference: '88CAE2',
    currentStep: 'Committed',
    stepNumber: 1,
    totalSteps: 3,
    investment: 50000,
    currency: 'USD',
    status: 'in_progress',
  },
  {
    id: '2',
    opportunityId: '5',
    opportunityName: 'The Harbour North',
    paymentReference: '06C269',
    currentStep: 'Sign NDA',
    stepNumber: 1,
    totalSteps: 9,
    investment: null,
    currency: 'GBP',
    status: 'in_progress',
  },
  {
    id: '3',
    opportunityId: '2',
    opportunityName: 'Windsor VC Fund - Core 1',
    paymentReference: '3F2A07',
    currentStep: 'Request More Information',
    stepNumber: 1,
    totalSteps: 7,
    investment: null,
    currency: 'GBP',
    status: 'in_progress',
  },
  {
    id: '4',
    opportunityId: '2',
    opportunityName: 'Space X - Class 1A',
    paymentReference: 'E96966',
    currentStep: 'Indicate Commitment',
    stepNumber: 2,
    totalSteps: 9,
    investment: 1000000,
    currency: 'USD',
    status: 'in_progress',
  },
  {
    id: '5',
    opportunityId: '1',
    opportunityName: 'Private Markets Fund',
    paymentReference: 'CCC01D',
    currentStep: 'Due Diligence',
    stepNumber: 2,
    totalSteps: 7,
    investment: 250000,
    currency: 'USD',
    status: 'in_progress',
  },
  {
    id: '6',
    opportunityId: '4',
    opportunityName: 'Biodiversity Fund II',
    paymentReference: 'BIO2-CC2',
    currentStep: 'Capital Call #2 - Payment Due',
    stepNumber: 5,
    totalSteps: 6,
    investment: 500000,
    currency: 'GBP',
    status: 'in_progress',
    hasCapitalCall: true,
    capitalCallAmount: 125000,
    capitalCallDueDate: '2026-04-15',
  },
  {
    id: '7',
    opportunityId: '6',
    opportunityName: 'Capital Dynamics Fund',
    paymentReference: '1E3E93',
    currentStep: 'W-9 form upload',
    stepNumber: 3,
    totalSteps: 6,
    investment: 250000,
    currency: 'USD',
    status: 'in_progress',
  },
  {
    id: '8',
    opportunityId: '3',
    opportunityName: 'MJD Limited',
    paymentReference: 'MJD-001',
    currentStep: 'Complete',
    stepNumber: 5,
    totalSteps: 5,
    investment: 100000,
    currency: 'GBP',
    status: 'completed',
  },
];

// Mock wallet balance for the LP
const mockWalletBalance = {
  GBP: 250000,
  USD: 175000,
};

export function LPTransactions() {
  const { user, addSubmittedPayment, lpInvestments } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('transactions');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [activeView, setActiveView] = useState<ViewType>('my_view');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<LPTransaction | null>(null);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'ach_debit' | 'ach_credit' | 'wire'>('ach_debit');
  const [submittedPaymentMethod, setSubmittedPaymentMethod] = useState<'ach_debit' | 'ach_credit' | 'wire' | null>(null);

  // Combine mock transactions with LP investments from shared state
  const allTransactions: LPTransaction[] = [
    // LP investments from shared state (new transactions started by this user)
    ...lpInvestments.map(inv => ({
      id: inv.id,
      opportunityId: inv.opportunityId,
      opportunityName: inv.opportunityName,
      paymentReference: inv.id.replace('inv-', '').toUpperCase().slice(-6),
      currentStep: inv.currentStep,
      stepNumber: inv.stepNumber,
      totalSteps: inv.totalSteps,
      investment: inv.commitment,
      currency: inv.currency,
      status: inv.status,
    })),
    // Mock transactions
    ...mockLPTransactions,
  ];

  const filteredTransactions = allTransactions.filter(txn => {
    const matchesFilter = activeFilter === 'all' || txn.status === activeFilter.replace('_', '');
    const matchesSearch = txn.opportunityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          txn.paymentReference.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const formatCurrency = (amount: number | null, currency: string) => {
    if (amount === null) return '-';
    return new Intl.NumberFormat('en-GB', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount) + ' ' + currency;
  };

  const handlePayClick = (txn: LPTransaction) => {
    setSelectedTransaction(txn);
    setShowPaymentModal(true);
    setPaymentComplete(false);
    setPaymentMethod('ach_debit');
  };

  const handlePaymentSubmit = () => {
    if (selectedTransaction) {
      // Add to shared state so GP can see it
      addSubmittedPayment({
        reference: selectedTransaction.paymentReference,
        amount: selectedTransaction.capitalCallAmount || 0,
        currency: selectedTransaction.currency,
        investorName: user.name,
        opportunityName: selectedTransaction.opportunityName,
        opportunityId: selectedTransaction.opportunityId,
        paymentMethod: paymentMethod,
      });
    }
    setSubmittedPaymentMethod(paymentMethod);
    setPaymentComplete(true);
    // Only auto-close for ACH Debit (pull payment)
    // For ACH Credit/Wire, user needs to see instructions
    if (paymentMethod === 'ach_debit') {
      setTimeout(() => {
        setShowPaymentModal(false);
        setSelectedTransaction(null);
        setSubmittedPaymentMethod(null);
      }, 2000);
    }
  };

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-wpm-primary">Home</Link>
        <span>/</span>
        <span className="text-gray-900">All Transactions</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">All Transactions</h1>
        <div className="flex items-center bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveView('my_view')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeView === 'my_view' ? 'bg-wpm-primary text-white' : 'text-gray-600'
            }`}
          >
            My View
          </button>
          <button
            onClick={() => setActiveView('user_group')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeView === 'user_group' ? 'bg-wpm-primary text-white' : 'text-gray-600'
            }`}
          >
            User Group View
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab('transactions')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'transactions'
                ? 'text-wpm-primary border-wpm-primary'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            Transactions
          </button>
          <button
            onClick={() => setActiveTab('indications')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'indications'
                ? 'text-wpm-primary border-wpm-primary'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            Indications of Interest
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          {(['all', 'in_progress', 'completed'] as FilterType[]).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeFilter === filter
                  ? 'bg-wpm-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {filter === 'all' ? 'All' : filter === 'in_progress' ? 'In Progress' : 'Completed'}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search deals or paym..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent w-56"
          />
        </div>
      </div>

      {/* Section Header */}
      <h2 className="text-lg font-medium text-gray-900 mb-4">All</h2>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  <div className="flex items-center gap-1">
                    Opportunity
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  <div className="flex items-center gap-1">
                    Payment Reference
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  Current Step
                </th>
                <th className="text-right px-6 py-4 text-sm font-medium text-gray-500">
                  <div className="flex items-center gap-1 justify-end">
                    Investment
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  Status
                </th>
                <th className="text-right px-6 py-4 text-sm font-medium text-gray-500">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTransactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <Link
                      to={`/opportunity/${txn.opportunityId}`}
                      className="text-sm text-wpm-primary hover:text-wpm-dark font-medium"
                    >
                      {txn.opportunityName}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 font-mono">
                    {txn.paymentReference}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${
                        txn.hasCapitalCall ? 'bg-emerald-600' : 'bg-wpm-primary'
                      }`}>
                        {txn.stepNumber}
                      </span>
                      <span className={`text-sm ${txn.hasCapitalCall ? 'text-emerald-700 font-medium' : 'text-gray-700'}`}>
                        {txn.currentStep} ({txn.stepNumber} / {txn.totalSteps})
                      </span>
                      {txn.hasCapitalCall && (
                        <span className="ml-2 flex items-center gap-1 text-xs text-amber-600">
                          <Clock className="w-3 h-3" />
                          Due {txn.capitalCallDueDate}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium text-gray-900">
                    {formatCurrency(txn.investment, txn.currency)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 text-sm ${
                      txn.status === 'completed' ? 'text-green-600' : 'text-wpm-primary'
                    }`}>
                      {txn.status === 'completed' ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <span className="w-2 h-2 bg-wpm-primary rounded-full"></span>
                      )}
                      {txn.status === 'completed' ? 'Complete' : 'In Progress'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {txn.hasCapitalCall && (
                      <button
                        onClick={() => handlePayClick(txn)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                        </svg>
                        Pay
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredTransactions.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No transactions found.</p>
        </div>
      )}

      {/* Interro Payment Modal */}
      {showPaymentModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
            {/* Interro Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
                <span className="text-white font-semibold text-lg">Interro</span>
              </div>
              <button onClick={() => setShowPaymentModal(false)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {paymentComplete ? (
              <div className="p-6 flex-1 overflow-y-auto">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Initiated!</h3>
                  <p className="text-gray-600">
                    {submittedPaymentMethod === 'ach_debit'
                      ? "Your payment has been submitted. You'll receive confirmation once the funds are received and reconciled."
                      : "Please complete your transfer using the instructions below."}
                  </p>
                </div>

                {/* Wire/ACH Credit Instructions - shown after submit */}
                {(submittedPaymentMethod === 'ach_credit' || submittedPaymentMethod === 'wire') && selectedTransaction && (
                  <>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-3">
                        {submittedPaymentMethod === 'wire' ? 'Wire Instructions' : 'ACH Credit Instructions'}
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
                        {submittedPaymentMethod === 'wire' && (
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
                        <span className="font-mono font-bold text-emerald-900 text-lg">{selectedTransaction.paymentReference}</span>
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
                          {formatCurrency(selectedTransaction.capitalCallAmount || 0, selectedTransaction.currency)}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-amber-600 flex items-center gap-1 mb-4">
                      <AlertCircle className="w-3 h-3" />
                      Funds typically arrive within {submittedPaymentMethod === 'wire' ? '1 business day' : '1-2 business days'}
                    </p>

                    <button
                      onClick={() => {
                        setShowPaymentModal(false);
                        setSelectedTransaction(null);
                        setSubmittedPaymentMethod(null);
                        setPaymentComplete(false);
                      }}
                      className="w-full px-4 py-3 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                    >
                      Done
                    </button>
                  </>
                )}
              </div>
            ) : (
              <>
                <div className="p-6 flex-1 overflow-y-auto">
                  <h3 className="font-semibold text-gray-900 mb-1">Capital Call Payment</h3>
                  <p className="text-sm text-gray-500 mb-6">
                    {selectedTransaction.opportunityName} · {selectedTransaction.currentStep}
                  </p>

                  {/* Wallet Balance & Amount Due */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {/* Wallet Balance */}
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                      <p className="text-xs text-emerald-600 mb-1">Wallet Balance</p>
                      <p className="text-xl font-bold text-emerald-700">
                        {formatCurrency(mockWalletBalance[selectedTransaction.currency as keyof typeof mockWalletBalance] || 0, selectedTransaction.currency)}
                      </p>
                      <p className="text-xs text-emerald-600 mt-1">Available</p>
                    </div>
                    {/* Amount Due */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">Amount Due</p>
                      <p className="text-xl font-bold text-gray-900">
                        {formatCurrency(selectedTransaction.capitalCallAmount || 0, selectedTransaction.currency)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Due: {selectedTransaction.capitalCallDueDate}</p>
                    </div>
                  </div>

                  {/* Sufficient Funds Indicator */}
                  {(mockWalletBalance[selectedTransaction.currency as keyof typeof mockWalletBalance] || 0) >= (selectedTransaction.capitalCallAmount || 0) ? (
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

                  {/* Payment Method */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                    <div className="space-y-2">
                      <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                        paymentMethod === 'ach_debit' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-300'
                      }`}>
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'ach_debit'}
                          onChange={() => setPaymentMethod('ach_debit')}
                          className="text-emerald-600"
                        />
                        <div className="flex-1">
                          <span className="text-sm font-medium text-gray-900">ACH Debit</span>
                          <p className="text-xs text-gray-500">We pull from your linked bank account · 2-3 business days</p>
                        </div>
                      </label>
                      <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                        paymentMethod === 'ach_credit' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-300'
                      }`}>
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'ach_credit'}
                          onChange={() => setPaymentMethod('ach_credit')}
                          className="text-emerald-600"
                        />
                        <div className="flex-1">
                          <span className="text-sm font-medium text-gray-900">ACH Credit</span>
                          <p className="text-xs text-gray-500">You send from your bank to our account · 1-2 business days</p>
                        </div>
                      </label>
                      <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                        paymentMethod === 'wire' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-300'
                      }`}>
                        <input
                          type="radio"
                          name="paymentMethod"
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
                      <select className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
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
                      <span className="font-mono font-bold text-emerald-900">{selectedTransaction.paymentReference}</span>
                    </div>
                    <p className="text-xs text-emerald-600 mt-1">
                      Include this reference for automatic reconciliation
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-gray-200 bg-white shrink-0">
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
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
