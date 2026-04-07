import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { AgentManager } from "../agents/manager";
import { BaseAgent } from "../agents/agent";
import { Agent, AgentType } from "../agents/types";
import { initializeDefaultAgents } from "../init-agents";

interface AgentsContextType {
  manager: AgentManager;
  agents: BaseAgent[];
  addAgent: (agent: BaseAgent) => void;
  removeAgent: (agentId: string) => void;
  getAgent: (agentId: string) => BaseAgent | undefined;
  getAgentsByType: (type: AgentType) => BaseAgent[];
  getActiveAgents: () => BaseAgent[];
  refreshAgents: () => void;
}

const AgentsContext = createContext<AgentsContextType | undefined>(undefined);

export function AgentsProvider({ children }: { children: React.ReactNode }) {
  const [manager] = useState(() => new AgentManager());
  const [agents, setAgents] = useState<BaseAgent[]>([]);

  useEffect(() => {
    initializeDefaultAgents(manager);
    setAgents([...manager.getAllAgents()]);
  }, [manager]);

  const refreshAgents = useCallback(() => {
    setAgents([...manager.getAllAgents()]);
  }, [manager]);

  const addAgent = useCallback(
    (agent: BaseAgent) => {
      manager.registerAgent(agent);
      refreshAgents();
    },
    [manager, refreshAgents]
  );

  const removeAgent = useCallback(
    (agentId: string) => {
      manager.removeAgent(agentId);
      refreshAgents();
    },
    [manager, refreshAgents]
  );

  const getAgent = useCallback(
    (agentId: string) => {
      return manager.getAgent(agentId);
    },
    [manager]
  );

  const getAgentsByType = useCallback(
    (type: AgentType) => {
      return manager.getAgentsByType(type);
    },
    [manager]
  );

  const getActiveAgents = useCallback(() => {
    return manager.getActiveAgents();
  }, [manager]);

  const value: AgentsContextType = {
    manager,
    agents,
    addAgent,
    removeAgent,
    getAgent,
    getAgentsByType,
    getActiveAgents,
    refreshAgents,
  };

  return (
    <AgentsContext.Provider value={value}>
      {children}
    </AgentsContext.Provider>
  );
}

export function useAgents() {
  const context = useContext(AgentsContext);
  if (!context) {
    throw new Error("useAgents must be used within AgentsProvider");
  }
  return context;
}
