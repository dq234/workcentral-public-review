import React from 'react';
import { sanitizeHtml, sanitizeMarkdown, SanitizeOptions } from '@/utils/security/htmlSanitizer';

interface SafeHtmlProps {
  content: string;
  className?: string;
  options?: SanitizeOptions;
  markdown?: boolean;
}

/**
 * Safe HTML component that sanitizes content before rendering
 * Replaces dangerous dangerouslySetInnerHTML usage
 */
export const SafeHtml: React.FC<SafeHtmlProps> = ({ 
  content, 
  className = '', 
  options = {},
  markdown = false 
}) => {
  const sanitizedContent = React.useMemo(() => {
    if (!content) return '';
    
    try {
      return markdown ? sanitizeMarkdown(content) : sanitizeHtml(content, options);
    } catch (error) {
      console.error('Content sanitization failed:', error);
      return 'Content could not be displayed safely.';
    }
  }, [content, options, markdown]);

  if (!sanitizedContent) {
    return null;
  }

  return (
    <div 
      className={className}
      dangerouslySetInnerHTML={{ __html: sanitizedContent }}
    />
  );
};

interface SafeTextProps {
  content: string;
  className?: string;
  maxLength?: number;
}

/**
 * Safe text component for plain text content
 */
export const SafeText: React.FC<SafeTextProps> = ({ 
  content, 
  className = '', 
  maxLength = 1000 
}) => {
  const sanitizedText = React.useMemo(() => {
    if (!content || typeof content !== 'string') return '';
    
    // Simple text sanitization
    const clean = content
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      .trim();
    
    if (clean.length > maxLength) {
      return clean.substring(0, maxLength) + '...';
    }
    
    return clean;
  }, [content, maxLength]);

  return <span className={className}>{sanitizedText}</span>;
};