
import React, { useEffect } from 'react';
import { MobileHeader } from './MobileHeader';
import { MobileNavigation } from './MobileNavigation';
import { MobileOptimizer } from './MobileOptimizer';
import { NativeFeatures } from '@/services/native/nativeFeatures';
import { isNativeApp } from '@/utils/capacitor/platformDetector';
import { cn } from '@/lib/utils';

interface NativeMobileLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
  showSearch?: boolean;
  onSearchClick?: () => void;
  rightAction?: React.ReactNode;
  hideNavigation?: boolean;
  className?: string;
}

export const NativeMobileLayout: React.FC<NativeMobileLayoutProps> = ({
  children,
  title,
  showBackButton,
  onBackClick,
  showSearch,
  onSearchClick,
  rightAction,
  hideNavigation = false,
  className
}) => {
  useEffect(() => {
    // Set up native app styling
    if (isNativeApp()) {
      NativeFeatures.setStatusBarColor('#f7db15');
      NativeFeatures.setStatusBarStyle('dark');
    }
  }, []);

  const handleBackClick = () => {
    if (isNativeApp()) {
      NativeFeatures.hapticFeedback('light');
    }
    onBackClick?.();
  };

  return (
    <>
      <MobileOptimizer />
      
      <div className="md:hidden min-h-screen bg-background">
        <MobileHeader
          title={title}
          showBackButton={showBackButton}
          onBackClick={handleBackClick}
          showSearch={showSearch}
          onSearchClick={onSearchClick}
          rightAction={rightAction}
        />
        
        <main className={cn(
          'pt-14 pb-4',
          !hideNavigation && 'pb-20',
          isNativeApp() && 'pt-16', // Extra padding for native status bar
          className
        )}>
          {children}
        </main>
        
        {!hideNavigation && <MobileNavigation />}
      </div>
    </>
  );
};
