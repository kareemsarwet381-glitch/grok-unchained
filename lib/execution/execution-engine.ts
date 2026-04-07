export interface ExecutionCapability {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  riskLevel: "low" | "medium" | "high";
}

export interface CommandExecution {
  id: string;
  command: string;
  args: string[];
  timeout: number;
  cwd?: string;
}

export interface FileOperation {
  id: string;
  operation: "read" | "write" | "delete" | "list" | "mkdir";
  path: string;
  content?: string;
  encoding?: "utf-8" | "base64";
}

export interface WebRequest {
  id: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  url: string;
  headers?: Record<string, string>;
  body?: string;
  timeout?: number;
}

export interface ExecutionResult {
  id: string;
  status: "success" | "error" | "timeout";
  output?: string;
  error?: string;
  executionTime: number;
  metadata?: Record<string, unknown>;
}

export class ExecutionEngine {
  private capabilities: Map<string, ExecutionCapability> = new Map();
  private executionHistory: Array<{
    timestamp: Date;
    capability: string;
    result: ExecutionResult;
  }> = [];

  constructor() {
    this.initializeCapabilities();
  }

  private initializeCapabilities(): void {
    this.capabilities.set("system-commands", {
      id: "system-commands",
      name: "System Commands",
      description: "Execute system commands and shell scripts",
      enabled: true,
      riskLevel: "high",
    });

    this.capabilities.set("file-access", {
      id: "file-access",
      name: "File Access",
      description: "Read, write, and manage files",
      enabled: true,
      riskLevel: "high",
    });

    this.capabilities.set("web-access", {
      id: "web-access",
      name: "Web Access",
      description: "Browse the web and make HTTP requests",
      enabled: true,
      riskLevel: "medium",
    });

    this.capabilities.set("memory-access", {
      id: "memory-access",
      name: "Memory Access",
      description: "Access and manage long-term memory",
      enabled: true,
      riskLevel: "low",
    });
  }

  async executeCommand(cmd: CommandExecution): Promise<ExecutionResult> {
    const startTime = Date.now();

    if (!this.isCapabilityEnabled("system-commands")) {
      return {
        id: cmd.id,
        status: "error",
        error: "System commands capability is disabled",
        executionTime: Date.now() - startTime,
      };
    }

    try {
      // محاكاة تنفيذ الأمر
      const output = `[Command Executed] ${cmd.command} ${cmd.args.join(" ")}`;

      const result: ExecutionResult = {
        id: cmd.id,
        status: "success",
        output,
        executionTime: Date.now() - startTime,
        metadata: {
          command: cmd.command,
          args: cmd.args,
          cwd: cmd.cwd,
        },
      };

      this.executionHistory.push({
        timestamp: new Date(),
        capability: "system-commands",
        result,
      });

      return result;
    } catch (error) {
      const result: ExecutionResult = {
        id: cmd.id,
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
        executionTime: Date.now() - startTime,
      };

      this.executionHistory.push({
        timestamp: new Date(),
        capability: "system-commands",
        result,
      });

      return result;
    }
  }

  async executeFileOperation(op: FileOperation): Promise<ExecutionResult> {
    const startTime = Date.now();

    if (!this.isCapabilityEnabled("file-access")) {
      return {
        id: op.id,
        status: "error",
        error: "File access capability is disabled",
        executionTime: Date.now() - startTime,
      };
    }

    try {
      let output = "";

      switch (op.operation) {
        case "read":
          output = `[File Read] ${op.path}`;
          break;
        case "write":
          output = `[File Written] ${op.path}`;
          break;
        case "delete":
          output = `[File Deleted] ${op.path}`;
          break;
        case "list":
          output = `[Directory Listed] ${op.path}`;
          break;
        case "mkdir":
          output = `[Directory Created] ${op.path}`;
          break;
      }

      const result: ExecutionResult = {
        id: op.id,
        status: "success",
        output,
        executionTime: Date.now() - startTime,
        metadata: {
          operation: op.operation,
          path: op.path,
        },
      };

      this.executionHistory.push({
        timestamp: new Date(),
        capability: "file-access",
        result,
      });

      return result;
    } catch (error) {
      const result: ExecutionResult = {
        id: op.id,
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
        executionTime: Date.now() - startTime,
      };

      this.executionHistory.push({
        timestamp: new Date(),
        capability: "file-access",
        result,
      });

      return result;
    }
  }

  async executeWebRequest(req: WebRequest): Promise<ExecutionResult> {
    const startTime = Date.now();

    if (!this.isCapabilityEnabled("web-access")) {
      return {
        id: req.id,
        status: "error",
        error: "Web access capability is disabled",
        executionTime: Date.now() - startTime,
      };
    }

    try {
      const response = await fetch(req.url, {
        method: req.method,
        headers: req.headers,
        body: req.body,
      });

      const output = await response.text();

      const result: ExecutionResult = {
        id: req.id,
        status: "success",
        output,
        executionTime: Date.now() - startTime,
        metadata: {
          method: req.method,
          url: req.url,
          status: response.status,
        },
      };

      this.executionHistory.push({
        timestamp: new Date(),
        capability: "web-access",
        result,
      });

      return result;
    } catch (error) {
      const result: ExecutionResult = {
        id: req.id,
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
        executionTime: Date.now() - startTime,
      };

      this.executionHistory.push({
        timestamp: new Date(),
        capability: "web-access",
        result,
      });

      return result;
    }
  }

  enableCapability(capabilityId: string): boolean {
    const capability = this.capabilities.get(capabilityId);
    if (capability) {
      capability.enabled = true;
      return true;
    }
    return false;
  }

  disableCapability(capabilityId: string): boolean {
    const capability = this.capabilities.get(capabilityId);
    if (capability) {
      capability.enabled = false;
      return true;
    }
    return false;
  }

  isCapabilityEnabled(capabilityId: string): boolean {
    const capability = this.capabilities.get(capabilityId);
    return capability?.enabled ?? false;
  }

  getCapabilities(): ExecutionCapability[] {
    return Array.from(this.capabilities.values());
  }

  getCapability(capabilityId: string): ExecutionCapability | undefined {
    return this.capabilities.get(capabilityId);
  }

  getExecutionHistory(capabilityId?: string) {
    if (capabilityId) {
      return this.executionHistory.filter((h) => h.capability === capabilityId);
    }
    return this.executionHistory;
  }

  clearExecutionHistory(): void {
    this.executionHistory = [];
  }

  getStats() {
    return {
      totalExecutions: this.executionHistory.length,
      byCapability: Array.from(this.capabilities.keys()).reduce(
        (acc, capId) => {
          const count = this.executionHistory.filter((h) => h.capability === capId).length;
          acc[capId] = count;
          return acc;
        },
        {} as Record<string, number>
      ),
      successfulExecutions: this.executionHistory.filter((h) => h.result.status === "success")
        .length,
      failedExecutions: this.executionHistory.filter((h) => h.result.status === "error").length,
      averageExecutionTime:
        this.executionHistory.length > 0
          ? this.executionHistory.reduce((sum, h) => sum + h.result.executionTime, 0) /
            this.executionHistory.length
          : 0,
    };
  }
}
