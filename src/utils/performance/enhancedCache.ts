
import { memoryCache } from '@/utils/cache/cacheUtils';

interface CacheStrategy {
  ttl: number;
  maxSize?: number;
  onEvict?: (key: string, value: any) => void;
}

class EnhancedCacheManager {
  private strategies: Map<string, CacheStrategy> = new Map();
  private usage: Map<string, { hits: number; lastAccess: number }> = new Map();

  setStrategy(namespace: string, strategy: CacheStrategy) {
    this.strategies.set(namespace, strategy);
  }

  set<T>(namespace: string, key: string, value: T): void {
    const fullKey = `${namespace}:${key}`;
    const strategy = this.strategies.get(namespace) || { ttl: 300 };
    
    memoryCache.set(fullKey, value, strategy.ttl);
    
    // Track usage
    this.usage.set(fullKey, { hits: 0, lastAccess: Date.now() });
  }

  get<T>(namespace: string, key: string): T | null {
    const fullKey = `${namespace}:${key}`;
    const value = memoryCache.get<T>(fullKey);
    
    if (value !== null) {
      // Update usage stats
      const usage = this.usage.get(fullKey) || { hits: 0, lastAccess: Date.now() };
      usage.hits++;
      usage.lastAccess = Date.now();
      this.usage.set(fullKey, usage);
    }
    
    return value;
  }

  // Intelligent prefetching
  prefetch<T>(namespace: string, key: string, factory: () => Promise<T>): void {
    const fullKey = `${namespace}:${key}`;
    
    if (memoryCache.get(fullKey) === null) {
      factory().then(value => {
        this.set(namespace, key, value);
      }).catch(error => {
        console.warn(`[Cache] Prefetch failed for ${fullKey}:`, error);
      });
    }
  }

  // Cache warm-up for critical data
  warmUp(warmupConfig: Array<{ namespace: string; key: string; factory: () => Promise<any> }>) {
    warmupConfig.forEach(({ namespace, key, factory }) => {
      this.prefetch(namespace, key, factory);
    });
  }

  // Get cache statistics
  getStats(namespace?: string) {
    const allUsage = Array.from(this.usage.entries());
    const filteredUsage = namespace 
      ? allUsage.filter(([key]) => key.startsWith(`${namespace}:`))
      : allUsage;
    
    return {
      totalEntries: filteredUsage.length,
      totalHits: filteredUsage.reduce((sum, [, usage]) => sum + usage.hits, 0),
      hitRate: filteredUsage.length > 0 
        ? filteredUsage.reduce((sum, [, usage]) => sum + usage.hits, 0) / filteredUsage.length 
        : 0,
      entries: filteredUsage.map(([key, usage]) => ({
        key: namespace ? key.replace(`${namespace}:`, '') : key,
        ...usage
      }))
    };
  }

  // Clean up based on usage patterns
  cleanup() {
    const now = Date.now();
    const staleThreshold = 10 * 60 * 1000; // 10 minutes
    
    Array.from(this.usage.entries()).forEach(([key, usage]) => {
      if (now - usage.lastAccess > staleThreshold && usage.hits < 2) {
        memoryCache.delete(key);
        this.usage.delete(key);
      }
    });
  }
}

export const enhancedCache = new EnhancedCacheManager();

// Set up default strategies
enhancedCache.setStrategy('api', { ttl: 300 }); // 5 minutes
enhancedCache.setStrategy('user', { ttl: 600 }); // 10 minutes
enhancedCache.setStrategy('analytics', { ttl: 120 }); // 2 minutes
enhancedCache.setStrategy('static', { ttl: 3600 }); // 1 hour

// Auto cleanup every 5 minutes
setInterval(() => {
  enhancedCache.cleanup();
}, 5 * 60 * 1000);
