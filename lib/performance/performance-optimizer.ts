import AsyncStorage from "@react-native-async-storage/async-storage";

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export interface PerformanceMetrics {
  memoryUsage: number;
  cacheHits: number;
  cacheMisses: number;
  averageResponseTime: number;
  totalRequests: number;
}

export class PerformanceOptimizer {
  private cacheMap: Map<string, CacheEntry<unknown>> = new Map();
  private metrics: PerformanceMetrics = {
    memoryUsage: 0,
    cacheHits: 0,
    cacheMisses: 0,
    averageResponseTime: 0,
    totalRequests: 0,
  };
  private requestTimes: number[] = [];
  private maxCacheSize: number = 50;
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor(maxCacheSizeMB: number = 50) {
    this.maxCacheSize = maxCacheSizeMB;
    this.startCleanup();
  }

  async cache<T>(key: string, data: T, ttlMs: number = 5 * 60 * 1000): Promise<void> {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttlMs,
    };

    this.cacheMap.set(key, entry);

    if (ttlMs > 60 * 60 * 1000) {
      try {
        await AsyncStorage.setItem(`cache_${key}`, JSON.stringify(entry));
      } catch (error) {
        console.warn("Failed to persist cache:", error);
      }
    }

    this.checkMemoryUsage();
  }

  async get<T>(key: string): Promise<T | null> {
    let entry = this.cacheMap.get(key) as CacheEntry<T> | undefined;

    if (!entry) {
      try {
        const stored = await AsyncStorage.getItem(`cache_${key}`);
        if (stored) {
          entry = JSON.parse(stored);
          this.cacheMap.set(key, entry as CacheEntry<unknown>);
        }
      } catch (error) {
        console.warn("Failed to retrieve cache:", error);
      }
    }

    if (!entry) {
      this.metrics.cacheMisses++;
      return null;
    }

    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cacheMap.delete(key);
      try {
        await AsyncStorage.removeItem(`cache_${key}`);
      } catch (error) {
        console.warn("Failed to remove expired cache:", error);
      }
      this.metrics.cacheMisses++;
      return null;
    }

    this.metrics.cacheHits++;
    return entry.data as T;
  }

  async measure<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const startTime = performance.now();

    try {
      const result = await fn();
      const endTime = performance.now();
      const duration = endTime - startTime;

      this.recordMetric(duration);
      console.log(`[Performance] ${name}: ${duration.toFixed(2)}ms`);

      return result;
    } catch (error) {
      const endTime = performance.now();
      const duration = endTime - startTime;
      this.recordMetric(duration);

      throw error;
    }
  }

  private recordMetric(duration: number): void {
    this.requestTimes.push(duration);
    this.metrics.totalRequests++;

    if (this.requestTimes.length > 100) {
      this.requestTimes.shift();
    }

    this.metrics.averageResponseTime =
      this.requestTimes.reduce((a, b) => a + b, 0) / this.requestTimes.length;
  }

  private checkMemoryUsage(): void {
    let totalSize = 0;

    for (const [, entry] of this.cacheMap) {
      totalSize += JSON.stringify(entry).length;
    }

    this.metrics.memoryUsage = totalSize / (1024 * 1024);

    if (this.metrics.memoryUsage > this.maxCacheSize) {
      this.evictOldestEntries();
    }
  }

  private evictOldestEntries(): void {
    const entries = Array.from(this.cacheMap.entries());
    entries.sort((a, b) => {
      const timeA = (a[1] as CacheEntry<unknown>).timestamp;
      const timeB = (b[1] as CacheEntry<unknown>).timestamp;
      return timeA - timeB;
    });

    const toDelete = Math.ceil(entries.length * 0.25);
    for (let i = 0; i < toDelete; i++) {
      this.cacheMap.delete(entries[i][0]);
    }
  }

  private startCleanup(): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      const keysToDelete: string[] = [];

      for (const [key, entry] of this.cacheMap) {
        const cacheEntry = entry as CacheEntry<unknown>;
        if (now - cacheEntry.timestamp > cacheEntry.ttl) {
          keysToDelete.push(key);
        }
      }

      for (const key of keysToDelete) {
        this.cacheMap.delete(key);
      }

      if (keysToDelete.length > 0) {
        console.log(`[Performance] Cleaned up ${keysToDelete.length} expired cache entries`);
      }
    }, 60 * 1000);
  }

  createSearchIndex<T extends Record<string, unknown>>(
    items: T[],
    fields: (keyof T)[]
  ): Map<string, T[]> {
    const index = new Map<string, T[]>();

    for (const item of items) {
      for (const field of fields) {
        const value = String(item[field]).toLowerCase();
        const words = value.split(/\s+/);

        for (const word of words) {
          if (!index.has(word)) {
            index.set(word, []);
          }
          index.get(word)!.push(item);
        }
      }
    }

    return index;
  }

  fastSearch<T>(index: Map<string, T[]>, query: string): T[] {
    const words = query.toLowerCase().split(/\s+/);
    const results: T[] = [];
    const seen = new Set<T>();

    for (const word of words) {
      const matches = index.get(word) || [];
      for (const match of matches) {
        if (!seen.has(match)) {
          seen.add(match);
          results.push(match);
        }
      }
    }

    return results;
  }

  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  resetMetrics(): void {
    this.metrics = {
      memoryUsage: 0,
      cacheHits: 0,
      cacheMisses: 0,
      averageResponseTime: 0,
      totalRequests: 0,
    };
    this.requestTimes = [];
  }

  async clearCache(): Promise<void> {
    this.cacheMap.clear();

    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter((k) => k.startsWith("cache_"));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.warn("Failed to clear cache:", error);
    }
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  getCacheHitRate(): number {
    const total = this.metrics.cacheHits + this.metrics.cacheMisses;
    return total === 0 ? 0 : (this.metrics.cacheHits / total) * 100;
  }

  getStats() {
    return {
      metrics: this.getMetrics(),
      cacheHitRate: this.getCacheHitRate(),
      cacheSize: this.cacheMap.size,
      slowestRequest: Math.max(...this.requestTimes, 0),
      fastestRequest: Math.min(...this.requestTimes, 0),
    };
  }
}
