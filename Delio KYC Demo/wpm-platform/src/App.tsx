import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { WorkflowProvider } from './context/WorkflowContext';
import { MainLayout } from './layouts/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { ManageOpportunities } from './pages/gp/ManageOpportunities';
import { Transactions } from './pages/gp/Transactions';
import { AddOpportunity } from './pages/gp/AddOpportunity';
import { Documents } from './pages/gp/Documents';
import { Settings } from './pages/gp/Settings';
import { Reconciliation } from './pages/gp/Reconciliation';
import { ManageOpportunity } from './pages/gp/ManageOpportunity';
import { OpportunityDetail } from './pages/lp/OpportunityDetail';
import { LPTransactions } from './pages/lp/Transactions';
import { Insights } from './pages/Insights';

// Placeholder pages for routes that don't have full implementations yet
function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-4">{title}</h1>
      <p className="text-gray-500">This page is under development.</p>
    </div>
  );
}

function AppRoutes() {
  // userRole available for conditional routing if needed
  useApp();

  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Shared Routes */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/opportunity/:id" element={<OpportunityDetail />} />

        {/* GP Routes */}
        <Route path="/manage-opportunities" element={<ManageOpportunities />} />
        <Route path="/manage-opportunity/:id" element={<ManageOpportunity />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/reconciliation" element={<Reconciliation />} />
        <Route path="/add-opportunity" element={<AddOpportunity />} />
        <Route path="/activity" element={<PlaceholderPage title="Activity" />} />
        <Route path="/organisation" element={<PlaceholderPage title="Organisation" />} />
        <Route path="/compliance" element={<PlaceholderPage title="Compliance" />} />
        <Route path="/branding" element={<PlaceholderPage title="Branding" />} />
        <Route path="/users" element={<PlaceholderPage title="User Management" />} />

        {/* LP Routes */}
        <Route path="/explore" element={<ManageOpportunities />} />
        <Route path="/lp-transactions" element={<LPTransactions />} />
        <Route path="/investor/:id" element={<PlaceholderPage title="Investor Details" />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <WorkflowProvider>
          <AppRoutes />
        </WorkflowProvider>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
