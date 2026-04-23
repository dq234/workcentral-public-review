
import * as React from "react"
import DOMPurify from "dompurify"

import { cn } from "@/lib/utils"

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  sanitize?: boolean;
  maxLength?: number;
  allowedChars?: RegExp;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, sanitize = true, maxLength, allowedChars, onChange, ...props }, ref) => {
    const handleChange = React.useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
      let value = e.target.value;
      
      // Apply character filtering if specified
      if (allowedChars && !allowedChars.test(value)) {
        value = value.replace(new RegExp(`[^${allowedChars.source}]`, 'g'), '');
      }
      
      // Apply length limit
      if (maxLength && value.length > maxLength) {
        value = value.substring(0, maxLength);
      }
      
      // Sanitize input to prevent XSS
      if (sanitize) {
        value = DOMPurify.sanitize(value, { ALLOWED_TAGS: [] });
      }
      
      // Update the actual textarea value
      e.target.value = value;
      
      if (onChange) {
        onChange(e);
      }
    }, [onChange, sanitize, maxLength, allowedChars]);

    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        onChange={handleChange}
        maxLength={maxLength}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
