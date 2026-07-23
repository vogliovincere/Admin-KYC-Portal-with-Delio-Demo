import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Grid, List, Plus, X, CheckCircle } from 'lucide-react';
import { OpportunityCard } from '../../components/shared/OpportunityCard';
import { opportunities } from '../../data/mockData';
import { useWorkflows } from '../../context/WorkflowContext';
import type { Opportunity } from '../../types';

type StatusFilter = 'all' | 'published' | 'awaiting_approval' | 'draft' | 'closed';
type TabType = 'all' | 'indications' | 'external' | 'archived' | 'bookmarked';

export function ManageOpportunities() {
  const { workflows } = useWorkflows();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>('1');
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  const handleConfigureWorkflow = (opportunity: Opportunity) => {
    setSelectedOpportunity(opportunity);
    setShowWorkflowModal(true);
  };

  const handleSaveWorkflow = () => {
    // In a real app, this would save the workflow assignment to the backend
    setShowSaveSuccess(true);
    setTimeout(() => {
      setShowSaveSuccess(false);
      setShowWorkflowModal(false);
      setSelectedOpportunity(null);
    }, 1500);
  };

  const tabs: { id: TabType; label: string }[] = [
    { id: 'all', label: 'All Opportunities' },
    { id: 'indications', label: 'Indications of Interest' },
    { id: 'external', label: 'External Opportunities' },
    { id: 'archived', label: 'Archived' },
    { id: 'bookmarked', label: 'Bookmarked' },
  ];

  const statusFilters: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'published', label: 'Published' },
    { id: 'awaiting_approval', label: 'Awaiting Approval' },
    { id: 'draft', label: 'Draft' },
    { id: 'closed', label: 'Closed' },
  ];

  const filteredOpportunities = opportunities.filter((opp) => {
    const matchesStatus = statusFilter === 'all' || opp.status === statusFilter;
    const matchesSearch = opp.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-wpm-primary">Home</Link>
        <span>/</span>
        <span className="text-gray-900">Manage Opportunities</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Manage Opportunities</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <Link
            to="/add-opportunity"
            className="flex items-center gap-2 px-4 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Opportunity
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <div className="flex gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'text-wpm-primary border-wpm-primary'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Status Filters & View Toggle */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          {statusFilters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setStatusFilter(filter.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                statusFilter === filter.id
                  ? 'bg-wpm-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded ${viewMode === 'grid' ? 'bg-white shadow-sm' : ''}`}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow-sm' : ''}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Opportunities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOpportunities.map((opportunity) => (
          <OpportunityCard
            key={opportunity.id}
            opportunity={opportunity}
            linkTo={`/opportunity/${opportunity.id}`}
            onConfigureWorkflow={handleConfigureWorkflow}
          />
        ))}
      </div>

      {filteredOpportunities.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No opportunities found matching your criteria.</p>
        </div>
      )}

      {/* Configure Workflow Modal */}
      {showWorkflowModal && selectedOpportunity && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Configure Transaction Workflow</h2>
                <p className="text-sm text-gray-500 mt-1">{selectedOpportunity.name}</p>
              </div>
              <button
                onClick={() => setShowWorkflowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              {showSaveSuccess ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Workflow Assigned!</h3>
                  <p className="text-gray-500">
                    The transaction workflow has been assigned to {selectedOpportunity.name}.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-gray-600 mb-6">
                    Select a transaction workflow template to use for investor onboarding on this opportunity.
                    Workflows with payment steps are powered by Interro.
                  </p>

                  <div className="space-y-3">
                    {workflows.map((workflow) => {
                      const hasPaymentStep = workflow.steps.some(s => s.type === 'payment');
                      return (
                        <label
                          key={workflow.id}
                          className={`block p-4 border rounded-xl cursor-pointer transition-all ${
                            selectedWorkflowId === workflow.id
                              ? 'border-wpm-primary bg-wpm-light ring-2 ring-wpm-primary/20'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="workflow"
                              checked={selectedWorkflowId === workflow.id}
                              onChange={() => setSelectedWorkflowId(workflow.id)}
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium text-gray-900">{workflow.name}</h4>
                                {workflow.status === 'default' && (
                                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                                    Default
                                  </span>
                                )}
                                {hasPaymentStep && (
                                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs rounded-full flex items-center gap-1">
                                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                                    </svg>
                                    Interro Payments
                                  </span>
                                )}
                              </div>
                              {workflow.description && (
                                <p className="text-sm text-gray-500 mt-1">{workflow.description}</p>
                              )}
                              <div className="flex flex-wrap gap-2 mt-3">
                                {workflow.steps.map((step) => (
                                  <span
                                    key={step.id}
                                    className={`px-2 py-1 text-xs rounded-full ${
                                      step.type === 'kyc_aml'
                                        ? 'bg-purple-100 text-purple-700'
                                        : step.type === 'payment'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-gray-100 text-gray-600'
                                    }`}
                                  >
                                    {step.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  {/* Interro integration note */}
                  <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3">
                    <svg className="w-5 h-5 text-emerald-600 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-emerald-800">Interro Payment Integration</p>
                      <p className="text-sm text-emerald-700 mt-1">
                        Workflows with payment steps use Interro's secure payment rails. Configure payment methods
                        and bank connections in <Link to="/settings" className="underline hover:no-underline">Settings → Transaction Workflows</Link>.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            {!showSaveSuccess && (
              <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
                <button
                  onClick={() => setShowWorkflowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveWorkflow}
                  className="px-4 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors"
                >
                  Save Workflow Assignment
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
