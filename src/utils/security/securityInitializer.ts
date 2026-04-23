
import { enhancedSecurityHeaders } from './enhancedSecurityHeaders';
import { auditLogger } from './auditLogger';
import { sessionManager } from './sessionManager';

interface SecurityConfig {
  enableHeaders: boolean;
  enableAuditLogging: boolean;
  enableSessionManagement: boolean;
  environment: 'development' | 'production';
}

class SecurityInitializer {
  private static instance: SecurityInitializer;
  private isInitialized = false;

  private readonly config: SecurityConfig = {
    enableHeaders: true,
    enableAuditLogging: true,
    enableSessionManagement: true,
    environment: import.meta.env.PROD ? 'production' : 'development'
  };

  private constructor() {}

  public static getInstance(): SecurityInitializer {
    if (!SecurityInitializer.instance) {
      SecurityInitializer.instance = new SecurityInitializer();
    }
    return SecurityInitializer.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.warn('Security already initialized');
      return;
    }

    try {
      console.log('Initializing security subsystems...');

      // Apply security headers
      if (this.config.enableHeaders) {
        enhancedSecurityHeaders.applySecurityHeaders();
        console.log('✓ Security headers applied');
      }

      // Initialize audit logging
      if (this.config.enableAuditLogging) {
        await auditLogger.log({
          action: 'security_initialization',
          resource_type: 'system',
          details: { environment: this.config.environment },
          severity: 'low'
        });
        console.log('✓ Audit logging initialized');
      }

      // Set up security event listeners
      this.setupSecurityEventListeners();

      // Validate security configuration
      await this.validateSecuritySetup();

      this.isInitialized = true;
      console.log('✓ Security initialization complete');

    } catch (error) {
      console.error('Security initialization failed:', error);
      await auditLogger.log({
        action: 'security_initialization_failed',
        resource_type: 'system',
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
        severity: 'high'
      });
    }
  }

  private setupSecurityEventListeners(): void {
    // Listen for security violations
    window.addEventListener('securitypolicyviolation', (event) => {
      console.warn('CSP Violation:', event);
      auditLogger.log({
        action: 'csp_violation',
        resource_type: 'security',
        details: {
          violatedDirective: event.violatedDirective,
          blockedURI: event.blockedURI,
          lineNumber: event.lineNumber,
          sourceFile: event.sourceFile
        },
        severity: 'medium'
      });
    });

    // Listen for unhandled errors that might be security-related
    window.addEventListener('error', (event) => {
      if (this.isSecurityRelevantError(event.error)) {
        auditLogger.log({
          action: 'security_related_error',
          resource_type: 'security',
          details: {
            message: event.message,
            filename: event.filename,
            lineno: event.lineno
          },
          severity: 'medium'
        });
      }
    });

    // Monitor for potential XSS attempts
    this.setupXSSMonitoring();
  }

  private setupXSSMonitoring(): void {
    // Monitor for suspicious DOM modifications
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const element = node as Element;
              if (this.hasSuspiciousContent(element)) {
                auditLogger.log({
                  action: 'suspicious_dom_modification',
                  resource_type: 'security',
                  details: {
                    tagName: element.tagName,
                    innerHTML: element.innerHTML.substring(0, 100)
                  },
                  severity: 'high'
                });
              }
            }
          });
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  private hasSuspiciousContent(element: Element): boolean {
    const suspiciousPatterns = [
      /javascript:/i,
      /on\w+\s*=/i,
      /<script/i,
      /eval\s*\(/i,
      /document\.write/i
    ];

    const content = element.outerHTML;
    return suspiciousPatterns.some(pattern => pattern.test(content));
  }

  private isSecurityRelevantError(error: any): boolean {
    if (!error) return false;
    
    const securityKeywords = [
      'script', 'eval', 'xhr', 'fetch', 'cors', 'csp',
      'frame', 'origin', 'cookie', 'localStorage'
    ];
    
    const errorMessage = error.message?.toLowerCase() || '';
    return securityKeywords.some(keyword => errorMessage.includes(keyword));
  }

  private async validateSecuritySetup(): Promise<void> {
    const validation = enhancedSecurityHeaders.validateCurrentCSP();
    
    if (validation.violations.length > 0) {
      console.warn('Security violations detected:', validation.violations);
      await auditLogger.log({
        action: 'security_validation_violations',
        resource_type: 'security',
        details: { violations: validation.violations },
        severity: 'medium'
      });
    }

    if (validation.recommendations.length > 0) {
      console.info('Security recommendations:', validation.recommendations);
    }
  }

  public getSecurityStatus(): {
    initialized: boolean;
    environment: string;
    enabledFeatures: string[];
  } {
    return {
      initialized: this.isInitialized,
      environment: this.config.environment,
      enabledFeatures: Object.entries(this.config)
        .filter(([key, value]) => key.startsWith('enable') && value)
        .map(([key]) => key)
    };
  }
}

export const securityInitializer = SecurityInitializer.getInstance();
