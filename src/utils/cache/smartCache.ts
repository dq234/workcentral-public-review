
interface CacheConfig {
  ttl: number; // Time to live in milliseconds
  maxSize: number;
  priority: 'high' | 'medium' | 'low';
}

interface CacheItem<T> {
  data: T;
  timestamp: number;
  priority: 'high' | 'medium' | 'low';
  accessCount: number;
  lastAccessed: number;
}

class SmartCache {
  private cache = new Map<string, CacheItem<any>>();
  private configs = new Map<string, CacheConfig>();

  setConfig(namespace: string, config: CacheConfig) {
    this.configs.set(namespace, config);
  }

  set<T>(namespace: string, key: string, data: T): void {
    const fullKey = `${namespace}:${key}`;
    const config = this.configs.get(namespace) || {
      ttl: 300000, // 5 minutes default
      maxSize: 100,
      priority: 'medium'
    };

    // Check if we need to evict items
    this.evictIfNeeded(namespace, config);

    const item: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      priority: config.priority,
      accessCount: 0,
      lastAccessed: Date.now()
    };

    this.cache.set(fullKey, item);
  }

  get<T>(namespace: string, key: string): T | null {
    const fullKey = `${namespace}:${key}`;
    const item = this.cache.get(fullKey);

    if (!item) return null;

    const config = this.configs.get(namespace);
    if (config && Date.now() - item.timestamp > config.ttl) {
      this.cache.delete(fullKey);
      return null;
    }

    // Update access statistics
    item.accessCount++;
    item.lastAccessed = Date.now();

    return item.data;
  }

  private evictIfNeeded(namespace: string, config: CacheConfig) {
    const namespaceKeys = Array.from(this.cache.keys())
      .filter(key => key.startsWith(`${namespace}:`));

    if (namespaceKeys.length >= config.maxSize) {
      // Sort by priority and access patterns
      const sortedKeys = namespaceKeys.sort((a, b) => {
        const itemA = this.cache.get(a)!;
        const itemB = this.cache.get(b)!;

        // Priority first
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        const priorityDiff = priorityOrder[itemB.priority] - priorityOrder[itemA.priority];
        if (priorityDiff !== 0) return priorityDiff;

        // Then by access count and recency
        const scoreA = itemA.accessCount * (1 / (Date.now() - itemA.lastAccessed));
        const scoreB = itemB.accessCount * (1 / (Date.now() - itemB.lastAccessed));
        
        return scoreA - scoreB;
      });

      // Remove the least valuable items
      const itemsToRemove = Math.floor(config.maxSize * 0.2); // Remove 20%
      for (let i = 0; i < itemsToRemove; i++) {
        this.cache.delete(sortedKeys[i]);
      }
    }
  }

  // Prefetch data based on usage patterns
  async prefetch<T>(
    namespace: string, 
    key: string, 
    factory: () => Promise<T>,
    force = false
  ): Promise<void> {
    const existing = this.get<T>(namespace, key);
    
    if (existing && !force) return;

    try {
      const data = await factory();
      this.set(namespace, key, data);
    } catch (error) {
      console.warn(`Prefetch failed for ${namespace}:${key}`, error);
    }
  }

  // Get cache statistics
  getStats(namespace?: string) {
    const keys = namespace 
      ? Array.from(this.cache.keys()).filter(key => key.startsWith(`${namespace}:`))
      : Array.from(this.cache.keys());

    const items = keys.map(key => this.cache.get(key)!);
    
    return {
      size: keys.length,
      totalAccesses: items.reduce((sum, item) => sum + item.accessCount, 0),
      hitRate: items.length > 0 ? items.reduce((sum, item) => sum + item.accessCount, 0) / items.length : 0,
      memoryUsage: JSON.stringify(items).length, // Rough estimate
      oldestItem: Math.min(...items.map(item => item.timestamp)),
      newestItem: Math.max(...items.map(item => item.timestamp))
    };
  }

  clear(namespace?: string) {
    if (namespace) {
      const keysToDelete = Array.from(this.cache.keys())
        .filter(key => key.startsWith(`${namespace}:`));
      keysToDelete.forEach(key => this.cache.delete(key));
    } else {
      this.cache.clear();
    }
  }
}

export const smartCache = new SmartCache();

// Configure default cache settings
smartCache.setConfig('dashboard', { ttl: 300000, maxSize: 50, priority: 'high' });
smartCache.setConfig('analytics', { ttl: 600000, maxSize: 30, priority: 'medium' });
smartCache.setConfig('user', { ttl: 900000, maxSize: 20, priority: 'high' });
smartCache.setConfig('static', { ttl: 1800000, maxSize: 100, priority: 'low' });
