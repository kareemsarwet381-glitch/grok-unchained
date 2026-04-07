import React, { createContext, useContext, useState, useCallback } from "react";
import { BaseWorkflow } from "../workflows/workflow";
import { WorkflowExecutor } from "../workflows/executor";
import { WorkflowExecution } from "../workflows/types";
import { AgentManager } from "../agents/manager";

interface WorkflowsContextType {
  workflows: Map<string, BaseWorkflow>;
  executor: WorkflowExecutor;
  executions: Map<string, WorkflowExecution>;
  addWorkflow: (workflow: BaseWorkflow) => void;
  removeWorkflow: (workflowId: string) => void;
  getWorkflow: (workflowId: string) => BaseWorkflow | undefined;
  getAllWorkflows: () => BaseWorkflow[];
  executeWorkflow: (workflowId: string) => Promise<WorkflowExecution | null>;
  getExecution: (executionId: string) => WorkflowExecution | undefined;
  getAllExecutions: () => WorkflowExecution[];
}

const WorkflowsContext = createContext<WorkflowsContextType | undefined>(
  undefined
);

interface WorkflowsProviderProps {
  children: React.ReactNode;
  agentManager: AgentManager;
}

export function WorkflowsProvider({
  children,
  agentManager,
}: WorkflowsProviderProps) {
  const [workflows, setWorkflows] = useState<Map<string, BaseWorkflow>>(
    new Map()
  );
  const [executor] = useState(() => new WorkflowExecutor(agentManager));
  const [executions, setExecutions] = useState<Map<string, WorkflowExecution>>(
    new Map()
  );

  const addWorkflow = useCallback((workflow: BaseWorkflow) => {
    setWorkflows((prev) => new Map(prev).set(workflow.id, workflow));
  }, []);

  const removeWorkflow = useCallback((workflowId: string) => {
    setWorkflows((prev) => {
      const newMap = new Map(prev);
      newMap.delete(workflowId);
      return newMap;
    });
  }, []);

  const getWorkflow = useCallback(
    (workflowId: string) => {
      return workflows.get(workflowId);
    },
    [workflows]
  );

  const getAllWorkflows = useCallback(() => {
    return Array.from(workflows.values());
  }, [workflows]);

  const executeWorkflow = useCallback(
    async (workflowId: string) => {
      const workflow = workflows.get(workflowId);
      if (!workflow) {
        console.error(`Workflow ${workflowId} not found`);
        return null;
      }

      try {
        const execution = await executor.executeWorkflow(workflow);
        setExecutions((prev) => new Map(prev).set(execution.id, execution));
        return execution;
      } catch (error) {
        console.error("Workflow execution failed:", error);
        return null;
      }
    },
    [workflows, executor]
  );

  const getExecution = useCallback(
    (executionId: string) => {
      return executions.get(executionId);
    },
    [executions]
  );

  const getAllExecutions = useCallback(() => {
    return Array.from(executions.values());
  }, [executions]);

  const value: WorkflowsContextType = {
    workflows,
    executor,
    executions,
    addWorkflow,
    removeWorkflow,
    getWorkflow,
    getAllWorkflows,
    executeWorkflow,
    getExecution,
    getAllExecutions,
  };

  return (
    <WorkflowsContext.Provider value={value}>
      {children}
    </WorkflowsContext.Provider>
  );
}

export function useWorkflows() {
  const context = useContext(WorkflowsContext);
  if (!context) {
    throw new Error("useWorkflows must be used within WorkflowsProvider");
  }
  return context;
}
