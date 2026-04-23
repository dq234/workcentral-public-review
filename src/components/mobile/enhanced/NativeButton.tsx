
import React from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { NativeFeatures } from '@/services/native/nativeFeatures';
import { isNativeApp } from '@/utils/capacitor/platformDetector';
import { cn } from '@/lib/utils';

interface NativeButtonProps extends ButtonProps {
  children: React.ReactNode;
  hapticStyle?: 'light' | 'medium' | 'heavy';
  touchFeedback?: boolean;
  gestureEnabled?: boolean;
}

export const NativeButton: React.FC<NativeButtonProps> = ({
  children,
  className,
  onClick,
  hapticStyle = 'medium',
  touchFeedback = true,
  gestureEnabled = true,
  disabled,
  ...props
}) => {
  const [isPressed, setIsPressed] = React.useState(false);

  const handleTouchStart = () => {
    if (!disabled && touchFeedback) {
      setIsPressed(true);
    }
  };

  const handleTouchEnd = () => {
    setIsPressed(false);
  };

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    // Add haptic feedback for native apps
    if (isNativeApp() && !disabled) {
      await NativeFeatures.hapticFeedback(hapticStyle);
    }
    
    onClick?.(event);
  };

  return (
    <Button
      className={cn(
        'touch-target min-h-[44px] min-w-[44px] transition-all duration-150',
        'active:scale-95 select-none',
        touchFeedback && isPressed && 'bg-opacity-80 shadow-inner',
        gestureEnabled && 'touch-manipulation',
        className
      )}
      onClick={handleClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      disabled={disabled}
      {...props}
    >
      {children}
    </Button>
  );
};
