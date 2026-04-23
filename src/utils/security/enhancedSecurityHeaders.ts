
interface CSPDirective {
  [key: string]: (string | (() => string))[];
}

interface SecurityPolicy {
  contentSecurityPolicy: CSPDirective;
  strictTransportSecurity: string;
  xFrameOptions: string;
  xContentTypeOptions: string;
  referrerPolicy: string;
  permissionsPolicy: string[];
  crossOriginEmbedderPolicy: string;
  crossOriginOpenerPolicy: string;
  crossOriginResourcePolicy: string;
}

class EnhancedSecurityHeaders {
  private static instance: EnhancedSecurityHeaders;
  private readonly isDevelopment = import.meta.env.DEV;
  private nonce: string = '';

  private constructor() {
    this.nonce = this.generateNonce();
  }

  private generateNonce(): string {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return btoa(String.fromCharCode(...array));
  }

  public getNonce(): string {
    return this.nonce;
  }

  private readonly securityPolicy: SecurityPolicy = {
    contentSecurityPolicy: {
      'default-src': ["'self'"],
      'script-src': this.isDevelopment 
        ? [
            "'self'",
            "'unsafe-inline'", // Development only
            "'unsafe-eval'", // Development only
            "https://*.supabase.co",
            "https://*.googleapis.com",
            "https://www.googletagmanager.com"
          ]
        : [
            "'self'",
            () => `'nonce-${this.nonce}'`, // Production: use nonces
            "https://*.supabase.co",
            "https://*.googleapis.com",
            "https://www.googletagmanager.com"
          ],
      'style-src': [
        "'self'",
        "'unsafe-inline'",
        "https://fonts.googleapis.com"
      ],
      'font-src': [
        "'self'",
        "https://fonts.gstatic.com",
        "data:"
      ],
      'img-src': [
        "'self'",
        "data:",
        "blob:",
        "https://*.supabase.co",
        "https://*.googleusercontent.com",
        "https://www.googletagmanager.com"
      ],
      'connect-src': [
        "'self'",
        "https://*.supabase.co",
        "wss://*.supabase.co",
        "https://www.google-analytics.com",
        "https://analytics.google.com"
      ],
      'frame-ancestors': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"],
      'upgrade-insecure-requests': this.isDevelopment ? [] : [""]
    },
    strictTransportSecurity: 'max-age=31536000; includeSubDomains; preload',
    xFrameOptions: 'DENY',
    xContentTypeOptions: 'nosniff',
    referrerPolicy: 'strict-origin-when-cross-origin',
    permissionsPolicy: [
      'camera=()',
      'microphone=()',
      'geolocation=(self)',
      'payment=(self)',
      'usb=()',
      'magnetometer=()',
      'accelerometer=()',
      'gyroscope=()',
      'fullscreen=(self)',
      'autoplay=(self)'
    ],
    crossOriginEmbedderPolicy: 'require-corp',
    crossOriginOpenerPolicy: 'same-origin',
    crossOriginResourcePolicy: 'same-origin'
  };

  public static getInstance(): EnhancedSecurityHeaders {
    if (!EnhancedSecurityHeaders.instance) {
      EnhancedSecurityHeaders.instance = new EnhancedSecurityHeaders();
    }
    return EnhancedSecurityHeaders.instance;
  }

  public applySecurityHeaders(): void {
    // Apply CSP
    const cspValue = this.buildCSPString();
    this.setMetaTag('Content-Security-Policy', cspValue);

    // Apply other security headers
    this.setMetaTag('Strict-Transport-Security', this.securityPolicy.strictTransportSecurity);
    this.setMetaTag('X-Frame-Options', this.securityPolicy.xFrameOptions);
    this.setMetaTag('X-Content-Type-Options', this.securityPolicy.xContentTypeOptions);
    this.setMetaTag('Referrer-Policy', this.securityPolicy.referrerPolicy);
    this.setMetaTag('Permissions-Policy', this.securityPolicy.permissionsPolicy.join(', '));

    // COOP, COEP, CORP headers (informational only in meta tags)
    this.setMetaTag('Cross-Origin-Embedder-Policy', this.securityPolicy.crossOriginEmbedderPolicy);
    this.setMetaTag('Cross-Origin-Opener-Policy', this.securityPolicy.crossOriginOpenerPolicy);
    this.setMetaTag('Cross-Origin-Resource-Policy', this.securityPolicy.crossOriginResourcePolicy);

    console.log('Enhanced security headers applied');
  }

  private buildCSPString(): string {
    const directives: string[] = [];
    
    Object.entries(this.securityPolicy.contentSecurityPolicy).forEach(([directive, sources]) => {
      if (sources.length > 0) {
        const resolvedSources = sources.map(source => 
          typeof source === 'function' ? source() : source
        );
        directives.push(`${directive} ${resolvedSources.join(' ')}`);
      }
    });

    return directives.join('; ');
  }

  public injectNonceIntoScripts(): void {
    if (!this.isDevelopment) {
      const scripts = document.querySelectorAll('script:not([nonce])');
      scripts.forEach(script => {
        script.setAttribute('nonce', this.nonce);
      });
    }
  }

  private setMetaTag(name: string, content: string): void {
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

  public addCSPSource(directive: string, source: string): void {
    if (this.securityPolicy.contentSecurityPolicy[directive]) {
      this.securityPolicy.contentSecurityPolicy[directive].push(source);
    }
  }

  public validateCurrentCSP(): { violations: string[]; recommendations: string[] } {
    const violations: string[] = [];
    const recommendations: string[] = [];

    // Check for unsafe directives in production
    if (!this.isDevelopment) {
      const scriptSrc = this.securityPolicy.contentSecurityPolicy['script-src'];
      if (scriptSrc.includes("'unsafe-inline'")) {
        violations.push("'unsafe-inline' in script-src should be replaced with nonces");
      }
      if (scriptSrc.includes("'unsafe-eval'")) {
        violations.push("'unsafe-eval' in script-src should be removed in production");
      }
    }

    // Check for missing directives
    const requiredDirectives = ['default-src', 'script-src', 'style-src', 'img-src'];
    requiredDirectives.forEach(directive => {
      if (!this.securityPolicy.contentSecurityPolicy[directive]) {
        recommendations.push(`Consider adding ${directive} directive`);
      }
    });

    return { violations, recommendations };
  }
}

export const enhancedSecurityHeaders = EnhancedSecurityHeaders.getInstance();
