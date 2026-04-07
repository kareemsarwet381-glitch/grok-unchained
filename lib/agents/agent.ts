/**
 * فئة الوكيل الأساسية
 * Base Agent Class
 */

import { Agent, AgentStatus, AgentType, Message, Conversation, ProcessRequest, ProcessResult, AgentCapability } from "./types";

export class BaseAgent implements Agent {
  id: string;
  name: string;
  description: string;
  type: AgentType;
  status: AgentStatus;
  model: string;
  capabilities: AgentCapability[];
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, unknown>;

  private conversations: Map<string, Conversation> = new Map();
  private processingQueue: ProcessRequest[] = [];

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
    metadata?: Record<string, unknown>;
  }) {
    this.id = config.id;
    this.name = config.name;
    this.description = config.description;
    this.type = config.type;
    this.model = config.model;
    this.systemPrompt = config.systemPrompt;
    this.temperature = config.temperature ?? 0.7;
    this.maxTokens = config.maxTokens ?? 2000;
    this.capabilities = config.capabilities ?? [];
    this.metadata = config.metadata;
    this.status = AgentStatus.IDLE;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  /**
   * معالجة طلب من المستخدم
   */
  async process(request: ProcessRequest): Promise<ProcessResult> {
    try {
      this.status = AgentStatus.THINKING;
      this.updatedAt = new Date();

      const startTime = Date.now();

      // هنا سيتم استدعاء نموذج الذكاء الاصطناعي
      // This is where the AI model will be called
      const output = await this.callModel(request.input, request.context);

      const executionTime = Date.now() - startTime;

      this.status = AgentStatus.IDLE;
      this.updatedAt = new Date();

      return {
        id: `result-${Date.now()}`,
        requestId: request.id,
        agentId: this.id,
        output,
        status: "success",
        executionTime,
      };
    } catch (error) {
      this.status = AgentStatus.ERROR;
      this.updatedAt = new Date();

      return {
        id: `result-${Date.now()}`,
        requestId: request.id,
        agentId: this.id,
        output: "",
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
        executionTime: 0,
      };
    }
  }

  /**
   * استدعاء نموذج الذكاء الاصطناعي
   */
  protected async callModel(input: string, context?: Record<string, unknown>): Promise<string> {
    // سيتم تطبيق هذا لاحقاً مع Ollama أو نموذج آخر
    // Will be implemented later with Ollama or another model
    return `Response from ${this.name} to: ${input}`;
  }

  /**
   * إنشاء محادثة جديدة
   */
  createConversation(title: string): Conversation {
    const conversation: Conversation = {
      id: `conv-${Date.now()}`,
      agentId: this.id,
      title,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.conversations.set(conversation.id, conversation);
    return conversation;
  }

  /**
   * الحصول على محادثة
   */
  getConversation(conversationId: string): Conversation | undefined {
    return this.conversations.get(conversationId);
  }

  /**
   * إضافة رسالة إلى المحادثة
   */
  addMessage(conversationId: string, message: Message): void {
    const conversation = this.conversations.get(conversationId);
    if (conversation) {
      conversation.messages.push(message);
      conversation.updatedAt = new Date();
    }
  }

  /**
   * الحصول على جميع المحادثات
   */
  getAllConversations(): Conversation[] {
    return Array.from(this.conversations.values());
  }

  /**
   * حذف محادثة
   */
  deleteConversation(conversationId: string): boolean {
    return this.conversations.delete(conversationId);
  }

  /**
   * تحديث حالة الوكيل
   */
  updateStatus(status: AgentStatus): void {
    this.status = status;
    this.updatedAt = new Date();
  }

  /**
   * إضافة قدرة جديدة
   */
  addCapability(capability: AgentCapability): void {
    this.capabilities.push(capability);
    this.updatedAt = new Date();
  }

  /**
   * إزالة قدرة
   */
  removeCapability(capabilityId: string): void {
    this.capabilities = this.capabilities.filter((cap) => cap.id !== capabilityId);
    this.updatedAt = new Date();
  }

  /**
   * تفعيل قدرة
   */
  enableCapability(capabilityId: string): void {
    const capability = this.capabilities.find((cap) => cap.id === capabilityId);
    if (capability) {
      capability.enabled = true;
      this.updatedAt = new Date();
    }
  }

  /**
   * تعطيل قدرة
   */
  disableCapability(capabilityId: string): void {
    const capability = this.capabilities.find((cap) => cap.id === capabilityId);
    if (capability) {
      capability.enabled = false;
      this.updatedAt = new Date();
    }
  }

  /**
   * الحصول على معلومات الوكيل
   */
  getInfo() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      type: this.type,
      status: this.status,
      model: this.model,
      capabilities: this.capabilities,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}
