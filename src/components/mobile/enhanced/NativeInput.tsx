
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface NativeInputProps extends React.ComponentProps<"input"> {
  label?: string;
  error?: string;
  helperText?: string;
  touchOptimized?: boolean;
  autoResize?: boolean;
}

export const NativeInput: React.FC<NativeInputProps> = ({
  label,
  error,
  helperText,
  touchOptimized = true,
  autoResize = false,
  className,
  id,
  ...props
}) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="w-full space-y-2">
      {label && (
        <Label 
          htmlFor={inputId}
          className="text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
        </Label>
      )}
      
      <Input
        id={inputId}
        className={cn(
          touchOptimized && [
            'min-h-[44px] text-base', // Prevent iOS zoom
            'focus:ring-2 focus:ring-primary focus:border-transparent',
            'transition-all duration-200'
          ],
          autoResize && 'resize-none overflow-hidden',
          error && 'border-red-500 focus:ring-red-500',
          className
        )}
        {...props}
      />
      
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {helperText}
        </p>
      )}
    </div>
  );
};
