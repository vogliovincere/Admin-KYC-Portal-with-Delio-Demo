import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, ChevronDown } from 'lucide-react';
import { transactions } from '../../data/mockData';
import { useApp } from '../../context/AppContext';

type TabType = 'all' | 'in_progress' | 'completed';

export function Transactions() {
  const { lpInvestments } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Combine mock transactions with LP investments from shared state
  const allTransactions = [
    // LP investments from shared state (new transactions)
    ...lpInvestments.map(inv => ({
      id: inv.id,
      investorId: inv.investorId,
      investorName: inv.investorName,
      opportunityId: inv.opportunityId,
      opportunityName: inv.opportunityName,
      investment: inv.commitment || 0,
      currency: inv.currency,
      currentStep: inv.currentStep,
      stepNumber: inv.stepNumber,
      totalSteps: inv.totalSteps,
      status: inv.status,
      paymentReference: inv.id.replace('inv-', '').toUpperCase().slice(-6),
      isNewInvestment: true,
    })),
    // Mock transactions
    ...transactions.map(t => ({ ...t, isNewInvestment: false })),
  ];

  const tabs: { id: TabType; label: string }[] = [
    { id: 'all', label: 'All Transactions' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'completed', label: 'Completed' },
  ];

  const filteredTransactions = allTransactions.filter((txn) => {
    const matchesTab = activeTab === 'all' || txn.status === activeTab;
    const matchesSearch =
      txn.opportunityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      txn.investorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount) + ' ' + currency;
  };

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-wpm-primary">Home</Link>
        <span>/</span>
        <span className="text-gray-900">Transaction Management</span>
      </div>

      {/* Header */}
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">All Transactions</h1>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-wpm-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
        <div className="flex-1" />
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search deals, investo..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent w-64"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  <div className="flex items-center gap-1">
                    Opportunity
                    <ChevronDown className="w-4 h-4" />
                    <Filter className="w-4 h-4 ml-1" />
                  </div>
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  <div className="flex items-center gap-1">
                    Investor
                    <Filter className="w-4 h-4" />
                  </div>
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  <div className="flex items-center gap-1">
                    Payment Reference
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Current Step</th>
                <th className="text-right px-6 py-4 text-sm font-medium text-gray-500">
                  <div className="flex items-center gap-1 justify-end">
                    Investment
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTransactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/opportunity/${txn.opportunityId}`}
                        className="text-sm text-wpm-primary hover:text-wpm-dark font-medium"
                      >
                        {txn.opportunityName}
                      </Link>
                      {txn.isNewInvestment && (
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                          New
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Link
                      to={`/investor/${txn.investorId}`}
                      className="text-sm text-wpm-primary hover:text-wpm-dark"
                    >
                      {txn.investorName}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 font-mono">
                    {txn.paymentReference}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 bg-wpm-primary text-white rounded-full flex items-center justify-center text-xs">
                        {txn.stepNumber}
                      </span>
                      <span className="text-sm text-gray-700">
                        {txn.currentStep} ({txn.stepNumber} / {txn.totalSteps})
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-medium text-gray-900">
                    {formatCurrency(txn.investment, txn.currency)}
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
    </div>
  );
}
