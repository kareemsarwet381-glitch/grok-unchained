/**
 * أنواع وواجهات نظام سير العمل
 * Workflow System Types and Interfaces
 */

/**
 * حالات سير العمل
 */
export enum WorkflowStatus {
  DRAFT = "draft",           // مسودة
  ACTIVE = "active",         // نشط
  PAUSED = "paused",         // موقوف
  COMPLETED = "completed",   // مكتمل
  FAILED = "failed",         // فشل
  ARCHIVED = "archived",     // مؤرشف
}

/**
 * أنواع الخطوات في سير العمل
 */
export enum StepType {
  AGENT = "agent",           // خطوة وكيل
  CONDITION = "condition",   // شرط
  LOOP = "loop",             // حلقة
  MERGE = "merge",           // دمج
  SPLIT = "split",           // تقسيم
  DELAY = "delay",           // تأخير
  WEBHOOK = "webhook",       // خطاف ويب
}

/**
 * واجهة الربط بين الخطوات
 */
export interface WorkflowConnection {
  id: string;
  fromStepId: string;
  toStepId: string;
  condition?: string; // شرط اختياري
  label?: string;
}

/**
 * واجهة خطوة الوكيل
 */
export interface AgentStep {
  id: string;
  type: StepType.AGENT;
  agentId: string;
  input: string; // قالب الإدخال
  output?: string; // متغير الإخراج
  timeout?: number;
  retryCount?: number;
}

/**
 * واجهة خطوة الشرط
 */
export interface ConditionStep {
  id: string;
  type: StepType.CONDITION;
  condition: string; // تعبير الشرط
  trueBranch: string; // معرف الخطوة عند الصحة
  falseBranch: string; // معرف الخطوة عند الخطأ
}

/**
 * واجهة خطوة الحلقة
 */
export interface LoopStep {
  id: string;
  type: StepType.LOOP;
  items: string; // متغير القائمة
  itemVariable: string; // اسم متغير العنصر الحالي
  bodyStepId: string; // معرف خطوة الجسم
}

/**
 * واجهة خطوة التأخير
 */
export interface DelayStep {
  id: string;
  type: StepType.DELAY;
  duration: number; // بالثواني
}

/**
 * اتحاد أنواع الخطوات
 */
export type WorkflowStep = AgentStep | ConditionStep | LoopStep | DelayStep;

/**
 * واجهة سير العمل
 */
export interface Workflow {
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
}

/**
 * واجهة تنفيذ سير العمل
 */
export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: "running" | "completed" | "failed" | "paused";
  currentStepId: string;
  variables: Record<string, unknown>;
  results: Map<string, unknown>;
  startTime: Date;
  endTime?: Date;
  error?: string;
}

/**
 * واجهة سجل خطوة التنفيذ
 */
export interface StepExecutionLog {
  stepId: string;
  stepName: string;
  status: "pending" | "running" | "completed" | "failed";
  input?: unknown;
  output?: unknown;
  error?: string;
  startTime: Date;
  endTime?: Date;
  duration?: number; // بالميلي ثانية
}

/**
 * واجهة سجل التنفيذ الكامل
 */
export interface ExecutionLog {
  executionId: string;
  workflowId: string;
  startTime: Date;
  endTime?: Date;
  status: "running" | "completed" | "failed";
  steps: StepExecutionLog[];
  variables: Record<string, unknown>;
  error?: string;
}

/**
 * واجهة تحديث سير العمل
 */
export interface WorkflowUpdate {
  name?: string;
  description?: string;
  status?: WorkflowStatus;
  steps?: WorkflowStep[];
  connections?: WorkflowConnection[];
  variables?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

/**
 * واجهة قالب سير العمل
 */
export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  steps: WorkflowStep[];
  connections: WorkflowConnection[];
  variables: Record<string, unknown>;
  createdAt: Date;
}

/**
 * واجهة نتيجة التحقق من سير العمل
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
