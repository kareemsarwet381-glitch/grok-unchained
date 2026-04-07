import { BaseWorkflow } from "./workflow";
import { WorkflowStep, WorkflowConnection, WorkflowStatus } from "./types";

function generateId(): string {
  return Math.random().toString(36).substring(2, 11) + Math.random().toString(36).substring(2, 11);
}

export interface WorkflowNode {
  id: string;
  type: "agent" | "condition" | "loop" | "parallel" | "delay";
  position: { x: number; y: number };
  data: {
    label: string;
    agentId?: string;
    condition?: string;
    loopCount?: number;
    delayMs?: number;
    description?: string;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  condition?: string;
}

export interface WorkflowBuilderState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNode?: string;
  selectedEdge?: string;
}

export class WorkflowBuilder {
  private nodes: Map<string, WorkflowNode> = new Map();
  private edges: Map<string, WorkflowEdge> = new Map();
  private workflow: BaseWorkflow | null = null;

  addNode(
    type: WorkflowNode["type"],
    label: string,
    position: { x: number; y: number },
    data?: Partial<WorkflowNode["data"]>
  ): WorkflowNode {
    const id = `node-${generateId()}`;
    const node: WorkflowNode = {
      id,
      type,
      position,
      data: {
        label,
        ...data,
      },
    };
    this.nodes.set(id, node);
    return node;
  }

  removeNode(nodeId: string): boolean {
    // إزالة الحواف المتصلة بهذا العقدة
    for (const [edgeId, edge] of this.edges.entries()) {
      if (edge.source === nodeId || edge.target === nodeId) {
        this.edges.delete(edgeId);
      }
    }
    return this.nodes.delete(nodeId);
  }

  getNode(nodeId: string): WorkflowNode | undefined {
    return this.nodes.get(nodeId);
  }

  updateNode(nodeId: string, updates: Partial<WorkflowNode>): boolean {
    const node = this.nodes.get(nodeId);
    if (!node) return false;
    Object.assign(node, updates);
    return true;
  }

  addEdge(source: string, target: string, label?: string, condition?: string): WorkflowEdge {
    if (!this.nodes.has(source) || !this.nodes.has(target)) {
      throw new Error("Source or target node does not exist");
    }

    const id = `edge-${generateId()}`;
    const edge: WorkflowEdge = {
      id,
      source,
      target,
      label,
      condition,
    };
    this.edges.set(id, edge);
    return edge;
  }

  removeEdge(edgeId: string): boolean {
    return this.edges.delete(edgeId);
  }

  getEdge(edgeId: string): WorkflowEdge | undefined {
    return this.edges.get(edgeId);
  }

  getEdgesByNode(nodeId: string): { incoming: WorkflowEdge[]; outgoing: WorkflowEdge[] } {
    const incoming: WorkflowEdge[] = [];
    const outgoing: WorkflowEdge[] = [];

    for (const edge of this.edges.values()) {
      if (edge.source === nodeId) outgoing.push(edge);
      if (edge.target === nodeId) incoming.push(edge);
    }

    return { incoming, outgoing };
  }

  getAllNodes(): WorkflowNode[] {
    return Array.from(this.nodes.values());
  }

  getAllEdges(): WorkflowEdge[] {
    return Array.from(this.edges.values());
  }

  buildWorkflow(workflowId: string, name: string, description: string): BaseWorkflow {
    const nodes = this.getAllNodes();
    const edges = this.getAllEdges();

    if (nodes.length === 0) {
      throw new Error("Workflow must have at least one node");
    }

    // البحث عن عقدة البداية (عقدة بدون حواف واردة)
    const startNode = nodes.find((node) => {
      const { incoming } = this.getEdgesByNode(node.id);
      return incoming.length === 0;
    });

    if (!startNode) {
      throw new Error("Workflow must have a start node (node with no incoming edges)");
    }

    // تحويل العقد إلى خطوات
    const steps: WorkflowStep[] = nodes.map((node) => ({
      id: node.id,
      type: node.type as any,
      agentId: node.data.agentId || "",
      input: node.data.description || "",
      output: `output_${node.id}`,
      timeout: node.data.delayMs || 30000,
    }));

    // تحويل الحواف إلى اتصالات
    const connections: WorkflowConnection[] = edges.map((edge) => ({
      id: edge.id,
      fromStepId: edge.source,
      toStepId: edge.target,
      condition: edge.condition,
    }));

    // إنشاء سير العمل
    this.workflow = new BaseWorkflow({
      id: workflowId,
      name,
      description,
      startStepId: startNode.id,
      steps,
      connections,
    });

    return this.workflow;
  }

  getWorkflow(): BaseWorkflow | null {
    return this.workflow;
  }

  exportAsJSON() {
    return {
      nodes: this.getAllNodes(),
      edges: this.getAllEdges(),
      workflow: this.workflow?.toJSON(),
    };
  }

  importFromJSON(data: {
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
  }): void {
    this.nodes.clear();
    this.edges.clear();

    data.nodes.forEach((node) => {
      this.nodes.set(node.id, node);
    });

    data.edges.forEach((edge) => {
      this.edges.set(edge.id, edge);
    });
  }

  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.nodes.size === 0) {
      errors.push("Workflow must have at least one node");
    }

    // التحقق من وجود عقدة بداية
    const startNodes = Array.from(this.nodes.values()).filter((node) => {
      const { incoming } = this.getEdgesByNode(node.id);
      return incoming.length === 0;
    });

    if (startNodes.length === 0) {
      errors.push("Workflow must have a start node");
    }

    if (startNodes.length > 1) {
      errors.push("Workflow can only have one start node");
    }

    // التحقق من الحواف
    for (const edge of this.edges.values()) {
      if (!this.nodes.has(edge.source)) {
        errors.push(`Edge references non-existent source node: ${edge.source}`);
      }
      if (!this.nodes.has(edge.target)) {
        errors.push(`Edge references non-existent target node: ${edge.target}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  clear(): void {
    this.nodes.clear();
    this.edges.clear();
    this.workflow = null;
  }
}
