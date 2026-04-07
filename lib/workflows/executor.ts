import { WorkflowExecution, StepExecutionLog, ExecutionLog, WorkflowStatus } from "./types";
import { BaseWorkflow } from "./workflow";
import { AgentManager } from "../agents/manager";

export class WorkflowExecutor {
  private agentManager: AgentManager;
  private executions: Map<string, WorkflowExecution> = new Map();
  private logs: Map<string, ExecutionLog> = new Map();

  constructor(agentManager: AgentManager) {
    this.agentManager = agentManager;
  }

  async executeWorkflow(workflow: BaseWorkflow): Promise<WorkflowExecution> {
    const validation = workflow.validate();
    if (!validation.valid) {
      throw new Error(`Workflow validation failed: ${validation.errors.join(", ")}`);
    }

    const execution: WorkflowExecution = {
      id: `exec-${Date.now()}`,
      workflowId: workflow.id,
      status: "running",
      currentStepId: workflow.startStepId,
      variables: { ...workflow.toJSON().variables },
      results: new Map(),
      startTime: new Date(),
    };

    const executionLog: ExecutionLog = {
      executionId: execution.id,
      workflowId: workflow.id,
      startTime: new Date(),
      status: "running",
      steps: [],
      variables: execution.variables,
    };

    this.executions.set(execution.id, execution);
    this.logs.set(execution.id, executionLog);

    try {
      await this.executeStep(workflow, execution, executionLog);
      execution.status = "completed";
      executionLog.status = "completed";
    } catch (error) {
      execution.status = "failed";
      executionLog.status = "failed";
      execution.error = error instanceof Error ? error.message : "Unknown error";
      executionLog.error = error instanceof Error ? error.message : "Unknown error";
    }

    execution.endTime = new Date();
    executionLog.endTime = new Date();

    return execution;
  }

  private async executeStep(workflow: BaseWorkflow, execution: WorkflowExecution, log: ExecutionLog): Promise<void> {
    const step = workflow.getStep(execution.currentStepId);
    if (!step) {
      throw new Error(`Step ${execution.currentStepId} not found`);
    }

    const stepLog: StepExecutionLog = {
      stepId: step.id,
      stepName: step.id,
      status: "running",
      startTime: new Date(),
    };

    log.steps.push(stepLog);

    try {
      if (step.type === "agent") {
        const agent = this.agentManager.getAgent(step.agentId);
        if (!agent) {
          throw new Error(`Agent ${step.agentId} not found`);
        }

        const result = await agent.process({
          id: `req-${Date.now()}`,
          agentId: step.agentId,
          input: step.input,
          context: execution.variables,
          priority: "normal",
          timeout: step.timeout,
        });

        if (result.status === "success") {
          execution.results.set(step.id, result.output);
          if (step.output) {
            execution.variables[step.output] = result.output;
          }
          stepLog.output = result.output;
        } else {
          throw new Error(result.error || "Agent execution failed");
        }
      }

      stepLog.status = "completed";
      stepLog.endTime = new Date();
      stepLog.duration = stepLog.endTime.getTime() - stepLog.startTime.getTime();

      const nextSteps = workflow.getNextSteps(execution.currentStepId);
      if (nextSteps.length > 0) {
        execution.currentStepId = nextSteps[0].id;
        await this.executeStep(workflow, execution, log);
      }
    } catch (error) {
      stepLog.status = "failed";
      stepLog.error = error instanceof Error ? error.message : "Unknown error";
      stepLog.endTime = new Date();
      stepLog.duration = stepLog.endTime.getTime() - stepLog.startTime.getTime();
      throw error;
    }
  }

  getExecution(executionId: string): WorkflowExecution | undefined {
    return this.executions.get(executionId);
  }

  getExecutionLog(executionId: string): ExecutionLog | undefined {
    return this.logs.get(executionId);
  }

  pauseExecution(executionId: string): boolean {
    const execution = this.executions.get(executionId);
    if (execution && execution.status === "running") {
      execution.status = "paused";
      return true;
    }
    return false;
  }

  resumeExecution(executionId: string): boolean {
    const execution = this.executions.get(executionId);
    if (execution && execution.status === "paused") {
      execution.status = "running";
      return true;
    }
    return false;
  }

  cancelExecution(executionId: string): boolean {
    const execution = this.executions.get(executionId);
    if (execution && (execution.status === "running" || execution.status === "paused")) {
      execution.status = "failed";
      execution.error = "Execution cancelled by user";
      execution.endTime = new Date();
      return true;
    }
    return false;
  }

  getAllExecutions(): WorkflowExecution[] {
    return Array.from(this.executions.values());
  }

  clearExecution(executionId: string): boolean {
    this.logs.delete(executionId);
    return this.executions.delete(executionId);
  }
}
