// Centralized logging system with PII redaction and structured logs
type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, any>;
  userId?: string;
  sessionId?: string;
  url?: string;
  userAgent?: string;
}

class Logger {
  private isDevelopment = import.meta.env.DEV;
  private sessionId = crypto.randomUUID();

  private redactPII(data: any): any {
    if (typeof data !== 'object' || data === null) return data;
    
    const piiFields = ['password', 'token', 'apiKey', 'secret', 'email', 'phone', 'ssn'];
    const redacted = { ...data };
    
    for (const key in redacted) {
      if (piiFields.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
        redacted[key] = '[REDACTED]';
      } else if (typeof redacted[key] === 'object') {
        redacted[key] = this.redactPII(redacted[key]);
      }
    }
    
    return redacted;
  }

  private createLogEntry(level: LogLevel, message: string, context?: Record<string, any>): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      context: context ? this.redactPII(context) : undefined,
      sessionId: this.sessionId,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    };
  }

  private sendToTelemetry(entry: LogEntry) {
    if (!this.isDevelopment && entry.level !== 'debug') {
      const telemetryUrl = import.meta.env.VITE_TELEMETRY_URL;
      if (!telemetryUrl) return;

      fetch(telemetryUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
        keepalive: true,
      }).catch(() => {}); // Silent fail for telemetry
    }
  }

  private output(entry: LogEntry) {
    if (this.isDevelopment) {
      const style = {
        debug: 'color: #8B5CF6',
        info: 'color: #3B82F6', 
        warn: 'color: #F59E0B',
        error: 'color: #EF4444'
      };
      
      console.log(
        `%c[${entry.level.toUpperCase()}] ${entry.message}`,
        style[entry.level],
        entry.context || ''
      );
    }
    
    this.sendToTelemetry(entry);
  }

  debug(message: string, context?: Record<string, any>) {
    if (this.isDevelopment) {
      this.output(this.createLogEntry('debug', message, context));
    }
  }

  info(message: string, context?: Record<string, any>) {
    this.output(this.createLogEntry('info', message, context));
  }

  warn(message: string, context?: Record<string, any>) {
    this.output(this.createLogEntry('warn', message, context));
  }

  error(message: string, context?: Record<string, any>) {
    this.output(this.createLogEntry('error', message, context));
  }

  // Utility methods for common patterns
  apiCall(method: string, url: string, duration: number, status: number) {
    this.info('API Call', {
      method,
      url,
      duration,
      status,
      category: 'api'
    });
  }

  userAction(action: string, details?: Record<string, any>) {
    this.info('User Action', {
      action,
      ...details,
      category: 'user_interaction'
    });
  }

  performanceMetric(metric: string, value: number, unit: string = 'ms') {
    this.info('Performance Metric', {
      metric,
      value,
      unit,
      category: 'performance'
    });
  }
}

export const logger = new Logger();

// Replace console methods in production
if (!import.meta.env.DEV && typeof window !== 'undefined') {
  window.console = {
    ...window.console,
    log: (...args) => logger.info(args.join(' ')),
    warn: (...args) => logger.warn(args.join(' ')),
    error: (...args) => logger.error(args.join(' ')),
  };
}