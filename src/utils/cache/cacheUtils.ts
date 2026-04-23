
/**
 * Simple in-memory cache implementation with expiration
 */
interface CacheItem<T> {
  value: T;
  expiry: number;
}

class MemoryCache {
  private cache: Map<string, CacheItem<any>> = new Map();
  
  /**
   * Set an item in the cache with an expiration time
   * @param key Cache key
   * @param value Value to store
   * @param ttlSeconds Time to live in seconds (default: 5 minutes)
   */
  set<T>(key: string, value: T, ttlSeconds: number = 300): void {
    const expiry = Date.now() + (ttlSeconds * 1000);
    this.cache.set(key, { value, expiry });
    
    // Log cache operation for monitoring
    console.log(`[Cache] Set key: ${key}, TTL: ${ttlSeconds}s`);
  }
  
  /**
   * Get an item from the cache
   * @param key Cache key
   * @returns The cached value or null if expired or not found
   */
  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    
    // Return null if item doesn't exist
    if (!item) {
      console.log(`[Cache] Miss: ${key}`);
      return null;
    }
    
    // Return null if item is expired
    if (Date.now() > item.expiry) {
      console.log(`[Cache] Expired: ${key}`);
      this.delete(key);
      return null;
    }
    
    console.log(`[Cache] Hit: ${key}`);
    return item.value as T;
  }
  
  /**
   * Delete an item from the cache
   * @param key Cache key
   */
  delete(key: string): void {
    this.cache.delete(key);
    console.log(`[Cache] Deleted: ${key}`);
  }
  
  /**
   * Clear all items from the cache
   */
  clear(): void {
    this.cache.clear();
    console.log(`[Cache] Cleared all items`);
  }
  
  /**
   * Clean expired cache entries
   */
  cleanExpired(): void {
    const now = Date.now();
    let expiredCount = 0;
    
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiry) {
        this.cache.delete(key);
        expiredCount++;
      }
    }
    
    if (expiredCount > 0) {
      console.log(`[Cache] Cleaned ${expiredCount} expired items`);
    }
  }
  
  /**
   * Get stats about the cache
   */
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

// Create a singleton instance
export const memoryCache = new MemoryCache();

// Clean expired cache items every minute
setInterval(() => {
  memoryCache.cleanExpired();
}, 60000);
