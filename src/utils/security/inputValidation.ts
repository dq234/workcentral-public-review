
import { z } from 'zod';

// Widget configuration validation schemas
export const widgetConfigSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(1).max(100),
  widget_type: z.enum(['chart', 'metric', 'list', 'table', 'custom']),
  configuration: z.object({
    dataSource: z.string().optional(),
    chartType: z.enum(['line', 'bar', 'pie', 'area']).optional(),
    metric: z.string().optional(),
    limit: z.number().min(1).max(100).optional(),
    filters: z.record(z.any()).optional(),
  }),
  position: z.object({
    x: z.number().min(0).max(24),
    y: z.number().min(0),
    w: z.number().min(1).max(24),
    h: z.number().min(1).max(12),
  }),
});

// Dashboard preferences validation
export const dashboardPreferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'auto']).optional(),
  layout: z.enum(['grid', 'list', 'compact']).optional(),
  autoRefresh: z.boolean().optional(),
  refreshInterval: z.number().min(30).max(3600).optional(),
  notifications: z.boolean().optional(),
});

// Validation helper functions
export const validateWidgetConfig = (data: unknown) => {
  try {
    return widgetConfigSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error(`Invalid widget configuration: ${error.errors.map(e => e.message).join(', ')}`);
    }
    throw error;
  }
};

export const validateDashboardPreferences = (data: unknown) => {
  try {
    return dashboardPreferencesSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error(`Invalid dashboard preferences: ${error.errors.map(e => e.message).join(', ')}`);
    }
    throw error;
  }
};

// Enhanced security validation schemas
export const emailValidationSchema = z.string()
  .email('Invalid email format')
  .max(254, 'Email too long')
  .regex(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Invalid email format');

export const passwordValidationSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password too long')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
    'Password must contain uppercase, lowercase, number and special character');

export const usernameValidationSchema = z.string()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username too long')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores and hyphens');

// Sanitize HTML content to prevent XSS using DOMPurify
export const sanitizeHTML = (html: string): string => {
  try {
    const DOMPurify = require('dompurify');
    return DOMPurify.sanitize(html, { 
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
      ALLOWED_ATTR: []
    });
  } catch {
    // Fallback for server-side rendering
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/on\w+="[^"]*"/g, '')
      .replace(/javascript:/gi, '')
      .trim();
  }
};

// Validate and sanitize user input
export const sanitizeInput = (input: string, maxLength: number = 1000): string => {
  if (typeof input !== 'string') {
    throw new Error('Input must be a string');
  }
  
  if (input.length > maxLength) {
    throw new Error(`Input exceeds maximum length of ${maxLength} characters`);
  }
  
  return sanitizeHTML(input);
};

// SQL injection prevention
export const validateSqlInput = (input: string): boolean => {
  const sqlInjectionPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/gi,
    /('|(\\x27)|(\\x2D\\x2D)|(\;))/gi,
    /((\%3D)|(=))[^\n]*((\%27)|(\\x27)|(\')|((\%3B)|(;)))/gi
  ];
  
  return !sqlInjectionPatterns.some(pattern => pattern.test(input));
};

// XSS prevention validation
export const validateXssInput = (input: string): boolean => {
  const xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<iframe/gi,
    /<object/gi,
    /<embed/gi
  ];
  
  return !xssPatterns.some(pattern => pattern.test(input));
};

// Comprehensive input validation
export const validateSecureInput = (input: string, options: {
  maxLength?: number;
  allowHtml?: boolean;
  allowSql?: boolean;
} = {}): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  const { maxLength = 1000, allowHtml = false, allowSql = false } = options;
  
  if (typeof input !== 'string') {
    errors.push('Input must be a string');
    return { isValid: false, errors };
  }
  
  if (input.length > maxLength) {
    errors.push(`Input exceeds maximum length of ${maxLength} characters`);
  }
  
  if (!allowSql && !validateSqlInput(input)) {
    errors.push('Input contains potentially dangerous SQL patterns');
  }
  
  if (!allowHtml && !validateXssInput(input)) {
    errors.push('Input contains potentially dangerous HTML/JavaScript');
  }
  
  return { isValid: errors.length === 0, errors };
};

// CRM-specific validation schemas
export const crmClientValidationSchema = z.object({
  client_name: z.string()
    .min(2, 'Client name must be at least 2 characters')
    .max(100, 'Client name too long')
    .regex(/^[a-zA-Z0-9\s\-\.&'()]+$/, 'Client name contains invalid characters'),
  
  email: emailValidationSchema.optional().or(z.literal('')),
  
  phone: z.string()
    .max(20, 'Phone number too long')
    .regex(/^[\+]?[1-9][\d\s\-\(\)]{0,18}$/, 'Invalid phone format')
    .optional()
    .or(z.literal('')),
  
  website: z.string()
    .url('Invalid website URL')
    .max(255, 'Website URL too long')
    .optional()
    .or(z.literal('')),
  
  company_size: z.string()
    .max(50, 'Company size too long')
    .optional()
    .or(z.literal('')),
  
  industry: z.string()
    .max(100, 'Industry too long')
    .optional()
    .or(z.literal('')),
  
  notes: z.string()
    .max(2000, 'Notes too long')
    .optional()
    .or(z.literal('')),
  
  address_line1: z.string()
    .max(255, 'Address line 1 too long')
    .optional()
    .or(z.literal('')),
  
  address_line2: z.string()
    .max(255, 'Address line 2 too long')
    .optional()
    .or(z.literal('')),
  
  city: z.string()
    .max(100, 'City name too long')
    .optional()
    .or(z.literal('')),
  
  state: z.string()
    .max(100, 'State name too long')
    .optional()
    .or(z.literal('')),
  
  postal_code: z.string()
    .max(20, 'Postal code too long')
    .optional()
    .or(z.literal('')),
  
  country: z.string()
    .max(100, 'Country name too long')
    .optional()
    .or(z.literal('')),
  
  annual_revenue: z.number()
    .min(0, 'Annual revenue cannot be negative')
    .max(999999999999, 'Annual revenue too large')
    .optional(),
  
  lifecycle_stage: z.enum(['lead', 'prospect', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost', 'customer', 'inactive']),
  
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  
  client_type: z.string()
    .max(50, 'Client type too long'),
  
  primary_contact: z.string()
    .max(100, 'Primary contact name too long')
    .optional()
    .or(z.literal('')),
  
  source: z.string()
    .max(100, 'Source too long')
    .optional()
    .or(z.literal('')),
  
  tags: z.array(z.string().max(50)).optional()
});

// Enhanced security validation for CRM data
export const validateCRMClientData = (data: any): { isValid: boolean; errors: string[]; sanitizedData?: any } => {
  try {
    // First, sanitize string inputs
    const sanitizedData = { ...data };
    
    // Sanitize string fields
    const stringFields = ['client_name', 'email', 'phone', 'website', 'company_size', 'industry', 'notes', 
                         'address_line1', 'address_line2', 'city', 'state', 'postal_code', 'country', 
                         'primary_contact', 'source'];
    
    stringFields.forEach(field => {
      if (sanitizedData[field] && typeof sanitizedData[field] === 'string') {
        sanitizedData[field] = sanitizeInput(sanitizedData[field]);
      }
    });
    
    // Sanitize tags array
    if (sanitizedData.tags && Array.isArray(sanitizedData.tags)) {
      sanitizedData.tags = sanitizedData.tags.map((tag: string) => 
        typeof tag === 'string' ? sanitizeInput(tag) : tag
      );
    }
    
    // Validate using schema
    const validatedData = crmClientValidationSchema.parse(sanitizedData);
    
    return { isValid: true, errors: [], sanitizedData: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
      return { isValid: false, errors };
    }
    
    return { isValid: false, errors: ['Validation failed'] };
  }
};

// React hook for secure form validation
export const useSecurityInputValidator = () => {
  const validateFormData = (data: any, schema: z.ZodSchema<any>) => {
    try {
      const sanitizedData = { ...data };
      
      // Sanitize all string fields
      Object.keys(sanitizedData).forEach(key => {
        if (typeof sanitizedData[key] === 'string') {
          sanitizedData[key] = sanitizeInput(sanitizedData[key]);
        }
      });
      
      const validatedData = schema.parse(sanitizedData);
      return { isValid: true, errors: [], data: validatedData };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
        return { isValid: false, errors, data: null };
      }
      return { isValid: false, errors: ['Validation failed'], data: null };
    }
  };
  
  return {
    validateFormData,
    validateCRMClient: (data: any) => validateCRMClientData(data),
    schemas: {
      crmClient: crmClientValidationSchema,
      email: emailValidationSchema,
      password: passwordValidationSchema,
      username: usernameValidationSchema
    }
  };
};
