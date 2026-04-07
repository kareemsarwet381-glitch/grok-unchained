/**
 * مدير الوكلاء
 * Agent Manager
 */

import { BaseAgent } from "./agent";
import { Agent, AgentType, AgentStatus, ProcessRequest, ProcessResult, AgentStats } from "./types";

export class AgentManager {
  private agents: Map<string, BaseAgent> = new Map();
  private stats: Map<string, AgentStats> = new Map();

  /**
   * تسجيل وكيل جديد
   */
  registerAgent(agent: BaseAgent): void {
    this.agents.set(agent.id, agent);
    this.stats.set(agent.id, {
      agentId: agent.id,
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageExecutionTime: 0,
      lastUsed: new Date(),
      uptime: 100,
    });
  }

  /**
   * الحصول على وكيل بواسطة المعرف
   */
  getAgent(agentId: string): BaseAgent | undefined {
    return this.agents.get(agentId);
  }

  /**
   * الحصول على جميع الوكلاء
   */
  getAllAgents(): BaseAgent[] {
    return Array.from(this.agents.values());
  }

  /**
   * الحصول على الوكلاء حسب النوع
   */
  getAgentsByType(type: AgentType): BaseAgent[] {
    return Array.from(this.agents.values()).filter((agent) => agent.type === type);
  }

  /**
   * الحصول على الوكلاء النشطين
   */
  getActiveAgents(): BaseAgent[] {
    return Array.from(this.agents.values()).filter((agent) => agent.status !== AgentStatus.OFFLINE);
  }

  /**
   * حذف وكيل
   */
  removeAgent(agentId: string): boolean {
    this.stats.delete(agentId);
    return this.agents.delete(agentId);
  }

  /**
   * معالجة طلب بواسطة وكيل
   */
  async processRequest(agentId: string, request: ProcessRequest): Promise<ProcessResult> {
    const agent = this.agents.get(agentId);
    if (!agent) {
      throw new Error(`Agent with ID ${agentId} not found`);
    }

    const result = await agent.process(request);

    // تحديث الإحصائيات
    this.updateStats(agentId, result);

    return result;
  }

  /**
   * معالجة طلب بواسطة أول وكيل متاح من نوع معين
   */
  async processRequestByType(type: AgentType, request: ProcessRequest): Promise<ProcessResult> {
    const agents = this.getAgentsByType(type);
    if (agents.length === 0) {
      throw new Error(`No agents of type ${type} found`);
    }

    // اختيار الوكيل الأقل استخداماً
    let selectedAgent = agents[0];
    let minRequests = this.stats.get(selectedAgent.id)?.totalRequests ?? 0;

    for (const agent of agents) {
      const agentStats = this.stats.get(agent.id);
      if (agentStats && agentStats.totalRequests < minRequests) {
        selectedAgent = agent;
        minRequests = agentStats.totalRequests;
      }
    }

    return this.processRequest(selectedAgent.id, request);
  }

  /**
   * تحديث الإحصائيات
   */
  private updateStats(agentId: string, result: ProcessResult): void {
    const stats = this.stats.get(agentId);
    if (!stats) return;

    stats.totalRequests++;
    stats.lastUsed = new Date();

    if (result.status === "success") {
      stats.successfulRequests++;
    } else {
      stats.failedRequests++;
    }

    // تحديث متوسط وقت التنفيذ
    const totalTime = stats.averageExecutionTime * (stats.totalRequests - 1) + result.executionTime;
    stats.averageExecutionTime = totalTime / stats.totalRequests;

    // تحديث نسبة التشغيل
    stats.uptime = (stats.successfulRequests / stats.totalRequests) * 100;
  }

  /**
   * الحصول على إحصائيات وكيل
   */
  getStats(agentId: string): AgentStats | undefined {
    return this.stats.get(agentId);
  }

  /**
   * الحصول على جميع الإحصائيات
   */
  getAllStats(): AgentStats[] {
    return Array.from(this.stats.values());
  }

  /**
   * إعادة تعيين الإحصائيات
   */
  resetStats(agentId: string): void {
    const stats = this.stats.get(agentId);
    if (stats) {
      stats.totalRequests = 0;
      stats.successfulRequests = 0;
      stats.failedRequests = 0;
      stats.averageExecutionTime = 0;
      stats.uptime = 100;
    }
  }

  /**
   * البحث عن وكلاء بالاسم
   */
  searchAgents(query: string): BaseAgent[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.agents.values()).filter(
      (agent) =>
        agent.name.toLowerCase().includes(lowerQuery) || agent.description.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * الحصول على عدد الوكلاء
   */
  getAgentCount(): number {
    return this.agents.size;
  }

  /**
   * الحصول على عدد الوكلاء النشطين
   */
  getActiveAgentCount(): number {
    return this.getActiveAgents().length;
  }

  /**
   * إعادة تعيين جميع الوكلاء
   */
  clear(): void {
    this.agents.clear();
    this.stats.clear();
  }

  /**
   * تصدير حالة المدير
   */
  exportState() {
    return {
      agents: Array.from(this.agents.values()).map((agent) => agent.getInfo()),
      stats: Array.from(this.stats.values()),
      timestamp: new Date(),
    };
  }
}
