
import { enhancedCache } from '@/utils/performance/enhancedCache';

// Advanced cache management for scalability
class ScalabilityCache {
  private distributedCache: Map<string, any> = new Map();
  private cacheStats: Map<string, { hits: number; misses: number; lastAccess: number }> = new Map();

  // Multi-tier caching strategy
  async get<T>(namespace: string, key: string): Promise<T | null> {
    const fullKey = `${namespace}:${key}`;
    
    // Tier 1: Memory cache (fastest)
    const memoryResult = enhancedCache.get<T>(namespace, key);
    if (memoryResult !== null) {
      this.recordHit(fullKey);
      return memoryResult;
    }

    // Tier 2: Distributed cache
    const distributedResult = this.distributedCache.get(fullKey);
    if (distributedResult) {
      // Promote to memory cache
      enhancedCache.set(namespace, key, distributedResult);
      this.recordHit(fullKey);
      return distributedResult;
    }

    this.recordMiss(fullKey);
    return null;
  }

  async set<T>(namespace: string, key: string, value: T, ttl: number = 300): Promise<void> {
    const fullKey = `${namespace}:${key}`;
    
    // Set in both tiers
    enhancedCache.set(namespace, key, value);
    this.distributedCache.set(fullKey, value);
    
    // Auto-expire from distributed cache
    setTimeout(() => {
      this.distributedCache.delete(fullKey);
    }, ttl * 1000);
  }

  // Cache warming for critical data
  async warmCriticalData(userId: string, workspaceId: string): Promise<void> {
    const criticalKeys = [
      { namespace: 'user', key: userId, factory: () => this.fetchUserData(userId) },
      { namespace: 'workspace', key: workspaceId, factory: () => this.fetchWorkspaceData(workspaceId) },
      { namespace: 'analytics', key: `${workspaceId}:summary`, factory: () => this.fetchAnalyticsSummary(workspaceId) }
    ];

    await Promise.all(
      criticalKeys.map(async ({ namespace, key, factory }) => {
        try {
          const data = await factory();
          await this.set(namespace, key, data, 600); // 10 minutes
        } catch (error) {
          console.warn(`Failed to warm cache for ${namespace}:${key}`, error);
        }
      })
    );
  }

  // Cache statistics for monitoring
  getPerformanceStats() {
    const totalRequests = Array.from(this.cacheStats.values())
      .reduce((sum, stats) => sum + stats.hits + stats.misses, 0);
    
    const totalHits = Array.from(this.cacheStats.values())
      .reduce((sum, stats) => sum + stats.hits, 0);

    return {
      hitRate: totalRequests > 0 ? (totalHits / totalRequests) * 100 : 0,
      totalRequests,
      totalHits,
      cacheSize: this.distributedCache.size,
      topKeys: Array.from(this.cacheStats.entries())
        .sort(([, a], [, b]) => (b.hits + b.misses) - (a.hits + a.misses))
        .slice(0, 10)
    };
  }

  private recordHit(key: string): void {
    const stats = this.cacheStats.get(key) || { hits: 0, misses: 0, lastAccess: Date.now() };
    stats.hits++;
    stats.lastAccess = Date.now();
    this.cacheStats.set(key, stats);
  }

  private recordMiss(key: string): void {
    const stats = this.cacheStats.get(key) || { hits: 0, misses: 0, lastAccess: Date.now() };
    stats.misses++;
    stats.lastAccess = Date.now();
    this.cacheStats.set(key, stats);
  }

  private async fetchUserData(userId: string) {
    // Implementation would fetch from Supabase
    return { id: userId, cached: true };
  }

  private async fetchWorkspaceData(workspaceId: string) {
    // Implementation would fetch from Supabase
    return { id: workspaceId, cached: true };
  }

  private async fetchAnalyticsSummary(workspaceId: string) {
    // Implementation would fetch analytics data
    return { workspaceId, summary: 'cached' };
  }
}

export const scalabilityCache = new ScalabilityCache();
