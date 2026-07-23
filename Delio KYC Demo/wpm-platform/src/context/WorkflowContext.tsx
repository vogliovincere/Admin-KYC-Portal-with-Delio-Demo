import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Workflow, WorkflowStep } from '../types';
import { workflows as initialWorkflows } from '../data/mockData';

interface WorkflowContextType {
  workflows: Workflow[];
  updateWorkflow: (id: string, updates: Partial<Workflow>) => void;
  addWorkflow: (workflow: Workflow) => void;
  deleteWorkflow: (id: string) => void;
  addStepToWorkflow: (workflowId: string, step: WorkflowStep, afterStepId?: string) => void;
  removeStepFromWorkflow: (workflowId: string, stepId: string) => void;
  updateStepInWorkflow: (workflowId: string, stepId: string, updates: Partial<WorkflowStep>) => void;
}

const WorkflowContext = createContext<WorkflowContextType | undefined>(undefined);

export function WorkflowProvider({ children }: { children: ReactNode }) {
  const [workflows, setWorkflows] = useState<Workflow[]>(initialWorkflows);

  const updateWorkflow = (id: string, updates: Partial<Workflow>) => {
    setWorkflows(prev =>
      prev.map(w => (w.id === id ? { ...w, ...updates } : w))
    );
  };

  const addWorkflow = (workflow: Workflow) => {
    setWorkflows(prev => [...prev, workflow]);
  };

  const deleteWorkflow = (id: string) => {
    setWorkflows(prev => prev.filter(w => w.id !== id));
  };

  const addStepToWorkflow = (workflowId: string, step: WorkflowStep, afterStepId?: string) => {
    setWorkflows(prev =>
      prev.map(w => {
        if (w.id !== workflowId) return w;

        let newSteps: WorkflowStep[];
        if (afterStepId) {
          const index = w.steps.findIndex(s => s.id === afterStepId);
          newSteps = [
            ...w.steps.slice(0, index + 1),
            step,
            ...w.steps.slice(index + 1),
          ];
        } else {
          newSteps = [...w.steps, step];
        }

        // Reorder steps
        newSteps = newSteps.map((s, i) => ({ ...s, order: i + 1 }));

        return { ...w, steps: newSteps };
      })
    );
  };

  const removeStepFromWorkflow = (workflowId: string, stepId: string) => {
    setWorkflows(prev =>
      prev.map(w => {
        if (w.id !== workflowId) return w;
        const newSteps = w.steps
          .filter(s => s.id !== stepId)
          .map((s, i) => ({ ...s, order: i + 1 }));
        return { ...w, steps: newSteps };
      })
    );
  };

  const updateStepInWorkflow = (workflowId: string, stepId: string, updates: Partial<WorkflowStep>) => {
    setWorkflows(prev =>
      prev.map(w => {
        if (w.id !== workflowId) return w;
        return {
          ...w,
          steps: w.steps.map(s => (s.id === stepId ? { ...s, ...updates } : s)),
        };
      })
    );
  };

  return (
    <WorkflowContext.Provider
      value={{
        workflows,
        updateWorkflow,
        addWorkflow,
        deleteWorkflow,
        addStepToWorkflow,
        removeStepFromWorkflow,
        updateStepInWorkflow,
      }}
    >
      {children}
    </WorkflowContext.Provider>
  );
}

export function useWorkflows() {
  const context = useContext(WorkflowContext);
  if (context === undefined) {
    throw new Error('useWorkflows must be used within a WorkflowProvider');
  }
  return context;
}
