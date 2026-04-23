import { useCallback } from 'react';
import { inputSanitizer } from '@/utils/security/inputSanitizer';
import { z } from 'zod';

export const useSecureInput = () => {
  const validateAndSanitize = useCallback(function <T>(
    input: unknown,
    schema: z.ZodSchema<T>
  ): { success: boolean; data?: T; error?: string } {
    try {
      const validatedData = inputSanitizer.validateAndSanitize(input, schema);
      return { success: true, data: validatedData };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Validation failed'
      };
    }
  }, []);

  const sanitizeString = useCallback((input: string, maxLength = 1000): string => {
    return inputSanitizer.sanitizeString(input, maxLength);
  }, []);

  const sanitizeHtml = useCallback((html: string): string => {
    return inputSanitizer.sanitizeHtml(html);
  }, []);

  const detectMaliciousContent = useCallback((input: string): {
    isMalicious: boolean;
    threats: string[];
  } => {
    const threats: string[] = [];
    
    if (inputSanitizer.detectSqlInjection(input)) {
      threats.push('SQL Injection');
    }
    
    if (inputSanitizer.detectXss(input)) {
      threats.push('XSS Attack');
    }
    
    return {
      isMalicious: threats.length > 0,
      threats
    };
  }, []);

  const validateEmail = useCallback((email: string): boolean => {
    try {
      inputSanitizer.validateAndSanitize(email, z.string().email());
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    validateAndSanitize,
    sanitizeString,
    sanitizeHtml,
    detectMaliciousContent,
    validateEmail,
  };
};