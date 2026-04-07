import { Workflow, WorkflowStatus, WorkflowStep, WorkflowConnection, WorkflowUpdate, ValidationResult } from "./types";

export class BaseWorkflow implements Workflow {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  steps: WorkflowStep[];
  connections: WorkflowConnection[];
  variables: Record<string, unknown>;
  startStepId: string;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, unknown>;

  constructor(config: {
    id: string;
    name: string;
    description: string;
    startStepId: string;
    steps?: WorkflowStep[];
    connections?: WorkflowConnection[];
    variables?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
  }) {
    this.id = config.id;
    this.name = config.name;
    this.description = config.description;
    this.startStepId = config.startStepId;
    this.steps = config.steps ?? [];
    this.connections = config.connections ?? [];
    this.variables = config.variables ?? {};
    this.metadata = config.metadata;
    this.status = WorkflowStatus.DRAFT;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  addStep(step: WorkflowStep): void {
    this.steps.push(step);
    this.updatedAt = new Date();
  }

  removeStep(stepId: string): boolean {
    const index = this.steps.findIndex((step) => step.id === stepId);
    if (index > -1) {
      this.steps.splice(index, 1);
      this.connections = this.connections.filter((conn) => conn.fromStepId !== stepId && conn.toStepId !== stepId);
      this.updatedAt = new Date();
      return true;
    }
    return false;
  }

  getStep(stepId: string): WorkflowStep | undefined {
    return this.steps.find((step) => step.id === stepId);
  }

  addConnection(connection: WorkflowConnection): void {
    if (!this.getStep(connection.fromStepId) || !this.getStep(connection.toStepId)) {
      throw new Error("One or both steps do not exist");
    }
    this.connections.push(connection);
    this.updatedAt = new Date();
  }

  removeConnection(connectionId: string): boolean {
    const index = this.connections.findIndex((conn) => conn.id === connectionId);
    if (index > -1) {
      this.connections.splice(index, 1);
      this.updatedAt = new Date();
      return true;
    }
    return false;
  }

  getNextSteps(stepId: string): WorkflowStep[] {
    const nextStepIds = this.connections
      .filter((conn) => conn.fromStepId === stepId)
      .map((conn) => conn.toStepId);
    return this.steps.filter((step) => nextStepIds.includes(step.id));
  }

  getPreviousSteps(stepId: string): WorkflowStep[] {
    const prevStepIds = this.connections
      .filter((conn) => conn.toStepId === stepId)
      .map((conn) => conn.fromStepId);
    return this.steps.filter((step) => prevStepIds.includes(step.id));
  }

  setVariable(key: string, value: unknown): void {
    this.variables[key] = value;
    this.updatedAt = new Date();
  }

  getVariable(key: string): unknown {
    return this.variables[key];
  }

  deleteVariable(key: string): boolean {
    if (key in this.variables) {
      delete this.variables[key];
      this.updatedAt = new Date();
      return true;
    }
    return false;
  }

  updateStatus(status: WorkflowStatus): void {
    this.status = status;
    this.updatedAt = new Date();
  }

  validate(): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!this.getStep(this.startStepId)) {
      errors.push(`Start step with ID ${this.startStepId} does not exist`);
    }

    for (const connection of this.connections) {
      if (!this.getStep(connection.fromStepId)) {
        errors.push(`Connection references non-existent step: ${connection.fromStepId}`);
      }
      if (!this.getStep(connection.toStepId)) {
        errors.push(`Connection references non-existent step: ${connection.toStepId}`);
      }
    }

    for (const step of this.steps) {
      const hasIncoming = this.connections.some((conn) => conn.toStepId === step.id);
      const hasOutgoing = this.connections.some((conn) => conn.fromStepId === step.id);

      if (step.id !== this.startStepId && !hasIncoming) {
        warnings.push(`Step ${step.id} has no incoming connections`);
      }

      if (!hasOutgoing && step.id !== this.startStepId) {
        warnings.push(`Step ${step.id} has no outgoing connections`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  update(updates: WorkflowUpdate): void {
    if (updates.name !== undefined) this.name = updates.name;
    if (updates.description !== undefined) this.description = updates.description;
    if (updates.status !== undefined) this.status = updates.status;
    if (updates.steps !== undefined) this.steps = updates.steps;
    if (updates.connections !== undefined) this.connections = updates.connections;
    if (updates.variables !== undefined) this.variables = updates.variables;
    if (updates.metadata !== undefined) this.metadata = updates.metadata;
    this.updatedAt = new Date();
  }

  getInfo() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      status: this.status,
      stepCount: this.steps.length,
      connectionCount: this.connections.length,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      status: this.status,
      steps: this.steps,
      connections: this.connections,
      variables: this.variables,
      startStepId: this.startStepId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      metadata: this.metadata,
    };
  }
}
