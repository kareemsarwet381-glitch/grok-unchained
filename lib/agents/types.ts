/**
 * أنواع وواجهات نظام الوكلاء
 * Agents System Types and Interfaces
 */

/**
 * حالات الوكيل المختلفة
 */
export enum AgentStatus {
  IDLE = "idle",           // خامل
  THINKING = "thinking",   // يفكر
  EXECUTING = "executing", // ينفذ
  ERROR = "error",         // خطأ
  OFFLINE = "offline",     // غير متصل
}

/**
 * أنواع الوكلاء المختلفة
 */
export enum AgentType {
  GENERAL = "general",           // وكيل عام
  RESEARCH = "research",         // وكيل بحث
  CODING = "coding",             // وكيل برمجة
  ANALYSIS = "analysis",         // وكيل تحليل
  CREATIVE = "creative",         // وكيل إبداعي
  TRANSLATOR = "translator",     // وكيل ترجمة
  CUSTOM = "custom",             // وكيل مخصص
  UNRESTRICTED = "unrestricted", // وكيل بدون قيود
}

/**
 * واجهة المهارة (Capability)
 */
export interface AgentCapability {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  parameters?: Record<string, unknown>;
}

/**
 * واجهة الوكيل الأساسية
 */
export interface Agent {
  id: string;
  name: string;
  description: string;
  type: AgentType;
  status: AgentStatus;
  model: string; // اسم النموذج (ollama, llama, mistral, etc)
  capabilities: AgentCapability[];
  systemPrompt: string;
  temperature: number; // 0.0 - 1.0
  maxTokens: number;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, unknown>;
}

/**
 * واجهة الرسالة في المحادثة
 */
export interface Message {
  id: string;
  agentId: string;
  role: "user" | "agent" | "system";
  content: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
  attachments?: MessageAttachment[];
}

export interface MessageAttachment {
  id: string;
  type: "image" | "file" | "link";
  url: string;
  name?: string;
  size?: number;
}

/**
 * واجهة المحادثة
 */
export interface Conversation {
  id: string;
  agentId: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, unknown>;
  isFavorite?: boolean;
  tags?: string[];
}

/**
 * واجهة طلب المعالجة
 */
export interface ProcessRequest {
  id: string;
  agentId: string;
  input: string;
  context?: Record<string, unknown>;
  priority: "low" | "normal" | "high";
  timeout?: number;
}

/**
 * واجهة نتيجة المعالجة
 */
export interface ProcessResult {
  id: string;
  requestId: string;
  agentId: string;
  output?: string;
  status: "success" | "error" | "timeout";
  error?: string;
  executionTime: number;
  metadata?: Record<string, unknown>;
}

/**
 * واجهة إعدادات الوكيل
 */
export interface AgentConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  capabilities: AgentCapability[];
  timeout?: number;
  allowSystemCommands?: boolean;
  allowFileAccess?: boolean;
  allowWebAccess?: boolean;
}

/**
 * واجهة تحديث الوكيل
 */
export interface AgentUpdate {
  name?: string;
  description?: string;
  status?: AgentStatus;
  config?: Partial<AgentConfig>;
  metadata?: Record<string, unknown>;
  capabilities?: AgentCapability[];
}

/**
 * واجهة استجابة الوكيل
 */
export interface AgentResponse extends ProcessResult {
  id: string;
  requestId: string;
  output?: string;
  metadata?: {
    processingTime?: number;
    model?: string;
    temperature?: number;
    tokens?: {
      input?: number;
      output?: number;
    };
  };
}

export type AgentRequest = ProcessRequest;

/**
 * واجهة إحصائيات الوكيل
 */
export interface AgentStats {
  agentId: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageExecutionTime: number;
  lastUsed: Date;
  uptime: number;
}


