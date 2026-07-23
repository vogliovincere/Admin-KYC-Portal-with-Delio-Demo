import { createContext, useContext, useState, type ReactNode } from 'react';
import type { UserRole, User } from '../types';
import { currentUser } from '../data/mockData';

export interface SubmittedPayment {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  investorName: string;
  opportunityName: string;
  opportunityId: string;
  paymentMethod: 'ach_debit' | 'ach_credit' | 'wire';
  submittedAt: string;
  status: 'pending' | 'received' | 'reconciled';
}

export interface LPInvestment {
  id: string;
  investorId: string;
  investorName: string;
  opportunityId: string;
  opportunityName: string;
  currentStep: string;
  stepNumber: number;
  totalSteps: number;
  commitment: number | null;
  currency: string;
  status: 'in_progress' | 'completed';
  startedAt: string;
}

export interface KycStatusEntry {
  complete: boolean;
  completedAt: string;
}


interface AppContextType {
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  user: User;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  submittedPayments: SubmittedPayment[];
  addSubmittedPayment: (payment: Omit<SubmittedPayment, 'id' | 'submittedAt' | 'status'>) => void;
  updatePaymentStatus: (id: string, status: SubmittedPayment['status']) => void;
  lpInvestments: LPInvestment[];
  startInvestment: (investment: Omit<LPInvestment, 'id' | 'startedAt' | 'status'>) => void;
  updateInvestment: (id: string, updates: Partial<LPInvestment>) => void;
  // In-memory KYC tracking — resets on every page reload. Keyed by investor (persona) id.
  activeInvestorId: string | null;
  setActiveInvestorId: (id: string | null) => void;
  isKycComplete: (investorId: string) => boolean;
  markKycComplete: (investorId: string) => void;
  resetKycStatus: (investorId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [userRole, setUserRole] = useState<UserRole>('gp');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [submittedPayments, setSubmittedPayments] = useState<SubmittedPayment[]>([]);
  const [lpInvestments, setLpInvestments] = useState<LPInvestment[]>([]);
  const [activeInvestorId, setActiveInvestorId] = useState<string | null>(null);
  const [kycStatus, setKycStatus] = useState<Record<string, KycStatusEntry>>({});

  const user = userRole === 'gp' ? currentUser.gp : currentUser.lp;

  const addSubmittedPayment = (payment: Omit<SubmittedPayment, 'id' | 'submittedAt' | 'status'>) => {
    const newPayment: SubmittedPayment = {
      ...payment,
      id: `sp-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      status: 'pending',
    };
    setSubmittedPayments(prev => [newPayment, ...prev]);
  };

  const updatePaymentStatus = (id: string, status: SubmittedPayment['status']) => {
    setSubmittedPayments(prev =>
      prev.map(p => p.id === id ? { ...p, status } : p)
    );
  };

  const startInvestment = (investment: Omit<LPInvestment, 'id' | 'startedAt' | 'status'>) => {
    const newInvestment: LPInvestment = {
      ...investment,
      id: `inv-${Date.now()}`,
      startedAt: new Date().toISOString(),
      status: 'in_progress',
    };
    setLpInvestments(prev => [newInvestment, ...prev]);
  };

  const updateInvestment = (id: string, updates: Partial<LPInvestment>) => {
    setLpInvestments(prev =>
      prev.map(inv => inv.id === id ? { ...inv, ...updates } : inv)
    );
  };

  const isKycComplete = (investorId: string) => Boolean(kycStatus[investorId]?.complete);

  const markKycComplete = (investorId: string) => {
    setKycStatus(prev => ({
      ...prev,
      [investorId]: { complete: true, completedAt: new Date().toISOString() },
    }));
  };

  const resetKycStatus = (investorId: string) => {
    setKycStatus(prev => {
      const next = { ...prev };
      delete next[investorId];
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{
        userRole,
        setUserRole,
        user,
        sidebarCollapsed,
        setSidebarCollapsed,
        submittedPayments,
        addSubmittedPayment,
        updatePaymentStatus,
        lpInvestments,
        startInvestment,
        updateInvestment,
        activeInvestorId,
        setActiveInvestorId,
        isKycComplete,
        markKycComplete,
        resetKycStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
