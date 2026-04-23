
import React from 'react';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { EnhancedMobileHeader } from './EnhancedMobileHeader';
import { MobileNavigation } from '../MobileNavigation';
import { MobileKeyboardHandler } from '../MobileKeyboardHandler';
import { MobileSafeArea } from '../MobileSafeArea';
import { AdaptiveDashboardGrid } from './AdaptiveDashboardGrid';
import { cn } from '@/lib/utils';

interface MobileDashboardLayoutProps {
  children?: React.ReactNode;
  title?: string;
  showBackButton?: boolean;
  onBackClick?: () => void;
  showSearch?: boolean;
  onSearchClick?: () => void;
  rightAction?: React.ReactNode;
  hideNavigation?: boolean;
  className?: string;
  widgets?: Array<{
    id: string;
    component: React.ReactNode;
    size: 'small' | 'medium' | 'large';
    priority: number;
  }>;
}

export const MobileDashboardLayout: React.FC<MobileDashboardLayoutProps> = ({
  children,
  title,
  showBackButton,
  onBackClick,
  showSearch,
  onSearchClick,
  rightAction,
  hideNavigation = false,
  className,
  widgets = []
}) => {
  const { isMobile } = useMobileDetection();

  if (!isMobile) {
    return (
      <div className={cn('min-h-screen bg-background', className)}>
        {children}
      </div>
    );
  }

  return (
    <MobileKeyboardHandler>
      <MobileSafeArea>
        <div className="md:hidden min-h-screen bg-background">
          <EnhancedMobileHeader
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
            {widgets.length > 0 ? (
              <div className="p-4">
                <AdaptiveDashboardGrid items={widgets} />
              </div>
            ) : (
              children
            )}
          </main>
          
          {!hideNavigation && <MobileNavigation />}
        </div>
      </MobileSafeArea>
    </MobileKeyboardHandler>
  );
};
