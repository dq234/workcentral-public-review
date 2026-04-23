import DOMPurify from 'dompurify';

/**
 * Secure HTML sanitizer to prevent XSS attacks
 * Replaces unsafe dangerouslySetInnerHTML usage
 */

export interface SanitizeOptions {
  allowedTags?: string[];
  allowedAttributes?: string[];
  maxLength?: number;
}

const defaultOptions: SanitizeOptions = {
  allowedTags: [
    'p', 'br', 'strong', 'em', 'b', 'i', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'a', 'img'
  ],
  allowedAttributes: ['href', 'target', 'rel', 'src', 'alt', 'class'],
  maxLength: 50000
};

/**
 * Sanitizes HTML content to prevent XSS attacks
 */
export const sanitizeHtml = (html: string, options: SanitizeOptions = {}): string => {
  if (!html || typeof html !== 'string') {
    return '';
  }

  const opts = { ...defaultOptions, ...options };
  
  // Check length limits
  if (opts.maxLength && html.length > opts.maxLength) {
    throw new Error(`Content exceeds maximum length of ${opts.maxLength} characters`);
  }

  // Configure DOMPurify
  const config = {
    ALLOWED_TAGS: opts.allowedTags,
    ALLOWED_ATTR: opts.allowedAttributes,
    FORBID_TAGS: ['script', 'object', 'embed', 'form', 'input', 'iframe'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur'],
    ALLOW_DATA_ATTR: false,
    SAFE_FOR_TEMPLATES: true
  };

  try {
    return DOMPurify.sanitize(html, config);
  } catch (error) {
    console.error('HTML sanitization failed:', error);
    return '';
  }
};

/**
 * Sanitizes plain text content for safe display
 */
export const sanitizeText = (text: string, maxLength: number = 1000): string => {
  if (!text || typeof text !== 'string') {
    return '';
  }

  if (text.length > maxLength) {
    throw new Error(`Text exceeds maximum length of ${maxLength} characters`);
  }

  // Remove null bytes and control characters
  return text
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
};

/**
 * Converts markdown-like content to safe HTML
 */
export const sanitizeMarkdown = (content: string): string => {
  if (!content) return '';

  // Simple markdown to HTML conversion with sanitization
  let html = content
    .replace(/\n/g, '<br>')
    .replace(/#{6}\s(.+)/g, '<h6>$1</h6>')
    .replace(/#{5}\s(.+)/g, '<h5>$1</h5>')
    .replace(/#{4}\s(.+)/g, '<h4>$1</h4>')
    .replace(/#{3}\s(.+)/g, '<h3>$1</h3>')
    .replace(/#{2}\s(.+)/g, '<h2>$1</h2>')
    .replace(/#{1}\s(.+)/g, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');

  return sanitizeHtml(html);
};