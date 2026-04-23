// Input sanitization for kiosk forms
import DOMPurify from 'dompurify';

export const sanitizeInput = {
  // Sanitize text input (remove HTML, scripts, etc.)
  text: (input: string, maxLength: number = 500): string => {
    if (!input) return '';
    
    // Remove HTML tags and scripts
    const clean = DOMPurify.sanitize(input, { 
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: []
    });
    
    // Trim and limit length
    return clean.trim().substring(0, maxLength);
  },

  // Sanitize email
  email: (input: string): string => {
    if (!input) return '';
    
    const clean = sanitizeInput.text(input, 255);
    // Basic email validation pattern
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    return emailPattern.test(clean) ? clean.toLowerCase() : '';
  },

  // Sanitize phone number
  phone: (input: string): string => {
    if (!input) return '';
    
    // Remove all non-numeric characters except + and spaces
    return input.replace(/[^\d\s+()-]/g, '').substring(0, 20);
  },

  // Sanitize name
  name: (input: string): string => {
    if (!input) return '';
    
    // Allow letters, spaces, hyphens, apostrophes
    const clean = sanitizeInput.text(input, 100);
    return clean.replace(/[^a-zA-Z\s'-]/g, '');
  },

  // Sanitize company name
  company: (input: string): string => {
    if (!input) return '';
    
    // Allow letters, numbers, spaces, basic punctuation
    const clean = sanitizeInput.text(input, 200);
    return clean.replace(/[^a-zA-Z0-9\s&.,'-]/g, '');
  },

  // Sanitize general textarea content
  textarea: (input: string, maxLength: number = 1000): string => {
    if (!input) return '';
    
    const clean = DOMPurify.sanitize(input, {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: []
    });
    
    return clean.trim().substring(0, maxLength);
  },

  // Validate and sanitize UUID
  uuid: (input: string): string | null => {
    if (!input) return null;
    
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const clean = input.trim().toLowerCase();
    
    return uuidPattern.test(clean) ? clean : null;
  }
};
