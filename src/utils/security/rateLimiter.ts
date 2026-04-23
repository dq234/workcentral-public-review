
interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  keyGenerator?: (identifier: string) => string;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

class RateLimiter {
  private static instance: RateLimiter;
  private cache = new Map<string, RateLimitEntry>();
  private cleanupInterval: NodeJS.Timeout;

  private constructor() {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60000);
  }

  public static getInstance(): RateLimiter {
    if (!RateLimiter.instance) {
      RateLimiter.instance = new RateLimiter();
    }
    return RateLimiter.instance;
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.resetTime) {
        this.cache.delete(key);
      }
    }
  }

  public checkLimit(identifier: string, config: RateLimitConfig): {
    allowed: boolean;
    remaining: number;
    resetTime: number;
  } {
    const key = config.keyGenerator ? config.keyGenerator(identifier) : identifier;
    const now = Date.now();
    const resetTime = now + config.windowMs;

    let entry = this.cache.get(key);

    // Create new entry or reset if window expired
    if (!entry || now > entry.resetTime) {
      entry = {
        count: 1,
        resetTime
      };
      this.cache.set(key, entry);
      
      return {
        allowed: true,
        remaining: config.maxRequests - 1,
        resetTime
      };
    }

    // Increment counter
    entry.count++;

    const allowed = entry.count <= config.maxRequests;
    const remaining = Math.max(0, config.maxRequests - entry.count);

    return {
      allowed,
      remaining,
      resetTime: entry.resetTime
    };
  }

  public reset(identifier: string, config?: RateLimitConfig): void {
    const key = config?.keyGenerator ? config.keyGenerator(identifier) : identifier;
    this.cache.delete(key);
  }

  public destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.cache.clear();
  }
}

export const rateLimiter = RateLimiter.getInstance();

// Predefined rate limit configurations
export const RATE_LIMITS = {
  CHAT_MESSAGES: {
    maxRequests: 60,
    windowMs: 60000, // 1 minute
    keyGenerator: (userId: string) => `chat_messages_${userId}`
  },
  FILE_UPLOADS: {
    maxRequests: 10,
    windowMs: 60000, // 1 minute
    keyGenerator: (userId: string) => `file_uploads_${userId}`
  },
  AI_REQUESTS: {
    maxRequests: 30,
    windowMs: 60000, // 1 minute
    keyGenerator: (userId: string) => `ai_requests_${userId}`
  },
  AUTHENTICATION: {
    maxRequests: 5,
    windowMs: 300000, // 5 minutes
    keyGenerator: (ip: string) => `auth_attempts_${ip}`
  }
};
