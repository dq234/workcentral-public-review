
import React from 'react';
import { cn } from '@/lib/utils';
import { isNativeApp } from '@/utils/capacitor/platformDetector';

interface MobileSafeAreaProps {
  children: React.ReactNode;
  className?: string;
  top?: boolean;
  bottom?: boolean;
  left?: boolean;
  right?: boolean;
}

export const MobileSafeArea: React.FC<MobileSafeAreaProps> = ({
  children,
  className,
  top = true,
  bottom = true,
  left = true,
  right = true
}) => {
  const safeAreaClasses = cn(
    'mobile-safe-area',
    {
      'pt-safe-top': top && isNativeApp(),
      'pb-safe-bottom': bottom && isNativeApp(),
      'pl-safe-left': left && isNativeApp(),
      'pr-safe-right': right && isNativeApp(),
    },
    className
  );

  return (
    <div className={safeAreaClasses} style={{
      paddingTop: top ? 'env(safe-area-inset-top, 0px)' : undefined,
      paddingBottom: bottom ? 'env(safe-area-inset-bottom, 0px)' : undefined,
      paddingLeft: left ? 'env(safe-area-inset-left, 0px)' : undefined,
      paddingRight: right ? 'env(safe-area-inset-right, 0px)' : undefined,
    }}>
      {children}
    </div>
  );
};
