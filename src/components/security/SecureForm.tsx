import React, { useState, useCallback } from 'react';
import { enhancedInputSanitizer } from '@/utils/security/enhancedInputSanitizer';
import { useSecurity } from './SecurityProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface SecureFormProps {
  onSubmit: (data: Record<string, any>) => Promise<void>;
  fields: FormField[];
  className?: string;
  requireReauth?: boolean;
}

interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'textarea' | 'tel' | 'url';
  required?: boolean;
  placeholder?: string;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    custom?: (value: string) => boolean | string;
  };
}

/**
 * Secure form component with built-in input sanitization and validation
 * Prevents XSS, injection attacks, and enforces security policies
 */
export const SecureForm: React.FC<SecureFormProps> = ({
  onSubmit,
  fields,
  className = '',
  requireReauth = false
}) => {
  const { validateInput, requireReauth: securityReauth, flagSuspiciousActivity } = useSecurity();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [csrfToken] = useState(() => enhancedInputSanitizer.generateCSRFToken());

  const validateField = useCallback((name: string, value: string, field: FormField) => {
    const sanitized = enhancedInputSanitizer.sanitizeString(value, {
      maxLength: field.validation?.maxLength || 1000,
      stripWhitespace: true
    });

    // Check for dangerous content
    if (enhancedInputSanitizer.containsDangerousContent(value)) {
      flagSuspiciousActivity('malicious_input');
      return { isValid: false, error: 'Input contains potentially dangerous content', sanitized };
    }

    // Required field check
    if (field.required && !sanitized.trim()) {
      return { isValid: false, error: `${field.label} is required`, sanitized };
    }

    // Length validation
    if (field.validation?.minLength && sanitized.length < field.validation.minLength) {
      return { isValid: false, error: `${field.label} must be at least ${field.validation.minLength} characters`, sanitized };
    }

    if (field.validation?.maxLength && sanitized.length > field.validation.maxLength) {
      return { isValid: false, error: `${field.label} must not exceed ${field.validation.maxLength} characters`, sanitized };
    }

    // Pattern validation
    if (field.validation?.pattern && !field.validation.pattern.test(sanitized)) {
      return { isValid: false, error: `${field.label} format is invalid`, sanitized };
    }

    // Type-specific validation
    switch (field.type) {
      case 'email':
        const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (sanitized && !emailPattern.test(sanitized)) {
          return { isValid: false, error: 'Invalid email format', sanitized };
        }
        break;
      case 'password':
        if (sanitized) {
          const passwordValidation = enhancedInputSanitizer.validatePassword(sanitized);
          if (!passwordValidation.isValid) {
            return { isValid: false, error: passwordValidation.errors[0], sanitized };
          }
        }
        break;
      case 'url':
        const urlPattern = /^https?:\/\/.+/;
        if (sanitized && !urlPattern.test(sanitized)) {
          return { isValid: false, error: 'URL must start with http:// or https://', sanitized };
        }
        break;
    }

    // Custom validation
    if (field.validation?.custom) {
      const customResult = field.validation.custom(sanitized);
      if (typeof customResult === 'string') {
        return { isValid: false, error: customResult, sanitized };
      }
      if (!customResult) {
        return { isValid: false, error: `${field.label} failed validation`, sanitized };
      }
    }

    return { isValid: true, error: '', sanitized };
  }, [flagSuspiciousActivity]);

  const handleInputChange = useCallback((name: string, value: string) => {
    const field = fields.find(f => f.name === name);
    if (!field) return;

    const validation = validateField(name, value, field);
    
    setFormData(prev => ({ ...prev, [name]: validation.sanitized }));
    setErrors(prev => ({ 
      ...prev, 
      [name]: validation.isValid ? '' : validation.error 
    }));
  }, [fields, validateField]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSubmitting) return;

    // Re-authentication check for sensitive operations
    if (requireReauth) {
      const canProceed = await securityReauth();
      if (!canProceed) {
        toast.error('Re-authentication required to continue');
        return;
      }
    }

    setIsSubmitting(true);
    const newErrors: Record<string, string> = {};
    let hasErrors = false;

    // Validate all fields
    fields.forEach(field => {
      const value = formData[field.name] || '';
      const validation = validateField(field.name, value, field);
      
      if (!validation.isValid) {
        newErrors[field.name] = validation.error;
        hasErrors = true;
      }
    });

    setErrors(newErrors);

    if (hasErrors) {
      setIsSubmitting(false);
      toast.error('Please fix the errors before submitting');
      return;
    }

    try {
      // Add CSRF token to form data
      const secureData = {
        ...formData,
        _token: csrfToken,
        _timestamp: Date.now()
      };

      await onSubmit(secureData);
      
      // Clear form on successful submission
      setFormData({});
      setErrors({});
      
      toast.success('Form submitted successfully');
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error('Failed to submit form. Please try again.');
      
      // Log potential security issue
      flagSuspiciousActivity('form_submission_error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`space-y-4 ${className}`}>
      {fields.map(field => (
        <div key={field.name} className="space-y-2">
          <Label htmlFor={field.name} className="text-sm font-medium">
            {field.label}
            {field.required && <span className="text-destructive ml-1">*</span>}
          </Label>
          
          {field.type === 'textarea' ? (
            <textarea
              id={field.name}
              name={field.name}
              value={formData[field.name] || ''}
              onChange={(e) => handleInputChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              className="w-full px-3 py-2 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent min-h-[100px] resize-vertical"
              maxLength={field.validation?.maxLength || 2000}
            />
          ) : (
            <Input
              id={field.name}
              name={field.name}
              type={field.type}
              value={formData[field.name] || ''}
              onChange={(e) => handleInputChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              maxLength={field.validation?.maxLength || 255}
              autoComplete={field.type === 'password' ? 'current-password' : 'off'}
            />
          )}
          
          {errors[field.name] && (
            <p className="text-sm text-destructive">{errors[field.name]}</p>
          )}
        </div>
      ))}
      
      <Button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </Button>
      
      {/* Hidden CSRF token */}
      <input type="hidden" name="_token" value={csrfToken} />
    </form>
  );
};

export default SecureForm;