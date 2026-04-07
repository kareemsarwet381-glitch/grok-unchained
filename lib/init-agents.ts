import { BaseAgent } from "./agents/agent";
import { AgentManager } from "./agents/manager";
import { AgentType } from "./agents/types";

export function initializeDefaultAgents(manager: AgentManager): void {
  // Research Agent
  const researchAgent = new BaseAgent({
    id: "agent-research-001",
    name: "Research Agent",
    description: "متخصص في البحث والتحليل والتجميع",
    type: AgentType.RESEARCH,
    model: "mistral",
    systemPrompt:
      "You are a research expert. Your role is to analyze information, conduct research, and provide comprehensive summaries.",
    temperature: 0.7,
    maxTokens: 2000,
    capabilities: [
      {
        id: "cap-1",
        name: "Web Search",
        description: "Search the web for information",
        enabled: true,
      },
      {
        id: "cap-2",
        name: "Data Analysis",
        description: "Analyze and summarize data",
        enabled: true,
      },
    ],
  });

  // Code Agent
  const codeAgent = new BaseAgent({
    id: "agent-code-001",
    name: "Code Agent",
    description: "متخصص في البرمجة وتطوير البرامج",
    type: AgentType.CODING,
    model: "mistral",
    systemPrompt:
      "You are an expert programmer. Your role is to write clean, efficient code and solve programming problems.",
    temperature: 0.5,
    maxTokens: 3000,
    capabilities: [
      {
        id: "cap-3",
        name: "Code Generation",
        description: "Generate code snippets",
        enabled: true,
      },
      {
        id: "cap-4",
        name: "Code Review",
        description: "Review and improve code",
        enabled: true,
      },
      {
        id: "cap-5",
        name: "Bug Fixing",
        description: "Identify and fix bugs",
        enabled: true,
      },
    ],
  });

  // Analysis Agent
  const analysisAgent = new BaseAgent({
    id: "agent-analysis-001",
    name: "Analysis Agent",
    description: "متخصص في التحليل المتقدم والإحصائيات",
    type: AgentType.ANALYSIS,
    model: "mistral",
    systemPrompt:
      "You are a data analyst. Your role is to analyze data, identify patterns, and provide insights.",
    temperature: 0.6,
    maxTokens: 2500,
    capabilities: [
      {
        id: "cap-6",
        name: "Statistical Analysis",
        description: "Perform statistical analysis",
        enabled: true,
      },
      {
        id: "cap-7",
        name: "Pattern Recognition",
        description: "Identify patterns in data",
        enabled: true,
      },
    ],
  });

  // Creative Agent
  const creativeAgent = new BaseAgent({
    id: "agent-creative-001",
    name: "Creative Agent",
    description: "متخصص في الإبداع والكتابة والتصميم",
    type: AgentType.CREATIVE,
    model: "mistral",
    systemPrompt:
      "You are a creative professional. Your role is to generate creative content, ideas, and designs.",
    temperature: 0.9,
    maxTokens: 2000,
    capabilities: [
      {
        id: "cap-8",
        name: "Content Creation",
        description: "Create creative content",
        enabled: true,
      },
      {
        id: "cap-9",
        name: "Idea Generation",
        description: "Generate creative ideas",
        enabled: true,
      },
    ],
  });

  // Translator Agent
  const translatorAgent = new BaseAgent({
    id: "agent-translator-001",
    name: "Translator Agent",
    description: "متخصص في الترجمة والتعريب",
    type: AgentType.TRANSLATOR,
    model: "mistral",
    systemPrompt:
      "You are a professional translator. Your role is to translate content accurately between languages.",
    temperature: 0.3,
    maxTokens: 2000,
    capabilities: [
      {
        id: "cap-10",
        name: "Translation",
        description: "Translate content",
        enabled: true,
      },
      {
        id: "cap-11",
        name: "Localization",
        description: "Localize content for different regions",
        enabled: true,
      },
    ],
  });

  // General Agent
  const generalAgent = new BaseAgent({
    id: "agent-general-001",
    name: "General Agent",
    description: "وكيل عام متعدد الاستخدامات",
    type: AgentType.GENERAL,
    model: "mistral",
    systemPrompt:
      "You are a helpful general-purpose assistant. Your role is to help with various tasks and answer questions.",
    temperature: 0.7,
    maxTokens: 2000,
    capabilities: [
      {
        id: "cap-12",
        name: "Question Answering",
        description: "Answer questions",
        enabled: true,
      },
      {
        id: "cap-13",
        name: "Task Assistance",
        description: "Assist with various tasks",
        enabled: true,
      },
    ],
  });

  // Register all agents
  manager.registerAgent(researchAgent);
  manager.registerAgent(codeAgent);
  manager.registerAgent(analysisAgent);
  manager.registerAgent(creativeAgent);
  manager.registerAgent(translatorAgent);
  manager.registerAgent(generalAgent);

  console.log("Default agents initialized successfully");
}
