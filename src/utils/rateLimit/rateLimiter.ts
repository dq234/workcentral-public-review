
/**
 * Simple rate limiter implementation using the token bucket algorithm
 */
interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

interface RateLimitOptions {
  maxTokens: number;  // Maximum number of tokens in the bucket
  refillRate: number; // Tokens added per second
  errorMessage?: string; // Custom error message
}

class RateLimiter {
  private buckets: Map<string, TokenBucket> = new Map();
  private options: RateLimitOptions;
  
  constructor(options: RateLimitOptions) {
    this.options = {
      maxTokens: options.maxTokens || 60,
      refillRate: options.refillRate || 1,
      errorMessage: options.errorMessage || 'Rate limit exceeded. Please try again later.'
    };
  }
  
  /**
   * Check if a request should be allowed based on rate limits
   * @param key Identifier for the rate limit bucket (e.g. user ID, IP address)
   * @param cost Number of tokens to consume (default: 1)
   * @returns Object indicating if request is allowed and remaining tokens
   */
  checkLimit(key: string, cost: number = 1): { allowed: boolean; remaining: number; resetInSeconds: number } {
    // If bucket doesn't exist, create it
    if (!this.buckets.has(key)) {
      this.buckets.set(key, {
        tokens: this.options.maxTokens,
        lastRefill: Date.now()
      });
    }
    
    const bucket = this.buckets.get(key)!;
    const now = Date.now();
    const timePassed = (now - bucket.lastRefill) / 1000; // Time passed in seconds
    
    // Refill tokens based on time passed
    let newTokens = bucket.tokens + (timePassed * this.options.refillRate);
    newTokens = Math.min(newTokens, this.options.maxTokens);
    
    // Calculate time until next token is available (if currently at limit)
    const resetInSeconds = newTokens < cost 
      ? (cost - newTokens) / this.options.refillRate 
      : 0;
    
    // Check if we have enough tokens
    const allowed = newTokens >= cost;
    
    // Update bucket only if we're allowing the request
    if (allowed) {
      this.buckets.set(key, {
        tokens: newTokens - cost,
        lastRefill: now
      });
    } else {
      // Just update the token count and last refill time without consuming
      this.buckets.set(key, {
        tokens: newTokens,
        lastRefill: now
      });
    }
    
    return {
      allowed,
      remaining: Math.floor(allowed ? newTokens - cost : newTokens),
      resetInSeconds: Math.ceil(resetInSeconds)
    };
  }
  
  /**
   * Reset rate limit for a specific key
   * @param key The key to reset
   */
  resetLimit(key: string): void {
    this.buckets.delete(key);
  }
}

// Create singleton instances for different use cases
export const apiRateLimiter = new RateLimiter({
  maxTokens: 60,  // 60 requests
  refillRate: 1,  // per second
  errorMessage: 'API rate limit exceeded. Please try again later.'
});

export const chatRateLimiter = new RateLimiter({
  maxTokens: 10,  // 10 requests
  refillRate: 0.2,  // per second (1 request per 5 seconds)
  errorMessage: 'Message rate limit exceeded. Please slow down.'
});

export const openaiRateLimiter = new RateLimiter({
  maxTokens: 20,  // 20 requests
  refillRate: 0.1,  // per second (1 request per 10 seconds)
  errorMessage: 'OpenAI request rate limit exceeded. Please try again later.'
});
