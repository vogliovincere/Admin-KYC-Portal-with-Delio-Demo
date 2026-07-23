import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Eye,
  FileText,
  Settings2,
  MessageSquare,
  Users,
  BarChart3,
  ChevronRight,
  CheckCircle,
  Circle,
} from 'lucide-react';
import { opportunities } from '../../data/mockData';
import { useWorkflows } from '../../context/WorkflowContext';

type TabType = 'overview' | 'visibility' | 'documents' | 'transaction' | 'communications' | 'communities' | 'bookbuilding';

export function ManageOpportunity() {
  const { id } = useParams<{ id: string }>();
  const { workflows } = useWorkflows();
  const [activeTab, setActiveTab] = useState<TabType>('transaction');
  const [selectedWorkflowId, setSelectedWorkflowId] = useState('1');

  const opportunity = opportunities.find(o => o.id === id);
  const selectedWorkflow = workflows.find(w => w.id === selectedWorkflowId);

  if (!opportunity) {
    return (
      <div className="p-6">
        <p className="text-gray-500">Opportunity not found.</p>
      </div>
    );
  }

  const tabs: { id: TabType; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <Eye className="w-4 h-4" /> },
    { id: 'visibility', label: 'Visibility', icon: <Eye className="w-4 h-4" /> },
    { id: 'documents', label: 'Documents', icon: <FileText className="w-4 h-4" />, badge: 3 },
    { id: 'transaction', label: 'Transaction Management', icon: <Settings2 className="w-4 h-4" /> },
    { id: 'communications', label: 'Inbound Communications', icon: <MessageSquare className="w-4 h-4" />, badge: 1 },
    { id: 'communities', label: 'Communities', icon: <Users className="w-4 h-4" /> },
    { id: 'bookbuilding', label: 'Bookbuilding', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  // Mock funding data
  const fundingData = {
    targetSize: 5000000,
    completed: 1300000,
    committed: 4300000,
    completedPercent: 26,
    committedPercent: 86,
    overfunded: 12,
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-wpm-primary">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link to="/manage-opportunities" className="hover:text-wpm-primary">Manage Opportunities</Link>
        <ChevronRight className="w-4 h-4" />
        <Link to={`/opportunity/${id}`} className="hover:text-wpm-primary">{opportunity.name}</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-gray-900">Manage Opportunity</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{opportunity.name}</h1>
          <span className="inline-flex items-center gap-1.5 mt-1 text-sm text-gray-500">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            {opportunity.structure || 'Evergreen'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
            Preview
          </button>
          <button className="px-4 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors">
            Promote
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <div className="flex gap-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'text-wpm-primary border-wpm-primary'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
              }`}
            >
              {tab.label}
              {tab.badge && (
                <span className="px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'transaction' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transaction Process - Left Column */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-gray-900">Transaction Process</h3>
              </div>

              {/* Workflow Selector */}
              <div className="mb-6">
                <label className="block text-sm text-gray-600 mb-2">Workflow Template</label>
                <select
                  value={selectedWorkflowId}
                  onChange={(e) => setSelectedWorkflowId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent"
                >
                  {workflows.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Steps */}
              <div className="space-y-4">
                {selectedWorkflow?.steps.map((step, index) => (
                  <div key={step.id} className="flex items-start gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-medium ${
                      step.type === 'kyc_aml'
                        ? 'bg-purple-600 text-white'
                        : step.type === 'payment'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-wpm-primary text-white'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{step.name}</p>
                      {step.type === 'kyc_aml' && (
                        <span className="text-xs text-purple-600">KYC/AML Check</span>
                      )}
                      {step.type === 'payment' && (
                        <div className="flex items-center gap-1 text-xs text-emerald-600">
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                          </svg>
                          Powered by Interro
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Interro Badge */}
              {selectedWorkflow?.steps.some(s => s.type === 'payment') && (
                <div className="mt-6 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                    </svg>
                    <span className="text-sm font-medium text-emerald-700">Interro Payments Enabled</span>
                  </div>
                  <p className="text-xs text-emerald-600 mt-1">
                    Payment steps use secure Interro payment rails
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Status & Funding */}
          <div className="lg:col-span-2 space-y-6">
            {/* Activation Status */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-sm text-gray-600">
                    The Transaction Management process is currently <strong>Activated</strong>
                  </span>
                </div>
                <button className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors">
                  Deactivate
                </button>
              </div>

              {/* Opportunity Funding */}
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-700 mb-4">Opportunity Funding</h4>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Target Fund Size: {formatCurrency(fundingData.targetSize)}</span>
                  <span className="text-sm text-emerald-600">{fundingData.overfunded}% Overfunded</span>
                </div>

                {/* Progress Bar */}
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-4">
                  <div className="h-full flex">
                    <div
                      className="bg-wpm-primary"
                      style={{ width: `${fundingData.completedPercent}%` }}
                    ></div>
                    <div
                      className="bg-gray-300"
                      style={{ width: `${fundingData.committedPercent - fundingData.completedPercent}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-wpm-primary rounded-full"></span>
                    <span className="text-gray-600">{fundingData.completedPercent}% Completed</span>
                    <span className="font-medium text-gray-900">{formatCurrency(fundingData.completed)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-gray-300 rounded-full"></span>
                    <span className="text-gray-600">{fundingData.committedPercent}% Committed</span>
                    <span className="font-medium text-gray-900">{formatCurrency(fundingData.committed)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-right">
                <button className="text-sm text-wpm-primary hover:text-wpm-dark">
                  View Audit Log
                </button>
              </div>
            </div>

            {/* Portfolio Reporting */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-gray-900">Portfolio Reporting</h4>
                <button className="px-4 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors">
                  Link to Portfolio Reporting
                </button>
              </div>
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">
                  This Opportunity is not linked to a portfolio reporting asset
                </p>
              </div>
            </div>

            {/* Analytics Preview */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-gray-900">Analytics</h4>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                    Filters
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-gray-600">
                    <Circle className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center py-4">
                <div>
                  <p className="text-2xl font-semibold text-gray-900">1,247</p>
                  <p className="text-sm text-gray-500">Views</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold text-gray-900">89</p>
                  <p className="text-sm text-gray-500">Engagements</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Placeholder for other tabs */}
      {activeTab !== 'transaction' && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-500">
            {tabs.find(t => t.id === activeTab)?.label} content coming soon.
          </p>
        </div>
      )}
    </div>
  );
}
