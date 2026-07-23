import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  X,
  Check,
  RefreshCw,
  Send,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

type TabType = 'pending' | 'matched' | 'reconciled' | 'exceptions';
type ReconciliationStatus = 'pending' | 'matched' | 'reconciled' | 'exception';

interface BankTransaction {
  id: string;
  bankName: string;
  amount: number;
  currency: string;
  reference: string;
  senderName: string;
  receivedAt: string;
  status: ReconciliationStatus;
  matchedPaymentId?: string;
  isSubmittedPayment?: boolean;
  opportunityName?: string;
}

interface ExpectedPayment {
  id: string;
  investorName: string;
  opportunityName: string;
  expectedAmount: number;
  currency: string;
  paymentReference: string;
  dueDate: string;
  status: 'awaiting' | 'partial' | 'received' | 'overdue';
  isNewInvestment?: boolean;
}

// Mock data for bank transactions
const mockBankTransactions: BankTransaction[] = [
  {
    id: 'bt1',
    bankName: 'JPMorgan Chase',
    amount: 500000,
    currency: 'GBP',
    reference: 'BAA442-ACME',
    senderName: 'Acme Plc',
    receivedAt: '2026-03-26 09:15:00',
    status: 'pending',
  },
  {
    id: 'bt2',
    bankName: 'Barclays',
    amount: 150000,
    currency: 'GBP',
    reference: 'AFT4RD',
    senderName: 'M Davies',
    receivedAt: '2026-03-26 10:30:00',
    status: 'pending',
  },
  {
    id: 'bt3',
    bankName: 'HSBC',
    amount: 1500000,
    currency: 'USD',
    reference: 'FD3AC5-BRAZILIA',
    senderName: 'Brazilia Advisory LLC',
    receivedAt: '2026-03-25 14:22:00',
    status: 'matched',
    matchedPaymentId: 'ep3',
  },
  {
    id: 'bt4',
    bankName: 'Citi',
    amount: 900000,
    currency: 'USD',
    reference: '72DD22',
    senderName: 'Samuel Fisher',
    receivedAt: '2026-03-25 11:05:00',
    status: 'reconciled',
    matchedPaymentId: 'ep4',
  },
  {
    id: 'bt5',
    bankName: 'Deutsche Bank',
    amount: 245000,
    currency: 'EUR',
    reference: 'UNKNOWN-REF',
    senderName: 'Unknown Sender GmbH',
    receivedAt: '2026-03-24 16:45:00',
    status: 'exception',
  },
];

const mockExpectedPayments: ExpectedPayment[] = [
  {
    id: 'ep1',
    investorName: 'Acme Plc',
    opportunityName: 'MJD Limited',
    expectedAmount: 500000,
    currency: 'GBP',
    paymentReference: 'BAA442',
    dueDate: '2026-03-28',
    status: 'awaiting',
  },
  {
    id: 'ep2',
    investorName: 'Matt Joseph Davies',
    opportunityName: 'Biodiversity Fund II',
    expectedAmount: 150000,
    currency: 'GBP',
    paymentReference: 'AFT4RD',
    dueDate: '2026-03-30',
    status: 'awaiting',
  },
  {
    id: 'ep3',
    investorName: 'Brazilia Advisory',
    opportunityName: 'Axxes Private Markets Fund',
    expectedAmount: 1500000,
    currency: 'USD',
    paymentReference: 'FD3AC5',
    dueDate: '2026-03-25',
    status: 'received',
  },
  {
    id: 'ep4',
    investorName: 'Samuel Fisher',
    opportunityName: 'Capital Dynamics Fund',
    expectedAmount: 900000,
    currency: 'USD',
    paymentReference: '72DD22',
    dueDate: '2026-03-24',
    status: 'received',
  },
  {
    id: 'ep5',
    investorName: 'Windsor VC Fund',
    opportunityName: 'Windsor VC Fund - Core I',
    expectedAmount: 400000,
    currency: 'EUR',
    paymentReference: 'BEEE64',
    dueDate: '2026-03-20',
    status: 'overdue',
  },
];

interface MatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: BankTransaction | null;
  expectedPayments: ExpectedPayment[];
  onMatch: (transactionId: string, paymentId: string) => void;
}

function MatchModal({ isOpen, onClose, transaction, expectedPayments, onMatch }: MatchModalProps) {
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);

  if (!isOpen || !transaction) return null;

  const availablePayments = expectedPayments.filter(
    p => p.status === 'awaiting' || p.status === 'overdue'
  );

  // Find potential matches based on reference or amount
  const suggestedMatches = availablePayments.filter(p => {
    const refMatch = transaction.reference.toLowerCase().includes(p.paymentReference.toLowerCase());
    const amountMatch = Math.abs(transaction.amount - p.expectedAmount) < 100; // Within 100 tolerance
    const currencyMatch = transaction.currency === p.currency;
    return (refMatch || amountMatch) && currencyMatch;
  });

  const handleConfirmMatch = () => {
    if (selectedPayment) {
      onMatch(transaction.id, selectedPayment);
      setSelectedPayment(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-emerald-200">
        {/* Interro Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
            <span className="text-white font-medium">Interro</span>
          </div>
          <span className="text-emerald-100 text-sm">Payment Matching</span>
        </div>
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Match Bank Transaction</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Transaction Details */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Incoming Transaction</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Amount:</span>
                <span className="ml-2 font-semibold text-gray-900">
                  {transaction.currency} {transaction.amount.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Reference:</span>
                <span className="ml-2 font-mono text-gray-900">{transaction.reference}</span>
              </div>
              <div>
                <span className="text-gray-500">Sender:</span>
                <span className="ml-2 text-gray-900">{transaction.senderName}</span>
              </div>
              <div>
                <span className="text-gray-500">Bank:</span>
                <span className="ml-2 text-gray-900">{transaction.bankName}</span>
              </div>
            </div>
          </div>

          {/* Suggested Matches */}
          {suggestedMatches.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Suggested Matches
              </h3>
              <div className="space-y-2">
                {suggestedMatches.map((payment) => (
                  <label
                    key={payment.id}
                    className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedPayment === payment.id
                        ? 'border-wpm-primary bg-wpm-light'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={selectedPayment === payment.id}
                        onChange={() => setSelectedPayment(payment.id)}
                        className="text-wpm-primary"
                      />
                      <div>
                        <p className="font-medium text-gray-900">{payment.investorName}</p>
                        <p className="text-sm text-gray-500">
                          {payment.opportunityName} · Ref: {payment.paymentReference}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {payment.currency} {payment.expectedAmount.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">Due: {payment.dueDate}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* All Available Payments */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">All Pending Payments</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {availablePayments
                .filter(p => !suggestedMatches.find(s => s.id === p.id))
                .map((payment) => (
                  <label
                    key={payment.id}
                    className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedPayment === payment.id
                        ? 'border-wpm-primary bg-wpm-light'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={selectedPayment === payment.id}
                        onChange={() => setSelectedPayment(payment.id)}
                        className="text-wpm-primary"
                      />
                      <div>
                        <p className="font-medium text-gray-900">{payment.investorName}</p>
                        <p className="text-sm text-gray-500">
                          {payment.opportunityName} · Ref: {payment.paymentReference}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {payment.currency} {payment.expectedAmount.toLocaleString()}
                      </p>
                      {payment.status === 'overdue' && (
                        <span className="text-xs text-red-600">Overdue</span>
                      )}
                    </div>
                  </label>
                ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          <div className="flex items-center gap-2 text-xs text-emerald-600">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
            <span>Powered by <strong>Interro</strong></span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmMatch}
              disabled={!selectedPayment}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                selectedPayment
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              Confirm Match
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Reconciliation() {
  const { submittedPayments, lpInvestments } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [localTransactionUpdates, setLocalTransactionUpdates] = useState<Record<string, { status: ReconciliationStatus; matchedPaymentId?: string }>>({});
  const [localPaymentUpdates, setLocalPaymentUpdates] = useState<Record<string, ExpectedPayment['status']>>({});
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<BankTransaction | null>(null);
  const [showConfirmReconcile, setShowConfirmReconcile] = useState<string | null>(null);

  // Derive expected payments from mock data + LP investments
  const payments: ExpectedPayment[] = [
    // LP investments that have commitments become expected payments
    ...lpInvestments
      .filter(inv => inv.commitment && inv.commitment > 0)
      .map(inv => ({
        id: `ep-${inv.id}`,
        investorName: inv.investorName,
        opportunityName: inv.opportunityName,
        expectedAmount: inv.commitment!,
        currency: inv.currency,
        paymentReference: inv.id.replace('inv-', '').toUpperCase().slice(-6),
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days from now
        status: (localPaymentUpdates[`ep-${inv.id}`] || 'awaiting') as ExpectedPayment['status'],
        isNewInvestment: true,
      })),
    // Mock expected payments
    ...mockExpectedPayments.map(p => ({
      ...p,
      status: localPaymentUpdates[p.id] || p.status,
    })),
  ];

  // Derive transactions from mock data + submitted payments
  const transactions: BankTransaction[] = [
    // Convert submitted payments to bank transactions
    ...submittedPayments.map(sp => ({
      id: sp.id,
      bankName: sp.paymentMethod === 'ach_debit' ? 'ACH Debit' : sp.paymentMethod === 'ach_credit' ? 'ACH Credit' : 'Wire Transfer',
      amount: sp.amount,
      currency: sp.currency,
      reference: sp.reference,
      senderName: sp.investorName,
      receivedAt: sp.submittedAt,
      status: (localTransactionUpdates[sp.id]?.status || 'pending') as ReconciliationStatus,
      matchedPaymentId: localTransactionUpdates[sp.id]?.matchedPaymentId,
      isSubmittedPayment: true,
      opportunityName: sp.opportunityName,
    })),
    // Include mock transactions with any local status updates
    ...mockBankTransactions.map(t => ({
      ...t,
      status: (localTransactionUpdates[t.id]?.status || t.status) as ReconciliationStatus,
      matchedPaymentId: localTransactionUpdates[t.id]?.matchedPaymentId || t.matchedPaymentId,
    })),
  ];

  // Update local transaction status
  const updateTransactionStatus = (id: string, status: ReconciliationStatus, matchedPaymentId?: string) => {
    setLocalTransactionUpdates(prev => ({
      ...prev,
      [id]: { status, matchedPaymentId: matchedPaymentId || prev[id]?.matchedPaymentId }
    }));
  };

  const tabs: { id: TabType; label: string; count: number }[] = [
    { id: 'pending', label: 'Pending', count: transactions.filter(t => t.status === 'pending').length },
    { id: 'matched', label: 'Matched', count: transactions.filter(t => t.status === 'matched').length },
    { id: 'reconciled', label: 'Reconciled', count: transactions.filter(t => t.status === 'reconciled').length },
    { id: 'exceptions', label: 'Exceptions', count: transactions.filter(t => t.status === 'exception').length },
  ];

  const filteredTransactions = transactions.filter(t => {
    const matchesTab = t.status === activeTab ||
      (activeTab === 'pending' && t.status === 'pending') ||
      (activeTab === 'matched' && t.status === 'matched') ||
      (activeTab === 'reconciled' && t.status === 'reconciled') ||
      (activeTab === 'exceptions' && t.status === 'exception');
    const matchesSearch =
      t.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.reference.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleOpenMatch = (transaction: BankTransaction) => {
    setSelectedTransaction(transaction);
    setShowMatchModal(true);
  };

  const handleMatch = (transactionId: string, paymentId: string) => {
    updateTransactionStatus(transactionId, 'matched', paymentId);
    setLocalPaymentUpdates(prev => ({ ...prev, [paymentId]: 'received' }));
  };

  const handleReconcile = (transactionId: string) => {
    updateTransactionStatus(transactionId, 'reconciled');
    setShowConfirmReconcile(null);
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusIcon = (status: ReconciliationStatus) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-amber-500" />;
      case 'matched':
        return <ArrowRight className="w-4 h-4 text-blue-500" />;
      case 'reconciled':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'exception':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const pendingPayments = payments.filter(p => p.status === 'awaiting' || p.status === 'overdue');
  const totalPendingAmount = pendingPayments.reduce((sum, p) => sum + p.expectedAmount, 0);

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-wpm-primary">Home</Link>
        <span>/</span>
        <span className="text-gray-900">Payment Reconciliation</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Payment Reconciliation</h1>
          <div className="flex items-center gap-2 mt-1">
            <svg className="w-4 h-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
            <span className="text-sm text-emerald-700">Powered by <strong>Interro</strong></span>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg text-sm text-white hover:from-emerald-700 hover:to-teal-700 transition-all">
          <RefreshCw className="w-4 h-4" />
          Sync Bank Data
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">
                {transactions.filter(t => t.status === 'pending').length}
              </p>
              <p className="text-sm text-gray-500">Pending Match</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <ArrowRight className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">
                {transactions.filter(t => t.status === 'matched').length}
              </p>
              <p className="text-sm text-gray-500">Awaiting Confirmation</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">
                {transactions.filter(t => t.status === 'reconciled').length}
              </p>
              <p className="text-sm text-gray-500">Reconciled Today</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">
                {transactions.filter(t => t.status === 'exception').length}
              </p>
              <p className="text-sm text-gray-500">Exceptions</p>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bank Transactions */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-emerald-200 overflow-hidden">
            {/* Interro Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
                <span className="text-white text-sm font-medium">Interro Bank Feed</span>
              </div>
              <span className="text-emerald-100 text-xs">Live Connection</span>
            </div>
            {/* Tabs */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex gap-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-wpm-primary text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {tab.label}
                    <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${
                      activeTab === tab.id
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent w-48"
                />
              </div>
            </div>

            {/* Transaction List */}
            <div className="divide-y divide-gray-100">
              {filteredTransactions.map((transaction) => {
                const matchedPayment = transaction.matchedPaymentId
                  ? payments.find(p => p.id === transaction.matchedPaymentId)
                  : null;

                return (
                  <div key={transaction.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-gray-600" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900">{transaction.senderName}</p>
                            {getStatusIcon(transaction.status)}
                            {transaction.isSubmittedPayment && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
                                <Send className="w-3 h-3" />
                                LP Initiated
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">
                            {transaction.bankName} · Ref: <span className="font-mono">{transaction.reference}</span>
                            {transaction.opportunityName && (
                              <span className="ml-2">· {transaction.opportunityName}</span>
                            )}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {transaction.isSubmittedPayment ? 'Submitted' : 'Received'}: {new Date(transaction.receivedAt).toLocaleString()}
                          </p>
                          {matchedPayment && (
                            <div className="mt-2 flex items-center gap-2 text-sm">
                              <ArrowRight className="w-3 h-3 text-blue-500" />
                              <span className="text-blue-600">
                                Matched to {matchedPayment.investorName} - {matchedPayment.opportunityName}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {formatCurrency(transaction.amount, transaction.currency)}
                        </p>
                        {transaction.status === 'pending' && (
                          <button
                            onClick={() => handleOpenMatch(transaction)}
                            className="mt-2 px-3 py-1.5 bg-wpm-primary text-white rounded-lg text-sm font-medium hover:bg-wpm-dark transition-colors"
                          >
                            Match Payment
                          </button>
                        )}
                        {transaction.status === 'matched' && (
                          <button
                            onClick={() => setShowConfirmReconcile(transaction.id)}
                            className="mt-2 text-sm text-green-600 hover:text-green-700 font-medium"
                          >
                            Confirm & Reconcile
                          </button>
                        )}
                        {transaction.status === 'exception' && (
                          <button className="mt-2 text-sm text-red-600 hover:text-red-700 font-medium">
                            Investigate
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Confirm Reconcile Inline */}
                    {showConfirmReconcile === transaction.id && (
                      <div className="mt-4 border border-emerald-200 rounded-lg overflow-hidden">
                        <div className="bg-emerald-50 px-4 py-3 border-b border-emerald-200 flex items-center gap-2">
                          <svg className="w-4 h-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                          </svg>
                          <span className="text-sm font-medium text-emerald-700">Interro Reconciliation</span>
                        </div>
                        <div className="p-4 bg-white">
                          <p className="text-sm text-gray-700 mb-3">
                            Confirm that {formatCurrency(transaction.amount, transaction.currency)} has been received and should be attributed to{' '}
                            <strong>{matchedPayment?.investorName}</strong> for <strong>{matchedPayment?.opportunityName}</strong>?
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleReconcile(transaction.id)}
                              className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg text-sm hover:from-emerald-700 hover:to-teal-700 flex items-center gap-1"
                            >
                              <Check className="w-4 h-4" />
                              Confirm Receipt
                            </button>
                            <button
                              onClick={() => setShowConfirmReconcile(null)}
                              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredTransactions.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No transactions found in this category.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Expected Payments Sidebar */}
        <div>
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Expected Payments</h3>
              <p className="text-sm text-gray-500 mt-1">
                {pendingPayments.length} pending · {formatCurrency(totalPendingAmount, 'GBP')} total
              </p>
            </div>
            <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
              {payments.map((payment) => (
                <div key={payment.id} className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">{payment.investorName}</p>
                        {payment.isNewInvestment && (
                          <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded">
                            New
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{payment.opportunityName}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      payment.status === 'awaiting' ? 'bg-amber-100 text-amber-700' :
                      payment.status === 'received' ? 'bg-green-100 text-green-700' :
                      payment.status === 'overdue' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {payment.status === 'awaiting' ? 'Awaiting' :
                       payment.status === 'received' ? 'Received' :
                       payment.status === 'overdue' ? 'Overdue' : 'Partial'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      Ref: <span className="font-mono">{payment.paymentReference}</span>
                    </span>
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(payment.expectedAmount, payment.currency)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400 mt-2">
                    <Calendar className="w-3 h-3" />
                    Due: {payment.dueDate}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Match Modal */}
      <MatchModal
        isOpen={showMatchModal}
        onClose={() => setShowMatchModal(false)}
        transaction={selectedTransaction}
        expectedPayments={payments}
        onMatch={handleMatch}
      />
    </div>
  );
}
