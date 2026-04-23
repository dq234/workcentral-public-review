
import React from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TouchOptimizedButtonProps extends ButtonProps {
  children: React.ReactNode;
}

export const TouchOptimizedButton: React.FC<TouchOptimizedButtonProps> = ({
  children,
  className,
  ...props
}) => {
  return (
    <Button
      className={cn(
        'touch-target min-h-[44px] min-w-[44px] active:scale-95 transition-transform',
        className
      )}
      {...props}
    >
      {children}
    </Button>
  );
};
