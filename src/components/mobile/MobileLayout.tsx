
import React from 'react';
import { MobileHeader } from './MobileHeader';
import { MobileNavigation } from './MobileNavigation';
import { MobileOptimizer } from './MobileOptimizer';
import { cn } from '@/lib/utils';

interface MobileLayoutProps {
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

export const MobileLayout: React.FC<MobileLayoutProps> = ({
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
  return (
    <>
      <MobileOptimizer />
      
      <div className="md:hidden min-h-screen bg-background">
        <MobileHeader
          title={title}
          showBackButton={showBackButton}
          onBackClick={onBackClick}
          showSearch={showSearch}
          onSearchClick={onSearchClick}
          rightAction={rightAction}
        />
        
        <main className={cn(
          'pt-14 pb-4',
          !hideNavigation && 'pb-20',
          className
        )}>
          {children}
        </main>
        
        {!hideNavigation && <MobileNavigation />}
      </div>
    </>
  );
};
