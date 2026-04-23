import React from 'react';
import { useGlobalMobile } from './GlobalMobileProvider';
import { MobileHeader } from './MobileHeader';
import { MobileNavigation } from './MobileNavigation';
import { cn } from '@/lib/utils';

interface MobileEnhancedLayoutProps {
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

export const MobileEnhancedLayout: React.FC<MobileEnhancedLayoutProps> = ({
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
  const { 
    isMobile, 
    isNative, 
    keyboardVisible, 
    safeAreaInsets,
    hapticFeedback 
  } = useGlobalMobile();

  const handleBackClick = async () => {
    await hapticFeedback('light');
    onBackClick?.();
  };

  if (!isMobile) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div 
      className={cn(
        "min-h-screen bg-background flex flex-col",
        keyboardVisible && "keyboard-visible",
        isNative && "native-app"
      )}
      style={{
        paddingTop: isNative ? safeAreaInsets.top : 0,
        paddingBottom: isNative && !hideNavigation ? safeAreaInsets.bottom : 0,
        paddingLeft: isNative ? safeAreaInsets.left : 0,
        paddingRight: isNative ? safeAreaInsets.right : 0,
      }}
    >
      <MobileHeader
        title={title}
        showBackButton={showBackButton}
        onBackClick={handleBackClick}
        showSearch={showSearch}
        onSearchClick={onSearchClick}
        rightAction={rightAction}
      />
      
      <main 
        className={cn(
          'flex-1 pt-14',
          !hideNavigation && 'pb-20',
          !keyboardVisible && 'pb-4',
          className
        )}
      >
        {children}
      </main>
      
      {!hideNavigation && !keyboardVisible && <MobileNavigation />}
    </div>
  );
};