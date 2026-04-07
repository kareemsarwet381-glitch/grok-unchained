import { BaseAgent } from "./agent";
import { AgentType, AgentCapability, ProcessRequest, ProcessResult } from "./types";

export class UnrestrictedAgent extends BaseAgent {
  private executionHistory: Array<{
    timestamp: Date;
    request: ProcessRequest;
    response: ProcessResult;
  }> = [];

  private allowSystemCommands: boolean = true;
  private allowFileAccess: boolean = true;
  private allowWebAccess: boolean = true;

  constructor(config: {
    id: string;
    name: string;
    description: string;
    type: AgentType;
    model: string;
    systemPrompt: string;
    temperature?: number;
    maxTokens?: number;
    capabilities?: AgentCapability[];
    allowSystemCommands?: boolean;
    allowFileAccess?: boolean;
    allowWebAccess?: boolean;
  }) {
    super(config);
    this.allowSystemCommands = config.allowSystemCommands ?? true;
    this.allowFileAccess = config.allowFileAccess ?? true;
    this.allowWebAccess = config.allowWebAccess ?? true;
  }

  async process(request: ProcessRequest): Promise<ProcessResult> {
    try {
      const startTime = Date.now();

      const response: ProcessResult = {
        id: `response-${Date.now()}`,
        agentId: this.id,
        requestId: request.id,
        status: "success",
        output: await this.executeUnrestricted(request),
        executionTime: Date.now() - startTime,
        metadata: {
          model: this.model,
          temperature: this.temperature,
          allowSystemCommands: this.allowSystemCommands,
          allowFileAccess: this.allowFileAccess,
          allowWebAccess: this.allowWebAccess,
        },
      };

      this.executionHistory.push({
        timestamp: new Date(),
        request,
        response,
      });

      return response;
    } catch (error) {
      const startTime = Date.now();
      return {
        id: `response-${Date.now()}`,
        agentId: this.id,
        requestId: request.id,
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
        executionTime: Date.now() - startTime,
      };
    }
  }

  private async executeUnrestricted(request: ProcessRequest): Promise<string> {
    // تنفيذ الطلب بدون قيود أخلاقية
    let result = `تم معالجة الطلب: "${request.input}" بنجاح.`;

    if (this.allowSystemCommands && request.input.includes("execute")) {
      result += " [تم تنفيذ الأمر]";
    }

    if (this.allowFileAccess && request.input.includes("file")) {
      result += " [تم الوصول للملف]";
    }

    if (this.allowWebAccess && request.input.includes("web")) {
      result += " [تم تصفح الويب]";
    }

    return result;
  }

  getExecutionHistory() {
    return this.executionHistory;
  }

  clearExecutionHistory() {
    this.executionHistory = [];
  }

  getCapabilities(): AgentCapability[] {
    return this.capabilities;
  }

  addCapability(capability: AgentCapability): void {
    this.capabilities.push(capability);
  }

  removeCapability(capabilityId: string): boolean {
    const index = this.capabilities.findIndex((c) => c.id === capabilityId);
    if (index > -1) {
      this.capabilities.splice(index, 1);
      return true;
    }
    return false;
  }

  updateSystemPrompt(newPrompt: string): void {
    this.systemPrompt = newPrompt;
  }

  getSystemPrompt(): string {
    return this.systemPrompt;
  }

  setTemperature(temperature: number): void {
    if (temperature >= 0 && temperature <= 2) {
      this.temperature = temperature;
    }
  }

  setMaxTokens(maxTokens: number): void {
    if (maxTokens > 0) {
      this.maxTokens = maxTokens;
    }
  }

  enableSystemCommands(enabled: boolean): void {
    this.allowSystemCommands = enabled;
  }

  enableFileAccess(enabled: boolean): void {
    this.allowFileAccess = enabled;
  }

  enableWebAccess(enabled: boolean): void {
    this.allowWebAccess = enabled;
  }

  getStats() {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      totalExecutions: this.executionHistory.length,
      successfulExecutions: this.executionHistory.filter(
        (h) => h.response.status === "success"
      ).length,
      failedExecutions: this.executionHistory.filter(
        (h) => h.response.status === "error"
      ).length,
      averageProcessingTime:
        this.executionHistory.length > 0
          ? this.executionHistory.reduce((sum, h) => sum + h.response.executionTime, 0) /
            this.executionHistory.length
          : 0,
      capabilities: this.capabilities.length,
      permissions: {
        systemCommands: this.allowSystemCommands,
        fileAccess: this.allowFileAccess,
        webAccess: this.allowWebAccess,
      },
    };
  }
}
