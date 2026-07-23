import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, MoreHorizontal, Search, ChevronRight, X, CreditCard, Shield, GitBranch, FileText, Building2, Banknote } from 'lucide-react';
import { useWorkflows } from '../../context/WorkflowContext';
import type { WorkflowStep } from '../../types';

type SettingsView = 'dashboard_builder' | 'workflows' | 'workflow_detail';
type SubNavType = 'all' | 'opportunity' | 'homepage' | 'organisation' | 'platform' | 'portfolio' | 'workflows';
type StepType = 'custom' | 'kyc_aml' | 'branch' | 'payment';
type OfferingType = 'drawdown' | 'spv_evergreen';
type PaymentRail = 'wire' | 'ach' | 'sepa' | 'swift';

interface AddStepModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStep: (step: Partial<WorkflowStep> & { paymentConfig?: PaymentStepConfig }) => void;
  onUpdateStep?: (stepId: string, updates: Partial<WorkflowStep>) => void;
  insertAfterIndex: number | null;
  editingStep?: WorkflowStep | null;
}

interface PaymentStepConfig {
  offeringType: OfferingType;
  paymentRails: PaymentRail[];
  capitalCallEnabled: boolean;
  distributionEnabled: boolean;
}

function AddStepModal({ isOpen, onClose, onAddStep, onUpdateStep, insertAfterIndex, editingStep }: AddStepModalProps) {
  const [selectedType, setSelectedType] = useState<StepType | null>(null);
  const [stepName, setStepName] = useState('');
  const [offeringType, setOfferingType] = useState<OfferingType>('drawdown');
  const [selectedRails, setSelectedRails] = useState<PaymentRail[]>(['wire']);
  const [capitalCallEnabled, setCapitalCallEnabled] = useState(true);
  const [distributionEnabled, setDistributionEnabled] = useState(false);

  // Initialize form when editing
  const initializeForEdit = () => {
    if (editingStep) {
      setSelectedType(editingStep.type as StepType);
      setStepName(editingStep.name);
      if (editingStep.paymentConfig) {
        setOfferingType(editingStep.paymentConfig.offeringType);
        setSelectedRails(editingStep.paymentConfig.paymentRails);
        setCapitalCallEnabled(editingStep.paymentConfig.capitalCallEnabled ?? true);
        setDistributionEnabled(editingStep.paymentConfig.distributionEnabled ?? false);
      }
    }
  };

  // Reset or initialize when modal opens
  if (isOpen && editingStep && selectedType === null) {
    initializeForEdit();
  }

  const stepTypes: { id: StepType; label: string; description: string; icon: React.ReactNode }[] = [
    {
      id: 'custom',
      label: 'Custom Step',
      description: 'Add a custom workflow step with your own name and configuration',
      icon: <FileText className="w-5 h-5" />
    },
    {
      id: 'kyc_aml',
      label: 'KYC/AML Checks',
      description: 'Identity verification, watchlist screening, and compliance checks',
      icon: <Shield className="w-5 h-5" />
    },
    {
      id: 'payment',
      label: 'Payment Step',
      description: 'Capital calls, distributions & payment verification — Powered by Interro',
      icon: <CreditCard className="w-5 h-5" />
    },
    {
      id: 'branch',
      label: 'Branch Step',
      description: 'Create conditional paths based on investor type or other criteria',
      icon: <GitBranch className="w-5 h-5" />
    },
  ];

  const paymentRails: { id: PaymentRail; label: string; description: string }[] = [
    { id: 'wire', label: 'Wire Transfer', description: 'Domestic and international wire' },
    { id: 'ach', label: 'ACH', description: 'US bank transfers (lower cost)' },
    { id: 'sepa', label: 'SEPA', description: 'European bank transfers' },
    { id: 'swift', label: 'SWIFT', description: 'International transfers' },
  ];

  const handleRailToggle = (rail: PaymentRail) => {
    setSelectedRails(prev =>
      prev.includes(rail)
        ? prev.filter(r => r !== rail)
        : [...prev, rail]
    );
  };

  const handleSubmit = () => {
    if (!selectedType) return;

    // If editing, update the existing step
    if (editingStep && onUpdateStep) {
      const updates: Partial<WorkflowStep> = {
        type: selectedType,
      };

      switch (selectedType) {
        case 'custom':
          updates.name = stepName || 'Custom Step';
          break;
        case 'kyc_aml':
          updates.name = 'KYC/AML Verification';
          break;
        case 'branch':
          updates.name = 'Conditional Branch';
          break;
        case 'payment':
          updates.name = offeringType === 'drawdown' ? 'Capital Call / Payment' : 'Funding';
          updates.paymentConfig = {
            offeringType,
            paymentRails: selectedRails,
            capitalCallEnabled,
            distributionEnabled,
          };
          break;
      }

      onUpdateStep(editingStep.id, updates);
      resetAndClose();
      return;
    }

    // Adding new step
    let newStep: Partial<WorkflowStep> & { paymentConfig?: PaymentStepConfig } = {
      id: `new-${Date.now()}`,
      type: selectedType,
      order: (insertAfterIndex ?? 0) + 1,
    };

    switch (selectedType) {
      case 'custom':
        newStep.name = stepName || 'Custom Step';
        break;
      case 'kyc_aml':
        newStep.name = 'KYC/AML Verification';
        break;
      case 'branch':
        newStep.name = 'Conditional Branch';
        break;
      case 'payment':
        newStep.name = offeringType === 'drawdown' ? 'Capital Call / Payment' : 'Funding';
        newStep.paymentConfig = {
          offeringType,
          paymentRails: selectedRails,
          capitalCallEnabled,
          distributionEnabled,
        };
        break;
    }

    onAddStep(newStep);
    resetAndClose();
  };

  const resetAndClose = () => {
    setSelectedType(null);
    setStepName('');
    setOfferingType('drawdown');
    setSelectedRails(['wire']);
    setCapitalCallEnabled(true);
    setDistributionEnabled(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {editingStep
              ? `Edit ${stepTypes.find(s => s.id === selectedType)?.label || 'Step'}`
              : selectedType
                ? `Configure ${stepTypes.find(s => s.id === selectedType)?.label}`
                : 'Add Workflow Step'}
          </h2>
          <button onClick={resetAndClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {!selectedType ? (
            /* Step Type Selection */
            <div className="space-y-3">
              <p className="text-sm text-gray-600 mb-4">Select the type of step to add to your workflow:</p>
              {stepTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className="w-full flex items-start gap-4 p-4 border border-gray-200 rounded-xl hover:border-wpm-primary hover:bg-wpm-light/50 transition-colors text-left"
                >
                  <div className="w-10 h-10 bg-wpm-light rounded-lg flex items-center justify-center text-wpm-primary flex-shrink-0">
                    {type.icon}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{type.label}</p>
                    <p className="text-sm text-gray-500">{type.description}</p>
                  </div>
                </button>
              ))}
            </div>
          ) : selectedType === 'custom' ? (
            /* Custom Step Configuration */
            <div className="space-y-4">
              <button
                onClick={() => setSelectedType(null)}
                className="text-sm text-wpm-primary hover:text-wpm-dark flex items-center gap-1"
              >
                ← Back to step types
              </button>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Step Name
                </label>
                <input
                  type="text"
                  value={stepName}
                  onChange={(e) => setStepName(e.target.value)}
                  placeholder="e.g., Document Review, Approval, etc."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent"
                />
              </div>
            </div>
          ) : selectedType === 'kyc_aml' ? (
            /* KYC/AML Configuration */
            <div className="space-y-4">
              <button
                onClick={() => setSelectedType(null)}
                className="text-sm text-wpm-primary hover:text-wpm-dark flex items-center gap-1"
              >
                ← Back to step types
              </button>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-900">KYC/AML Verification</p>
                    <p className="text-sm text-blue-700 mt-1">
                      This step will trigger identity verification, watchlist/sanctions screening (OFAC, etc.),
                      and risk assessment checks before the investor can proceed.
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-3">
                  <input type="checkbox" defaultChecked className="rounded border-gray-300 text-wpm-primary" />
                  <span className="text-sm text-gray-700">Individual investor verification</span>
                </label>
                <label className="flex items-center gap-3">
                  <input type="checkbox" defaultChecked className="rounded border-gray-300 text-wpm-primary" />
                  <span className="text-sm text-gray-700">Corporate/entity verification</span>
                </label>
                <label className="flex items-center gap-3">
                  <input type="checkbox" defaultChecked className="rounded border-gray-300 text-wpm-primary" />
                  <span className="text-sm text-gray-700">Sanctions & watchlist screening</span>
                </label>
              </div>
            </div>
          ) : selectedType === 'payment' ? (
            /* Payment Step Configuration */
            <div className="space-y-6">
              <button
                onClick={() => setSelectedType(null)}
                className="text-sm text-wpm-primary hover:text-wpm-dark flex items-center gap-1"
              >
                ← Back to step types
              </button>

              {/* Interro Integration Banner */}
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-emerald-900">Powered by Interro</p>
                    <p className="text-sm text-emerald-700">
                      Payment orchestration, bank integrations & reconciliation
                    </p>
                  </div>
                </div>
              </div>

              {/* Offering Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Offering Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setOfferingType('drawdown')}
                    className={`p-4 border rounded-xl text-left transition-colors ${
                      offeringType === 'drawdown'
                        ? 'border-wpm-primary bg-wpm-light'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Banknote className="w-4 h-4 text-wpm-primary" />
                      <span className="font-medium text-gray-900">Drawdown Fund</span>
                    </div>
                    <p className="text-xs text-gray-500">Multiple capital calls over time</p>
                  </button>
                  <button
                    onClick={() => setOfferingType('spv_evergreen')}
                    className={`p-4 border rounded-xl text-left transition-colors ${
                      offeringType === 'spv_evergreen'
                        ? 'border-wpm-primary bg-wpm-light'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Building2 className="w-4 h-4 text-wpm-primary" />
                      <span className="font-medium text-gray-900">SPV / Evergreen</span>
                    </div>
                    <p className="text-xs text-gray-500">Single funding event</p>
                  </button>
                </div>
              </div>

              {/* Payment Actions */}
              {offeringType === 'drawdown' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Payment Actions
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={capitalCallEnabled}
                        onChange={(e) => setCapitalCallEnabled(e.target.checked)}
                        className="rounded border-gray-300 text-wpm-primary"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-900">Capital Calls</span>
                        <p className="text-xs text-gray-500">Request committed capital from investors</p>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={distributionEnabled}
                        onChange={(e) => setDistributionEnabled(e.target.checked)}
                        className="rounded border-gray-300 text-wpm-primary"
                      />
                      <div>
                        <span className="text-sm font-medium text-gray-900">Distributions</span>
                        <p className="text-xs text-gray-500">Return capital or dividends to investors</p>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* Payment Rails */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Available Payment Rails
                </label>
                <div className="space-y-2">
                  {paymentRails.map((rail) => (
                    <label
                      key={rail.id}
                      className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedRails.includes(rail.id)}
                        onChange={() => handleRailToggle(rail.id)}
                        className="rounded border-gray-300 text-wpm-primary"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900">{rail.label}</span>
                        <p className="text-xs text-gray-500">{rail.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Payment routing will be optimized based on cost and availability via the orchestration engine.
                </p>
              </div>
            </div>
          ) : selectedType === 'branch' ? (
            /* Branch Step Configuration */
            <div className="space-y-4">
              <button
                onClick={() => setSelectedType(null)}
                className="text-sm text-wpm-primary hover:text-wpm-dark flex items-center gap-1"
              >
                ← Back to step types
              </button>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <GitBranch className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-900">Conditional Branch</p>
                    <p className="text-sm text-amber-700 mt-1">
                      Create different paths based on investor classification, investment amount,
                      or other criteria. Each branch can have its own sequence of steps.
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Branch Condition
                </label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent bg-white">
                  <option>Investor Type (Individual vs Corporate)</option>
                  <option>Investment Amount Threshold</option>
                  <option>Accreditation Status</option>
                  <option>Geographic Region</option>
                </select>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        {selectedType && (
          <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
            <button
              onClick={resetAndClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors"
            >
              {editingStep ? 'Save Changes' : 'Add Step'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Settings() {
  const { workflows, addStepToWorkflow, removeStepFromWorkflow, updateStepInWorkflow } = useWorkflows();
  const [activeView, setActiveView] = useState<SettingsView>('dashboard_builder');
  const [activeSubNav, setActiveSubNav] = useState<SubNavType>('all');
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddStepModal, setShowAddStepModal] = useState(false);
  const [insertAfterIndex, setInsertAfterIndex] = useState<number | null>(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [openStepMenu, setOpenStepMenu] = useState<string | null>(null);
  const [openWorkflowMenu, setOpenWorkflowMenu] = useState<string | null>(null);
  const [editingStep, setEditingStep] = useState<WorkflowStep | null>(null);

  const subNavItems: { id: SubNavType; label: string }[] = [
    { id: 'all', label: 'All Settings' },
    { id: 'opportunity', label: 'Opportunity Settings' },
    { id: 'homepage', label: 'Homepage Settings' },
    { id: 'organisation', label: 'Organisation Settings' },
    { id: 'platform', label: 'Platform Customisation' },
    { id: 'portfolio', label: 'Portfolio Settings' },
    { id: 'workflows', label: 'Transaction Workflows' },
  ];

  const handleWorkflowClick = (workflowId: string) => {
    setSelectedWorkflow(workflowId);
    setActiveView('workflow_detail');
  };

  const handleAddStepClick = (index: number) => {
    setInsertAfterIndex(index);
    setShowAddStepModal(true);
  };

  const handleAddStep = (newStep: Partial<WorkflowStep>) => {
    if (!selectedWorkflow) return;

    const workflow = workflows.find(w => w.id === selectedWorkflow);
    if (!workflow) return;

    // Find the step ID to insert after
    const afterStepId = insertAfterIndex !== null && insertAfterIndex >= 0
      ? workflow.steps[insertAfterIndex]?.id
      : undefined;

    addStepToWorkflow(selectedWorkflow, newStep as WorkflowStep, afterStepId);

    // Show success feedback
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 2000);
  };

  const handleDeleteStep = (stepId: string) => {
    if (!selectedWorkflow) return;
    removeStepFromWorkflow(selectedWorkflow, stepId);
  };

  const handleEditStep = (step: WorkflowStep) => {
    setEditingStep(step);
    setShowAddStepModal(true);
  };

  const handleUpdateStep = (stepId: string, updates: Partial<WorkflowStep>) => {
    if (!selectedWorkflow) return;
    updateStepInWorkflow(selectedWorkflow, stepId, updates);
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 2000);
  };

  const selectedWorkflowData = workflows.find(w => w.id === selectedWorkflow);
  const workflowSteps = selectedWorkflowData?.steps || [];

  if (activeView === 'workflow_detail' && selectedWorkflowData) {
    return (
      <div className="p-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link to="/" className="hover:text-wpm-primary">Home</Link>
          <span>/</span>
          <button
            onClick={() => setActiveView('workflows')}
            className="hover:text-wpm-primary"
          >
            Settings
          </button>
          <span>/</span>
          <button
            onClick={() => setActiveView('workflows')}
            className="hover:text-wpm-primary"
          >
            Transaction Workflows
          </button>
          <span>/</span>
          <span className="text-gray-900">{selectedWorkflowData.name}</span>
        </div>

        {/* Success Toast */}
        {showSaveSuccess && (
          <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 z-50 animate-in slide-in-from-top">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Changes saved successfully!
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Manage Transaction Workflows</h1>
          <div className="flex gap-3">
            <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
              Make Draft
            </button>
            <button
              onClick={() => setActiveView('workflows')}
              className="px-4 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors"
            >
              Done Editing
            </button>
          </div>
        </div>

        {/* Workflow Builder */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <div className="max-w-lg mx-auto">
            {/* Start */}
            <div className="flex flex-col items-center">
              <div className="w-full bg-wpm-secondary text-white py-3 px-6 rounded-lg text-center font-medium">
                Start
              </div>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="relative">
                <button
                  onClick={() => handleAddStepClick(-1)}
                  className="w-8 h-8 rounded border border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-wpm-primary hover:text-wpm-primary hover:bg-wpm-light/50 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="w-px h-6 bg-gray-300"></div>
            </div>

            {/* Steps */}
            {workflowSteps.map((step, index) => (
              <div key={step.id} className="flex flex-col items-center group">
                <div className={`w-full border rounded-lg shadow-sm ${
                  step.type === 'kyc_aml' ? 'bg-blue-50 border-blue-200' :
                  step.type === 'payment' ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300' :
                  step.type === 'branch' ? 'bg-amber-50 border-amber-200' :
                  'bg-white border-gray-200'
                }`}>
                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {step.type === 'kyc_aml' && <Shield className="w-4 h-4 text-blue-600" />}
                      {step.type === 'payment' && <CreditCard className="w-4 h-4 text-emerald-600" />}
                      {step.type === 'branch' && <GitBranch className="w-4 h-4 text-amber-600" />}
                      {(step.type === 'standard' || step.type === 'custom') && <FileText className="w-4 h-4 text-gray-400" />}
                      <span className="text-gray-900">{step.name}</span>
                      {step.type === 'payment' && step.paymentConfig && (
                        <span className="text-xs text-gray-500 bg-white/50 px-2 py-0.5 rounded">
                          {step.paymentConfig.paymentRails.join(', ').toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 relative">
                      <button
                        onClick={() => handleDeleteStep(step.id)}
                        className="p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete step"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenStepMenu(openStepMenu === step.id ? null : step.id);
                        }}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                      {openStepMenu === step.id && (
                        <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenStepMenu(null);
                              handleEditStep(step);
                            }}
                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 first:rounded-t-lg"
                          >
                            Edit Step
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenStepMenu(null);
                              // Duplicate action
                              const newStep = { ...step, id: `${step.id}-copy-${Date.now()}`, name: `${step.name} (Copy)` };
                              addStepToWorkflow(selectedWorkflow!, newStep, step.id);
                            }}
                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                          >
                            Duplicate
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenStepMenu(null);
                              handleDeleteStep(step.id);
                            }}
                            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 last:rounded-b-lg"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  {step.type === 'payment' && (
                    <div className="px-4 pb-3 flex items-center gap-2 text-xs text-emerald-700">
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" fill="none"/>
                      </svg>
                      <span>Powered by <strong>Interro</strong></span>
                    </div>
                  )}
                </div>

                <div className="w-px h-6 bg-gray-300"></div>
                <div className="relative">
                  <button
                    onClick={() => handleAddStepClick(index)}
                    className="w-8 h-8 rounded border border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-wpm-primary hover:text-wpm-primary hover:bg-wpm-light/50 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="w-px h-6 bg-gray-300"></div>
              </div>
            ))}

            {/* End */}
            <div className="flex flex-col items-center">
              <div className="w-full bg-gray-200 text-gray-700 py-3 px-6 rounded-lg text-center font-medium">
                End
              </div>
            </div>
          </div>
        </div>

        {/* Add Step Modal */}
        <AddStepModal
          isOpen={showAddStepModal}
          onClose={() => {
            setShowAddStepModal(false);
            setEditingStep(null);
          }}
          onAddStep={handleAddStep}
          onUpdateStep={handleUpdateStep}
          insertAfterIndex={insertAfterIndex}
          editingStep={editingStep}
        />
      </div>
    );
  }

  if (activeView === 'workflows' || activeSubNav === 'workflows') {
    return (
      <div className="p-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link to="/" className="hover:text-wpm-primary">Home</Link>
          <span>/</span>
          <span>Settings</span>
          <span>/</span>
          <span className="text-gray-900">Transaction Workflows /</span>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Manage Transaction Workflows</h1>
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
            <button className="flex items-center gap-2 px-4 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors">
              <Plus className="w-4 h-4" />
              Create Workflow
            </button>
          </div>
        </div>

        {/* Workflows List */}
        <div className="space-y-4">
          {workflows.map((workflow) => (
            <div
              key={workflow.id}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleWorkflowClick(workflow.id)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-gray-900">{workflow.name}</h3>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                    <span>{workflow.steps.length} Steps</span>
                    <span>Created: {workflow.createdAt}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      workflow.status === 'default'
                        ? 'bg-gray-100 text-gray-600'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {workflow.status === 'default' ? 'Default Workflow' : 'Published'}
                    </span>
                  </div>
                  {workflow.description && (
                    <p className="text-sm text-gray-600">{workflow.description}</p>
                  )}
                </div>
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenWorkflowMenu(openWorkflowMenu === workflow.id ? null : workflow.id);
                    }}
                    className="p-2 text-gray-400 hover:text-gray-600"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                  {openWorkflowMenu === workflow.id && (
                    <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenWorkflowMenu(null);
                          handleWorkflowClick(workflow.id);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 first:rounded-t-lg"
                      >
                        Edit Workflow
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenWorkflowMenu(null);
                          alert(`Duplicate workflow: ${workflow.name}`);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                      >
                        Duplicate
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenWorkflowMenu(null);
                          alert(`Set as default: ${workflow.name}`);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                      >
                        Set as Default
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenWorkflowMenu(null);
                          alert(`Delete workflow: ${workflow.name}`);
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 last:rounded-b-lg"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Dashboard Builder View
  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-wpm-primary">Home</Link>
        <span>/</span>
        <span>Settings</span>
        <span>/</span>
        <span className="text-gray-900">Dashboard Builder</span>
      </div>

      {/* Header */}
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard Builder</h1>

      <div className="flex gap-6">
        {/* Sub Navigation */}
        <div className="w-56 flex-shrink-0">
          <nav className="space-y-1">
            {subNavItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSubNav(item.id);
                  if (item.id === 'workflows') {
                    setActiveView('workflows');
                  }
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                  activeSubNav === item.id
                    ? 'bg-wpm-light text-wpm-primary font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {item.label}
                <ChevronRight className="w-4 h-4 opacity-50" />
              </button>
            ))}
          </nav>
        </div>

        {/* Dashboard Cards */}
        <div className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-2">Manage Client Overview</h3>
              <p className="text-sm text-gray-600 mb-4">
                Build the dashboard that is displayed on the Manage Client Overview tab.
              </p>
              <button className="text-sm text-wpm-primary hover:text-wpm-dark font-medium">
                Build Dashboard
              </button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-2">Homepage Client Dashboard</h3>
              <p className="text-sm text-gray-600 mb-4">
                Build the Client dashboard that is displayed on the homepage.
              </p>
              <button className="text-sm text-wpm-primary hover:text-wpm-dark font-medium">
                Build Dashboard
              </button>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-2">Homepage Internal User Dashboard</h3>
              <p className="text-sm text-gray-600 mb-4">
                Build the Internal User dashboard that is displayed on the homepage.
              </p>
              <button className="text-sm text-wpm-primary hover:text-wpm-dark font-medium">
                Build Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
