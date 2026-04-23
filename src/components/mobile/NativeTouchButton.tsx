
import React from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { NativeFeatures } from '@/services/native/nativeFeatures';
import { isNativeApp } from '@/utils/capacitor/platformDetector';
import { cn } from '@/lib/utils';

interface NativeTouchButtonProps extends ButtonProps {
  children: React.ReactNode;
  hapticStyle?: 'light' | 'medium' | 'heavy';
}

export const NativeTouchButton: React.FC<NativeTouchButtonProps> = ({
  children,
  className,
  onClick,
  hapticStyle = 'medium',
  ...props
}) => {
  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    // Add haptic feedback for native apps
    if (isNativeApp()) {
      await NativeFeatures.hapticFeedback(hapticStyle);
    }
    
    onClick?.(event);
  };

  return (
    <Button
      className={cn(
        'touch-target min-h-[44px] min-w-[44px] active:scale-95 transition-transform',
        className
      )}
      onClick={handleClick}
      {...props}
    >
      {children}
    </Button>
  );
};
