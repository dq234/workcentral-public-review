import * as React from "react"
import DOMPurify from "dompurify"

import { cn } from "@/lib/utils"

export interface InputProps extends React.ComponentProps<"input"> {
  sanitize?: boolean;
  maxLength?: number;
  allowedChars?: RegExp;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, sanitize = true, maxLength, allowedChars, onChange, ...props }, ref) => {
    const handleChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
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
      if (sanitize && type !== 'password') {
        value = DOMPurify.sanitize(value, { ALLOWED_TAGS: [] });
      }
      
      // Update the actual input value
      e.target.value = value;
      
      if (onChange) {
        onChange(e);
      }
    }, [onChange, sanitize, maxLength, allowedChars, type]);

    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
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
Input.displayName = "Input"

export { Input }
