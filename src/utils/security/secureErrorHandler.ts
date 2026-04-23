
interface ErrorContext {
  userId?: string;
  sessionId?: string;
  action?: string;
  userAgent?: string;
  timestamp: Date;
}

interface SecureError {
  code: string;
  message: string;
  userMessage: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

class SecureErrorHandler {
  private static instance: SecureErrorHandler;

  private readonly errorMap: Record<string, SecureError> = {
    'AUTH_INVALID_CREDENTIALS': {
      code: 'AUTH_001',
      message: 'Invalid email or password provided',
      userMessage: 'Invalid credentials. Please check your email and password.',
      severity: 'medium'
    },
    'AUTH_USER_NOT_FOUND': {
      code: 'AUTH_002', 
      message: 'User account not found',
      userMessage: 'Invalid credentials. Please check your email and password.',
      severity: 'low'
    },
    'AUTH_ACCOUNT_LOCKED': {
      code: 'AUTH_003',
      message: 'Account temporarily locked due to failed attempts',
      userMessage: 'Account temporarily locked. Please try again later or contact support.',
      severity: 'high'
    },
    'AUTH_RATE_LIMITED': {
      code: 'AUTH_004',
      message: 'Too many authentication attempts',
      userMessage: 'Too many attempts. Please wait before trying again.',
      severity: 'medium'
    },
    'VALIDATION_INPUT_INVALID': {
      code: 'VAL_001',
      message: 'Input validation failed',
      userMessage: 'Please check your input and try again.',
      severity: 'low'
    },
    'SESSION_EXPIRED': {
      code: 'SES_001',
      message: 'User session has expired',
      userMessage: 'Your session has expired. Please sign in again.',
      severity: 'low'
    },
    'SESSION_INVALID': {
      code: 'SES_002',
      message: 'Invalid or corrupted session',
      userMessage: 'Please sign in again.',
      severity: 'medium'
    },
    'PERMISSION_DENIED': {
      code: 'PER_001',
      message: 'User lacks required permissions',
      userMessage: 'You do not have permission to perform this action.',
      severity: 'medium'
    },
    'SYSTEM_ERROR': {
      code: 'SYS_001',
      message: 'Internal system error occurred',
      userMessage: 'Something went wrong. Please try again later.',
      severity: 'high'
    }
  };

  private constructor() {}

  public static getInstance(): SecureErrorHandler {
    if (!SecureErrorHandler.instance) {
      SecureErrorHandler.instance = new SecureErrorHandler();
    }
    return SecureErrorHandler.instance;
  }

  public handleError(
    errorType: string, 
    originalError: Error | unknown, 
    context: Partial<ErrorContext> = {}
  ): { userMessage: string; errorCode: string } {
    const secureError = this.errorMap[errorType] || this.errorMap['SYSTEM_ERROR'];
    
    const fullContext: ErrorContext = {
      ...context,
      timestamp: new Date(),
      userAgent: navigator.userAgent
    };

    // Log the actual error securely (without exposing to client)
    this.logSecureError(secureError, originalError, fullContext);

    return {
      userMessage: secureError.userMessage,
      errorCode: secureError.code
    };
  }

  private async logSecureError(
    secureError: SecureError,
    originalError: Error | unknown,
    context: ErrorContext
  ): Promise<void> {
    try {
      const errorDetails = {
        code: secureError.code,
        severity: secureError.severity,
        context: {
          action: context.action,
          timestamp: context.timestamp.toISOString(),
          userAgent: context.userAgent
        },
        // Only include safe error information
        errorMessage: originalError instanceof Error ? originalError.message : 'Unknown error',
        stackTrace: originalError instanceof Error ? originalError.stack : undefined
      };

      // Log to audit system
      console.error('Secure Error Log:', {
        ...errorDetails,
        userId: context.userId,
        sessionId: context.sessionId
      });

      // In production, you would send this to your secure logging service
      // await this.sendToSecureLogger(errorDetails);
    } catch (loggingError) {
      console.error('Failed to log secure error:', loggingError);
    }
  }

  public sanitizeErrorForClient(error: unknown): string {
    if (error instanceof Error) {
      // Never expose internal error messages directly
      return this.errorMap['SYSTEM_ERROR'].userMessage;
    }
    return 'An unexpected error occurred';
  }

  public isSecurityRelevantError(error: unknown): boolean {
    if (!(error instanceof Error)) return false;
    
    const securityKeywords = [
      'authentication', 'authorization', 'permission', 'access',
      'token', 'session', 'credential', 'login', 'password',
      'sql injection', 'xss', 'csrf', 'rate limit'
    ];
    
    const errorMessage = error.message.toLowerCase();
    return securityKeywords.some(keyword => errorMessage.includes(keyword));
  }
}

export const secureErrorHandler = SecureErrorHandler.getInstance();
