
import DOMPurify from 'dompurify';

interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  customValidator?: (value: any) => boolean;
  sanitize?: boolean;
}

interface ValidationRules {
  [field: string]: ValidationRule;
}

interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  sanitizedData: Record<string, any>;
}

class SecurityInputValidator {
  private static instance: SecurityInputValidator;

  // Common validation patterns
  private readonly patterns = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phone: /^\+?[\d\s\-\(\)]+$/,
    alphanumeric: /^[a-zA-Z0-9]+$/,
    safeString: /^[a-zA-Z0-9\s\-_.,!?]+$/,
    noScript: /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    sqlInjection: /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)|('|(\\)|;|--|\/\*|\*\/)/gi,
    xss: /<[^>]*>?/gi
  };

  private constructor() {}

  public static getInstance(): SecurityInputValidator {
    if (!SecurityInputValidator.instance) {
      SecurityInputValidator.instance = new SecurityInputValidator();
    }
    return SecurityInputValidator.instance;
  }

  public validateInput(data: Record<string, any>, rules: ValidationRules): ValidationResult {
    const errors: Record<string, string> = {};
    const sanitizedData: Record<string, any> = {};

    for (const [field, value] of Object.entries(data)) {
      const rule = rules[field] || {};
      let sanitizedValue = value;

      // Required field validation
      if (rule.required && (value === undefined || value === null || value === '')) {
        errors[field] = `${field} is required`;
        continue;
      }

      // Skip further validation if field is not required and empty
      if (!rule.required && (value === undefined || value === null || value === '')) {
        sanitizedData[field] = value;
        continue;
      }

      // Type conversion for strings
      if (typeof value !== 'string' && rule.sanitize) {
        sanitizedValue = String(value);
      }

      // Length validation
      if (typeof sanitizedValue === 'string') {
        if (rule.minLength && sanitizedValue.length < rule.minLength) {
          errors[field] = `${field} must be at least ${rule.minLength} characters`;
          continue;
        }

        if (rule.maxLength && sanitizedValue.length > rule.maxLength) {
          errors[field] = `${field} must not exceed ${rule.maxLength} characters`;
          continue;
        }

        // Sanitization
        if (rule.sanitize) {
          sanitizedValue = this.sanitizeString(sanitizedValue);
        }

        // Security checks
        if (this.containsMaliciousContent(sanitizedValue)) {
          errors[field] = `${field} contains potentially malicious content`;
          continue;
        }
      }

      // Pattern validation
      if (rule.pattern && typeof sanitizedValue === 'string' && !rule.pattern.test(sanitizedValue)) {
        errors[field] = `${field} format is invalid`;
        continue;
      }

      // Custom validation
      if (rule.customValidator && !rule.customValidator(sanitizedValue)) {
        errors[field] = `${field} is invalid`;
        continue;
      }

      sanitizedData[field] = sanitizedValue;
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      sanitizedData
    };
  }

  public sanitizeString(input: string): string {
    if (typeof input !== 'string') {
      return String(input);
    }

    // Remove potential XSS content
    let sanitized = DOMPurify.sanitize(input, { 
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: []
    });

    // Additional sanitization
    sanitized = sanitized
      .replace(this.patterns.noScript, '') // Remove script tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim();

    return sanitized;
  }

  public validateEmail(email: string): boolean {
    return this.patterns.email.test(email) && email.length <= 254;
  }

  public validatePassword(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (password.length > 128) {
      errors.push('Password must not exceed 128 characters');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    // Check for common weak passwords
    const commonPasswords = [
      'password', '123456', 'password123', 'admin', 'qwerty',
      'letmein', 'welcome', 'monkey', '1234567890'
    ];

    if (commonPasswords.includes(password.toLowerCase())) {
      errors.push('Password is too common and easily guessable');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  public containsMaliciousContent(input: string): boolean {
    if (typeof input !== 'string') {
      return false;
    }

    const lowerInput = input.toLowerCase();

    // Check for SQL injection patterns
    if (this.patterns.sqlInjection.test(lowerInput)) {
      return true;
    }

    // Check for script injection
    if (this.patterns.noScript.test(lowerInput)) {
      return true;
    }

    // Check for common XSS patterns
    const xssPatterns = [
      'javascript:', 'vbscript:', 'onload=', 'onerror=', 'onclick=',
      'onfocus=', 'onmouseover=', '<iframe', '<object', '<embed',
      'expression(', 'url(javascript:', 'mocha:', 'livescript:'
    ];

    return xssPatterns.some(pattern => lowerInput.includes(pattern));
  }

  public validateFileUpload(file: File, allowedTypes: string[], maxSize: number): ValidationResult {
    const errors: Record<string, string> = {};

    // File type validation
    if (!allowedTypes.includes(file.type)) {
      errors.type = `File type ${file.type} is not allowed`;
    }

    // File size validation
    if (file.size > maxSize) {
      errors.size = `File size exceeds maximum allowed size of ${maxSize} bytes`;
    }

    // File name validation
    if (this.containsMaliciousContent(file.name)) {
      errors.name = 'File name contains potentially malicious content';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      sanitizedData: {
        name: this.sanitizeString(file.name),
        type: file.type,
        size: file.size
      }
    };
  }

  // Predefined validation rule sets
  public getCommonRules() {
    return {
      userRegistration: {
        email: { required: true, pattern: this.patterns.email, maxLength: 254 },
        password: { required: true, minLength: 8, maxLength: 128 },
        firstName: { required: true, pattern: this.patterns.safeString, maxLength: 50, sanitize: true },
        lastName: { required: true, pattern: this.patterns.safeString, maxLength: 50, sanitize: true }
      },
      contactForm: {
        name: { required: true, pattern: this.patterns.safeString, maxLength: 100, sanitize: true },
        email: { required: true, pattern: this.patterns.email, maxLength: 254 },
        message: { required: true, maxLength: 2000, sanitize: true }
      },
      profileUpdate: {
        firstName: { pattern: this.patterns.safeString, maxLength: 50, sanitize: true },
        lastName: { pattern: this.patterns.safeString, maxLength: 50, sanitize: true },
        phone: { pattern: this.patterns.phone, maxLength: 20, sanitize: true }
      }
    };
  }
}

export const securityInputValidator = SecurityInputValidator.getInstance();
