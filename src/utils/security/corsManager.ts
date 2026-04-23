
interface CORSPolicy {
  allowedOrigins: string[];
  allowedMethods: string[];
  allowedHeaders: string[];
  exposedHeaders: string[];
  maxAge: number;
  credentials: boolean;
}

class CORSManager {
  private static instance: CORSManager;
  private readonly isDevelopment = import.meta.env.DEV;

  private readonly policy: CORSPolicy = {
    allowedOrigins: this.isDevelopment 
      ? ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173']
      : [
          'https://workcentral.io',
          'https://www.workcentral.io',
          'https://workcentral.app',
          'https://www.workcentral.app'
        ],
    allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
      'Origin',
      'X-CSRF-Token'
    ],
    exposedHeaders: ['X-Total-Count', 'X-Rate-Limit-Remaining'],
    maxAge: 86400, // 24 hours
    credentials: true
  };

  private constructor() {}

  public static getInstance(): CORSManager {
    if (!CORSManager.instance) {
      CORSManager.instance = new CORSManager();
    }
    return CORSManager.instance;
  }

  public validateOrigin(origin: string): boolean {
    if (this.isDevelopment) {
      // More permissive in development
      return this.policy.allowedOrigins.some(allowed => 
        origin.startsWith(allowed) || 
        allowed === '*' ||
        origin.includes('localhost') ||
        origin.includes('127.0.0.1')
      );
    }

    return this.policy.allowedOrigins.includes(origin);
  }

  public getCORSHeaders(requestOrigin?: string): Record<string, string> {
    const headers: Record<string, string> = {};

    // Set Access-Control-Allow-Origin
    if (requestOrigin && this.validateOrigin(requestOrigin)) {
      headers['Access-Control-Allow-Origin'] = requestOrigin;
    } else if (this.isDevelopment) {
      headers['Access-Control-Allow-Origin'] = '*';
    }

    // Set other CORS headers
    headers['Access-Control-Allow-Methods'] = this.policy.allowedMethods.join(', ');
    headers['Access-Control-Allow-Headers'] = this.policy.allowedHeaders.join(', ');
    headers['Access-Control-Expose-Headers'] = this.policy.exposedHeaders.join(', ');
    headers['Access-Control-Max-Age'] = this.policy.maxAge.toString();

    if (this.policy.credentials) {
      headers['Access-Control-Allow-Credentials'] = 'true';
    }

    return headers;
  }

  public addAllowedOrigin(origin: string): void {
    if (!this.policy.allowedOrigins.includes(origin)) {
      this.policy.allowedOrigins.push(origin);
    }
  }

  public removeAllowedOrigin(origin: string): void {
    const index = this.policy.allowedOrigins.indexOf(origin);
    if (index > -1) {
      this.policy.allowedOrigins.splice(index, 1);
    }
  }

  public getPolicy(): CORSPolicy {
    return { ...this.policy };
  }

  public validateRequest(request: {
    origin?: string;
    method?: string;
    headers?: Record<string, string>;
  }): { allowed: boolean; reason?: string } {
    // Check origin
    if (request.origin && !this.validateOrigin(request.origin)) {
      return { allowed: false, reason: 'Origin not allowed' };
    }

    // Check method
    if (request.method && !this.policy.allowedMethods.includes(request.method.toUpperCase())) {
      return { allowed: false, reason: 'Method not allowed' };
    }

    // Check headers for preflight requests
    if (request.headers && request.method?.toUpperCase() === 'OPTIONS') {
      const requestedHeaders = request.headers['Access-Control-Request-Headers'];
      if (requestedHeaders) {
        const headers = requestedHeaders.split(',').map(h => h.trim());
        const disallowedHeaders = headers.filter(h => !this.policy.allowedHeaders.includes(h));
        if (disallowedHeaders.length > 0) {
          return { allowed: false, reason: `Headers not allowed: ${disallowedHeaders.join(', ')}` };
        }
      }
    }

    return { allowed: true };
  }
}

export const corsManager = CORSManager.getInstance();
