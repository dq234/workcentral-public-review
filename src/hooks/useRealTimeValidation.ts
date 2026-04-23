
import { useState, useCallback, useRef } from 'react';
import { debounce } from 'lodash';

interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: string) => Promise<string | null> | string | null;
}

interface ValidationResult {
  isValid: boolean;
  error?: string;
  status: 'valid' | 'invalid' | 'pending' | 'idle';
}

export const useRealTimeValidation = (rules: ValidationRule = {}) => {
  const [validation, setValidation] = useState<ValidationResult>({
    isValid: true,
    status: 'idle'
  });

  const validationRef = useRef<AbortController | null>(null);

  const validateValue = useCallback(async (value: string): Promise<ValidationResult> => {
    // Cancel previous validation
    if (validationRef.current) {
      validationRef.current.abort();
    }

    // Basic synchronous validations
    if (rules.required && !value.trim()) {
      return { isValid: false, error: 'This field is required', status: 'invalid' };
    }

    if (rules.minLength && value.length < rules.minLength) {
      return { 
        isValid: false, 
        error: `Minimum ${rules.minLength} characters required`, 
        status: 'invalid' 
      };
    }

    if (rules.maxLength && value.length > rules.maxLength) {
      return { 
        isValid: false, 
        error: `Maximum ${rules.maxLength} characters allowed`, 
        status: 'invalid' 
      };
    }

    if (rules.pattern && !rules.pattern.test(value)) {
      return { isValid: false, error: 'Invalid format', status: 'invalid' };
    }

    // Custom async validation
    if (rules.custom) {
      try {
        setValidation({ isValid: true, status: 'pending' });
        
        const controller = new AbortController();
        validationRef.current = controller;
        
        const customError = await rules.custom(value);
        
        if (controller.signal.aborted) {
          return validation;
        }
        
        if (customError) {
          return { isValid: false, error: customError, status: 'invalid' };
        }
      } catch (error) {
        if (!validationRef.current?.signal.aborted) {
          return { isValid: false, error: 'Validation failed', status: 'invalid' };
        }
      }
    }

    return { isValid: true, status: 'valid' };
  }, [rules]);

  const debouncedValidate = useCallback(
    debounce(async (value: string) => {
      const result = await validateValue(value);
      setValidation(result);
    }, 300),
    [validateValue]
  );

  const validate = useCallback((value: string) => {
    debouncedValidate(value);
  }, [debouncedValidate]);

  const reset = useCallback(() => {
    if (validationRef.current) {
      validationRef.current.abort();
    }
    setValidation({ isValid: true, status: 'idle' });
  }, []);

  return { validation, validate, reset };
};

// Business name availability checker
export const useBusinessNameValidation = () => {
  return useRealTimeValidation({
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z0-9\s-]+$/,
    custom: async (businessName: string) => {
      // Simulate API call to check name availability
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock some taken names
      const takenNames = ['taken', 'reserved', 'unavailable'];
      if (takenNames.some(name => businessName.toLowerCase().includes(name))) {
        return 'This business name is not available';
      }
      
      return null;
    }
  });
};
