export interface MemoryEntry {
  id: string;
  type: "fact" | "context" | "preference" | "interaction";
  content: string;
  metadata?: Record<string, unknown>;
  importance: number; // 0-1
  createdAt: Date;
  updatedAt: Date;
  accessCount: number;
  lastAccessed: Date;
}

export interface MemoryQuery {
  query: string;
  limit?: number;
  type?: MemoryEntry["type"];
  minImportance?: number;
}

export interface MemorySearchResult {
  entry: MemoryEntry;
  relevance: number; // 0-1
}

export class LongTermMemory {
  private entries: Map<string, MemoryEntry> = new Map();
  private maxEntries: number = 10000;

  async addEntry(
    type: MemoryEntry["type"],
    content: string,
    importance: number = 0.5,
    metadata?: Record<string, unknown>
  ): Promise<MemoryEntry> {
    const id = `mem-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    const now = new Date();

    const entry: MemoryEntry = {
      id,
      type,
      content,
      metadata,
      importance: Math.min(1, Math.max(0, importance)),
      createdAt: now,
      updatedAt: now,
      accessCount: 0,
      lastAccessed: now,
    };

    this.entries.set(id, entry);

    // حذف أقل الإدخالات أهمية إذا تجاوزنا الحد الأقصى
    if (this.entries.size > this.maxEntries) {
      this.pruneMemory();
    }

    return entry;
  }

  async updateEntry(id: string, updates: Partial<MemoryEntry>): Promise<MemoryEntry | null> {
    const entry = this.entries.get(id);
    if (!entry) return null;

    Object.assign(entry, updates, {
      updatedAt: new Date(),
    });

    return entry;
  }

  async getEntry(id: string): Promise<MemoryEntry | null> {
    const entry = this.entries.get(id);
    if (entry) {
      entry.accessCount++;
      entry.lastAccessed = new Date();
    }
    return entry || null;
  }

  async deleteEntry(id: string): Promise<boolean> {
    return this.entries.delete(id);
  }

  async search(query: MemoryQuery): Promise<MemorySearchResult[]> {
    const results: MemorySearchResult[] = [];
    const queryLower = query.query.toLowerCase();

    for (const entry of this.entries.values()) {
      // تصفية حسب النوع
      if (query.type && entry.type !== query.type) continue;

      // تصفية حسب الأهمية
      if (query.minImportance && entry.importance < query.minImportance) continue;

      // حساب الصلة
      const relevance = this.calculateRelevance(queryLower, entry.content.toLowerCase());
      if (relevance > 0) {
        results.push({ entry, relevance });
      }
    }

    // ترتيب حسب الصلة والأهمية
    results.sort((a, b) => {
      const scoreA = a.relevance * 0.7 + a.entry.importance * 0.3;
      const scoreB = b.relevance * 0.7 + b.entry.importance * 0.3;
      return scoreB - scoreA;
    });

    // تحديد الحد الأقصى للنتائج
    return results.slice(0, query.limit || 10);
  }

  private calculateRelevance(query: string, content: string): number {
    const queryWords = query.split(/\s+/);
    let matches = 0;

    for (const word of queryWords) {
      if (word.length > 2 && content.includes(word)) {
        matches++;
      }
    }

    return matches > 0 ? Math.min(1, matches / queryWords.length) : 0;
  }

  async getContext(conversationId: string, limit: number = 5): Promise<MemoryEntry[]> {
    const results = await this.search({
      query: conversationId,
      limit,
      type: "context",
    });

    return results.map((r) => r.entry);
  }

  async addInteraction(
    conversationId: string,
    userInput: string,
    agentOutput: string,
    importance: number = 0.7
  ): Promise<MemoryEntry> {
    return this.addEntry(
      "interaction",
      `User: ${userInput}\nAgent: ${agentOutput}`,
      importance,
      {
        conversationId,
        userInput,
        agentOutput,
      }
    );
  }

  async addPreference(key: string, value: string, importance: number = 0.8): Promise<MemoryEntry> {
    return this.addEntry("preference", `${key}: ${value}`, importance, {
      key,
      value,
    });
  }

  async addFact(fact: string, importance: number = 0.6): Promise<MemoryEntry> {
    return this.addEntry("fact", fact, importance);
  }

  private pruneMemory(): void {
    // حذف 10% من أقل الإدخالات استخداماً وأهمية
    const entriesToDelete = Math.floor(this.maxEntries * 0.1);
    const sortedEntries = Array.from(this.entries.values()).sort((a, b) => {
      const scoreA = a.importance * a.accessCount;
      const scoreB = b.importance * b.accessCount;
      return scoreA - scoreB;
    });

    for (let i = 0; i < entriesToDelete; i++) {
      this.entries.delete(sortedEntries[i].id);
    }
  }

  async getAllEntries(): Promise<MemoryEntry[]> {
    return Array.from(this.entries.values());
  }

  async getEntriesByType(type: MemoryEntry["type"]): Promise<MemoryEntry[]> {
    return Array.from(this.entries.values()).filter((e) => e.type === type);
  }

  async clear(): Promise<void> {
    this.entries.clear();
  }

  getStats() {
    const entries = Array.from(this.entries.values());
    return {
      totalEntries: entries.length,
      byType: {
        fact: entries.filter((e) => e.type === "fact").length,
        context: entries.filter((e) => e.type === "context").length,
        preference: entries.filter((e) => e.type === "preference").length,
        interaction: entries.filter((e) => e.type === "interaction").length,
      },
      averageImportance: entries.length > 0 ? entries.reduce((sum, e) => sum + e.importance, 0) / entries.length : 0,
      totalAccesses: entries.reduce((sum, e) => sum + e.accessCount, 0),
      memoryUsage: entries.length / this.maxEntries,
    };
  }

  setMaxEntries(max: number): void {
    this.maxEntries = max;
    if (this.entries.size > max) {
      this.pruneMemory();
    }
  }
}
