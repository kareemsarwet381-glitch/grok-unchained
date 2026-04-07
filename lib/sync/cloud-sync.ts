import AsyncStorage from "@react-native-async-storage/async-storage";

export interface SyncConfig {
  enabled: boolean;
  provider: "firebase" | "supabase" | "custom";
  apiKey?: string;
  apiUrl?: string;
  userId?: string;
  encryptionKey?: string;
}

export interface SyncData {
  id: string;
  type: "conversation" | "workflow" | "settings" | "favorite";
  data: unknown;
  timestamp: number;
  version: number;
  hash: string;
}

export interface SyncConflict {
  id: string;
  local: SyncData;
  remote: SyncData;
  resolution: "local" | "remote" | "merge";
}

export class CloudSync {
  private config: SyncConfig;
  private syncQueue: SyncData[] = [];
  private lastSyncTime: number = 0;
  private isSyncing: boolean = false;
  private syncInterval: ReturnType<typeof setInterval> | null = null;
  private conflicts: Map<string, SyncConflict> = new Map();

  constructor(config: SyncConfig) {
    this.config = config;
  }

  /**
   * تهيئة نظام المزامنة
   */
  async initialize(): Promise<void> {
    if (!this.config.enabled) return;

    try {
      // تحميل آخر وقت مزامنة
      const lastSync = await AsyncStorage.getItem("lastSyncTime");
      if (lastSync) {
        this.lastSyncTime = parseInt(lastSync);
      }

      // تحميل قائمة الانتظار
      const queue = await AsyncStorage.getItem("syncQueue");
      if (queue) {
        this.syncQueue = JSON.parse(queue);
      }

      // بدء المزامنة التلقائية
      this.startAutoSync();
    } catch (error) {
      console.error("Failed to initialize cloud sync:", error);
    }
  }

  /**
   * إضافة بيانات إلى قائمة المزامنة
   */
  async addToSync(data: Omit<SyncData, "hash">): Promise<void> {
    const hash = this.calculateHash(data);
    const syncData: SyncData = {
      ...data,
      hash,
    };

    this.syncQueue.push(syncData);
    await this.saveSyncQueue();

    // محاولة المزامنة فوراً إذا كانت متاحة
    if (this.config.enabled && !this.isSyncing) {
      await this.sync();
    }
  }

  /**
   * بدء المزامنة التلقائية
   */
  private startAutoSync(): void {
    // مزامنة كل 5 دقائق
    this.syncInterval = setInterval(async () => {
      if (this.config.enabled && !this.isSyncing) {
        await this.sync();
      }
    }, 5 * 60 * 1000);
  }

  /**
   * إيقاف المزامنة التلقائية
   */
  stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  /**
   * تنفيذ المزامنة
   */
  async sync(): Promise<void> {
    if (!this.config.enabled || this.isSyncing) return;

    this.isSyncing = true;

    try {
      // تحميل البيانات من السحابة
      const remoteData = await this.fetchRemoteData();

      // التحقق من التضارب
      const conflicts = await this.detectConflicts(remoteData);

      if (conflicts.length > 0) {
        // معالجة التضارب
        await this.resolveConflicts(conflicts);
      }

      // دمج البيانات
      await this.mergeData(remoteData);

      // إرسال البيانات المحلية
      await this.uploadLocalData();

      // تحديث وقت المزامنة
      this.lastSyncTime = Date.now();
      await AsyncStorage.setItem("lastSyncTime", this.lastSyncTime.toString());

      // مسح قائمة الانتظار
      this.syncQueue = [];
      await this.saveSyncQueue();
    } catch (error) {
      console.error("Sync failed:", error);
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * جلب البيانات من السحابة
   */
  private async fetchRemoteData(): Promise<SyncData[]> {
    if (!this.config.apiUrl || !this.config.userId) {
      return [];
    }

    try {
      const response = await fetch(`${this.config.apiUrl}/sync/data`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          "X-User-ID": this.config.userId,
          "X-Since": this.lastSyncTime.toString(),
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return data.items || [];
    } catch (error) {
      console.error("Failed to fetch remote data:", error);
      return [];
    }
  }

  /**
   * رفع البيانات المحلية
   */
  private async uploadLocalData(): Promise<void> {
    if (!this.config.apiUrl || !this.config.userId || this.syncQueue.length === 0) {
      return;
    }

    try {
      const response = await fetch(`${this.config.apiUrl}/sync/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          "X-User-ID": this.config.userId,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: this.syncQueue,
          timestamp: Date.now(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      console.error("Failed to upload local data:", error);
    }
  }

  /**
   * الكشف عن التضارب
   */
  private async detectConflicts(remoteData: SyncData[]): Promise<SyncConflict[]> {
    const conflicts: SyncConflict[] = [];

    for (const remote of remoteData) {
      const local = this.syncQueue.find((item) => item.id === remote.id);

      if (local && local.hash !== remote.hash) {
        conflicts.push({
          id: remote.id,
          local,
          remote,
          resolution: "merge",
        });
      }
    }

    return conflicts;
  }

  /**
   * حل التضارب
   */
  private async resolveConflicts(conflicts: SyncConflict[]): Promise<void> {
    for (const conflict of conflicts) {
      // استراتيجية الحل: الأحدث يفوز
      const isLocalNewer = conflict.local.timestamp > conflict.remote.timestamp;
      conflict.resolution = isLocalNewer ? "local" : "remote";

      this.conflicts.set(conflict.id, conflict);
    }
  }

  /**
   * دمج البيانات
   */
  private async mergeData(remoteData: SyncData[]): Promise<void> {
    for (const remote of remoteData) {
      const conflict = this.conflicts.get(remote.id);

      if (conflict && conflict.resolution === "local") {
        // الاحتفاظ بالبيانات المحلية
        continue;
      }

      // حفظ البيانات البعيدة
      await AsyncStorage.setItem(`sync_${remote.id}`, JSON.stringify(remote));
    }
  }

  /**
   * حساب بصمة البيانات
   */
  private calculateHash(data: unknown): string {
    const json = JSON.stringify(data);
    let hash = 0;

    for (let i = 0; i < json.length; i++) {
      const char = json.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // تحويل إلى 32-bit integer
    }

    return Math.abs(hash).toString(16);
  }

  /**
   * حفظ قائمة الانتظار
   */
  private async saveSyncQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem("syncQueue", JSON.stringify(this.syncQueue));
    } catch (error) {
      console.error("Failed to save sync queue:", error);
    }
  }

  /**
   * الحصول على حالة المزامنة
   */
  getStatus() {
    return {
      enabled: this.config.enabled,
      isSyncing: this.isSyncing,
      lastSyncTime: this.lastSyncTime,
      queueSize: this.syncQueue.length,
      conflictCount: this.conflicts.size,
      provider: this.config.provider,
    };
  }

  /**
   * الحصول على التضارب
   */
  getConflicts(): SyncConflict[] {
    return Array.from(this.conflicts.values());
  }

  /**
   * حل تضارب محدد يدوياً
   */
  async resolveConflictManually(id: string, resolution: "local" | "remote"): Promise<void> {
    const conflict = this.conflicts.get(id);
    if (conflict) {
      conflict.resolution = resolution;
      await this.sync();
    }
  }

  /**
   * تفعيل/تعطيل المزامنة
   */
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;

    if (enabled) {
      this.startAutoSync();
    } else {
      this.stopAutoSync();
    }
  }

  /**
   * مسح جميع بيانات المزامنة
   */
  async clear(): Promise<void> {
    this.syncQueue = [];
    this.conflicts.clear();
    this.lastSyncTime = 0;

    await AsyncStorage.removeItem("syncQueue");
    await AsyncStorage.removeItem("lastSyncTime");
  }
}
