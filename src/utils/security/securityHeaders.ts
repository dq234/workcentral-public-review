
interface SecurityHeaderConfig {
  contentSecurityPolicy: string;
  strictTransportSecurity: string;
  xFrameOptions: string;
  xContentTypeOptions: string;
  referrerPolicy: string;
  permissionsPolicy: string;
}

class SecurityHeadersManager {
  private static instance: SecurityHeadersManager;

  private readonly headers: SecurityHeaderConfig = {
    contentSecurityPolicy: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.supabase.co https://*.googleapis.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https://*.supabase.co https://*.googleusercontent.com",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; '),
    strictTransportSecurity: 'max-age=31536000; includeSubDomains; preload',
    xFrameOptions: 'DENY',
    xContentTypeOptions: 'nosniff',
    referrerPolicy: 'strict-origin-when-cross-origin',
    permissionsPolicy: [
      'camera=()',
      'microphone=()',
      'geolocation=()',
      'payment=()',
      'usb=()',
      'magnetometer=()',
      'accelerometer=()',
      'gyroscope=()'
    ].join(', ')
  };

  private constructor() {}

  public static getInstance(): SecurityHeadersManager {
    if (!SecurityHeadersManager.instance) {
      SecurityHeadersManager.instance = new SecurityHeadersManager();
    }
    return SecurityHeadersManager.instance;
  }

  public applySecurityHeaders(): void {
    // Apply meta tags for security headers (client-side implementation)
    this.addMetaTag('Content-Security-Policy', this.headers.contentSecurityPolicy);
    this.addMetaTag('X-Frame-Options', this.headers.xFrameOptions);
    this.addMetaTag('X-Content-Type-Options', this.headers.xContentTypeOptions);
    this.addMetaTag('Referrer-Policy', this.headers.referrerPolicy);
    this.addMetaTag('Permissions-Policy', this.headers.permissionsPolicy);
  }

  private addMetaTag(name: string, content: string): void {
    const existingTag = document.querySelector(`meta[http-equiv="${name}"]`);
    if (existingTag) {
      existingTag.setAttribute('content', content);
    } else {
      const meta = document.createElement('meta');
      meta.setAttribute('http-equiv', name);
      meta.setAttribute('content', content);
      document.head.appendChild(meta);
    }
  }

  public getSecurityHeaders(): SecurityHeaderConfig {
    return { ...this.headers };
  }

  public validateCurrentPageSecurity(): SecurityValidationResult {
    const issues: string[] = [];
    const warnings: string[] = [];

    // Check for mixed content
    if (location.protocol === 'https:' && document.querySelector('script[src^="http:"], link[href^="http:"], img[src^="http:"]')) {
      issues.push('Mixed content detected (HTTP resources on HTTPS page)');
    }

    // Check for inline scripts without nonce
    const inlineScripts = document.querySelectorAll('script:not([src]):not([nonce])');
    if (inlineScripts.length > 0) {
      warnings.push(`${inlineScripts.length} inline scripts without nonce detected`);
    }

    // Check for external scripts from untrusted domains
    const externalScripts = document.querySelectorAll('script[src]');
    externalScripts.forEach(script => {
      const src = script.getAttribute('src') || '';
      if (!this.isTrustedDomain(src)) {
        warnings.push(`External script from untrusted domain: ${src}`);
      }
    });

    return {
      isSecure: issues.length === 0,
      issues,
      warnings,
      score: Math.max(0, 100 - (issues.length * 20) - (warnings.length * 5))
    };
  }

  private isTrustedDomain(url: string): boolean {
    const trustedDomains = [
      'supabase.co',
      'googleapis.com',
      'googleusercontent.com',
      'fonts.gstatic.com',
      'cdnjs.cloudflare.com'
    ];

    return trustedDomains.some(domain => url.includes(domain)) || 
           url.startsWith('/') || 
           url.startsWith('./') ||
           url.startsWith(window.location.origin);
  }
}

interface SecurityValidationResult {
  isSecure: boolean;
  issues: string[];
  warnings: string[];
  score: number;
}

export const securityHeaders = SecurityHeadersManager.getInstance();
