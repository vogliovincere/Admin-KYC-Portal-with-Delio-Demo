import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { workflows } from '../../data/mockData';

export function AddOpportunity() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    structure: '',
    requiredField: '',
    currency: '',
    clientType: '',
    opportunityId: '',
    workflow: '',
  });

  const structures = [
    'Opportunity Structure Fund',
    'Direct Investment',
    'Co-Investment',
    'Secondary',
  ];

  const currencies = ['USD', 'GBP', 'EUR', 'CHF'];

  const clientTypes = ['Institutional', 'High Net Worth', 'Retail', 'Family Office'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would save the opportunity
    console.log('Creating opportunity:', formData);
    navigate('/manage-opportunities');
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-wpm-primary">Home</Link>
        <span>/</span>
        <span className="text-gray-900">Add an Opportunity</span>
      </div>

      {/* Header */}
      <h1 className="text-2xl font-semibold text-gray-900 mb-8">Add an Opportunity</h1>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="space-y-6">
          {/* Opportunity Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Opportunity Name
            </label>
            <input
              type="text"
              placeholder="Enter Opportunity name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent"
            />
          </div>

          {/* Opportunity Structure */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Opportunity Structure
            </label>
            <select
              value={formData.structure}
              onChange={(e) => setFormData({ ...formData, structure: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent bg-white"
            >
              <option value="">Select Opportunity structure</option>
              {structures.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Required Field (conditional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Please select a Opportunity Structure
            </label>
            <select
              value={formData.requiredField}
              onChange={(e) => setFormData({ ...formData, requiredField: e.target.value })}
              disabled={!formData.structure}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent bg-gray-50 disabled:opacity-50"
            >
              <option value="">Insert required field</option>
              <option value="field1">Required Field 1</option>
              <option value="field2">Required Field 2</option>
            </select>
          </div>

          {/* Currency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent bg-white"
            >
              <option value="">Enter currency</option>
              {currencies.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Client Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Client Type <span className="text-gray-400">(Optional)</span>
            </label>
            <select
              value={formData.clientType}
              onChange={(e) => setFormData({ ...formData, clientType: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent bg-white"
            >
              <option value="">Select client type</option>
              {clientTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Opportunity ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Opportunity ID <span className="text-gray-400">(Optional)</span>
            </label>
            <input
              type="text"
              placeholder="Enter Opportunity ID"
              value={formData.opportunityId}
              onChange={(e) => setFormData({ ...formData, opportunityId: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent"
            />
          </div>

          {/* Transaction Management Workflow */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Transaction Management Workflow
            </label>
            <select
              value={formData.workflow}
              onChange={(e) => setFormData({ ...formData, workflow: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-wpm-primary focus:border-transparent bg-white"
            >
              <option value="">Transaction Management Workflow</option>
              {workflows.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-wpm-primary text-white rounded-lg text-sm hover:bg-wpm-dark transition-colors"
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  );
}
