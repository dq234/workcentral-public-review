import DOMPurify from 'dompurify';
import { z } from 'zod';

/**
 * Enhanced Input Sanitizer with comprehensive security controls
 * Prevents XSS, SQL injection, and other input-based attacks
 */

export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
}

export interface ValidationRules {
  [key: string]: ValidationRule;
}

export interface ValidationResult {
  isValid: boolean;
  sanitizedData: Record<string, any>;
  errors: Record<string, string>;
}

export interface SanitizationOptions {
  allowHtml?: boolean;
  maxLength?: number;
  allowedTags?: string[];
  allowedAttributes?: string[];
  stripWhitespace?: boolean;
}

class EnhancedInputSanitizer {
  private static instance: EnhancedInputSanitizer;
  
  // Common validation patterns
  private readonly patterns = {
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    phone: /^[\+]?[1-9][\d]{0,15}$/,
    url: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
    alphanumeric: /^[a-zA-Z0-9]+$/,
    name: /^[a-zA-Z\s\-'\.]+$/,
    slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/
  };

  // Dangerous content patterns
  private readonly dangerousPatterns = [
    /<script[^>]*>[\s\S]*?<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /data:text\/html/gi,
    /vbscript:/gi,
    /expression\s*\(/gi,
    /url\s*\(/gi,
    /@import/gi,
    /eval\s*\(/gi,
    /Function\s*\(/gi,
    /setTimeout\s*\(/gi,
    /setInterval\s*\(/gi,
    // SQL injection patterns
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|OR|AND)\b)/gi,
    /(--|\/\*|\*\/)/g,
    /(\bOR\b.*=.*\bOR\b|\bAND\b.*=.*\bAND\b)/gi,
    /('|(\\')|(;)|(\")|(\|)|(\*)|(\%)|(<)|(>)|(\{)|(\})|(\[)|(\]))/g
  ];

  // Common security rules for different input types
  private readonly commonRules = {
    userRegistration: {
      email: { required: true, pattern: this.patterns.email, maxLength: 254 },
      firstName: { required: true, pattern: this.patterns.name, minLength: 1, maxLength: 50 },
      lastName: { required: true, pattern: this.patterns.name, minLength: 1, maxLength: 50 },
      password: { required: true, minLength: 8, maxLength: 128 }
    },
    userProfile: {
      displayName: { required: false, pattern: this.patterns.name, maxLength: 100 },
      bio: { required: false, maxLength: 500 },
      website: { required: false, pattern: this.patterns.url, maxLength: 255 }
    },
    contentCreation: {
      title: { required: true, minLength: 1, maxLength: 200 },
      description: { required: false, maxLength: 2000 },
      content: { required: false, maxLength: 50000 }
    }
  };

  public static getInstance(): EnhancedInputSanitizer {
    if (!EnhancedInputSanitizer.instance) {
      EnhancedInputSanitizer.instance = new EnhancedInputSanitizer();
    }
    return EnhancedInputSanitizer.instance;
  }

  /**
   * Sanitize and validate input data according to rules
   */
  public validateAndSanitize<T>(
    data: Record<string, any>,
    rules: ValidationRules
  ): ValidationResult {
    const sanitizedData: Record<string, any> = {};
    const errors: Record<string, string> = {};
    let isValid = true;

    for (const [field, rule] of Object.entries(rules)) {
      const value = data[field];
      
      try {
        // Check required fields
        if (rule.required && (value === undefined || value === null || value === '')) {
          errors[field] = `${field} is required`;
          isValid = false;
          continue;
        }

        // Skip validation for optional empty fields
        if (!rule.required && (value === undefined || value === null || value === '')) {
          sanitizedData[field] = value;
          continue;
        }

        // Convert to string for sanitization
        const stringValue = String(value || '');

        // Check for dangerous content
        if (this.containsDangerousContent(stringValue)) {
          errors[field] = `${field} contains potentially dangerous content`;
          isValid = false;
          continue;
        }

        // Sanitize the input
        const sanitized = this.sanitizeString(stringValue);

        // Apply validation rules
        const validationResult = this.validateField(sanitized, rule, field);
        if (!validationResult.isValid) {
          errors[field] = validationResult.error;
          isValid = false;
          continue;
        }

        sanitizedData[field] = sanitized;
      } catch (error) {
        errors[field] = `Validation failed for ${field}`;
        isValid = false;
      }
    }

    return { isValid, sanitizedData, errors };
  }

  /**
   * Sanitize a string input
   */
  public sanitizeString(input: string, options: SanitizationOptions = {}): string {
    if (!input || typeof input !== 'string') return '';

    const {
      allowHtml = false,
      maxLength = 1000,
      stripWhitespace = true
    } = options;

    let sanitized = input;

    // Remove dangerous patterns
    this.dangerousPatterns.forEach(pattern => {
      sanitized = sanitized.replace(pattern, '');
    });

    // HTML sanitization
    if (allowHtml) {
      sanitized = DOMPurify.sanitize(sanitized, {
        ALLOWED_TAGS: options.allowedTags || ['p', 'br', 'strong', 'em', 'u'],
        ALLOWED_ATTR: options.allowedAttributes || [],
        FORBID_TAGS: ['script', 'object', 'embed', 'form', 'input'],
        FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover']
      });
    } else {
      // Strip all HTML tags for plain text
      sanitized = sanitized.replace(/<[^>]*>/g, '');
    }

    // Control character removal
    sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

    // Whitespace handling
    if (stripWhitespace) {
      sanitized = sanitized.trim().replace(/\s+/g, ' ');
    }

    // Length limiting
    if (sanitized.length > maxLength) {
      sanitized = sanitized.substring(0, maxLength);
    }

    return sanitized;
  }

  /**
   * Check if content contains dangerous patterns
   */
  public containsDangerousContent(input: string): boolean {
    if (!input || typeof input !== 'string') return false;

    return this.dangerousPatterns.some(pattern => pattern.test(input));
  }

  /**
   * Validate password strength
   */
  public validatePassword(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!password || password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    // Check for common passwords
    const commonPasswords = ['password', '12345678', 'qwerty', 'abc123', 'password123'];
    if (commonPasswords.includes(password.toLowerCase())) {
      errors.push('Password is too common');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate individual field
   */
  private validateField(value: string, rule: ValidationRule, fieldName: string): { isValid: boolean; error: string } {
    // Length checks
    if (rule.minLength && value.length < rule.minLength) {
      return { isValid: false, error: `${fieldName} must be at least ${rule.minLength} characters` };
    }

    if (rule.maxLength && value.length > rule.maxLength) {
      return { isValid: false, error: `${fieldName} must not exceed ${rule.maxLength} characters` };
    }

    // Pattern matching
    if (rule.pattern && !rule.pattern.test(value)) {
      return { isValid: false, error: `${fieldName} format is invalid` };
    }

    // Custom validation
    if (rule.custom) {
      const customResult = rule.custom(value);
      if (typeof customResult === 'string') {
        return { isValid: false, error: customResult };
      }
      if (!customResult) {
        return { isValid: false, error: `${fieldName} failed custom validation` };
      }
    }

    return { isValid: true, error: '' };
  }

  /**
   * Get common validation rules
   */
  public getCommonRules() {
    return this.commonRules;
  }

  /**
   * Validate with Zod schema and sanitize
   */
  public validateWithZod<T>(input: unknown, schema: z.ZodSchema<T>): T {
    // First sanitize if it's an object with string values
    if (typeof input === 'object' && input !== null) {
      const sanitizedInput: Record<string, any> = {};
      for (const [key, value] of Object.entries(input)) {
        if (typeof value === 'string') {
          sanitizedInput[key] = this.sanitizeString(value);
        } else {
          sanitizedInput[key] = value;
        }
      }
      return schema.parse(sanitizedInput);
    }

    // For string inputs, sanitize first
    if (typeof input === 'string') {
      const sanitized = this.sanitizeString(input);
      return schema.parse(sanitized);
    }

    return schema.parse(input);
  }

  /**
   * Generate CSRF token
   */
  public generateCSRFToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Validate CSRF token
   */
  public validateCSRFToken(token: string, sessionToken: string): boolean {
    // In a real implementation, you'd compare with stored session token
    return token === sessionToken && token.length === 64;
  }
}

export const enhancedInputSanitizer = EnhancedInputSanitizer.getInstance();
export default enhancedInputSanitizer;