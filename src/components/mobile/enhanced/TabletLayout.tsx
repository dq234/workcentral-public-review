
import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { cn } from '@/lib/utils';

interface TabletLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  header?: React.ReactNode;
  className?: string;
  sidebarWidth?: 'narrow' | 'medium' | 'wide';
}

export const TabletLayout: React.FC<TabletLayoutProps> = ({
  children,
  sidebar,
  header,
  className,
  sidebarWidth = 'medium'
}) => {
  const isMobile = useIsMobile();
  const { isTablet, orientation } = useMobileDetection();

  const sidebarWidthClasses = {
    narrow: 'w-64',
    medium: 'w-80',
    wide: 'w-96'
  };

  // Mobile layout
  if (isMobile && !isTablet) {
    return (
      <div className={cn('flex flex-col h-full', className)}>
        {header && (
          <div className="flex-shrink-0 border-b bg-background">
            {header}
          </div>
        )}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    );
  }

  // Tablet layout
  return (
    <div className={cn('flex h-full', className)}>
      {sidebar && (
        <div className={cn(
          'flex-shrink-0 border-r bg-background',
          sidebarWidthClasses[sidebarWidth],
          orientation === 'portrait' && 'hidden md:block'
        )}>
          <div className="h-full overflow-auto">
            {sidebar}
          </div>
        </div>
      )}
      
      <div className="flex-1 flex flex-col min-w-0">
        {header && (
          <div className="flex-shrink-0 border-b bg-background">
            {header}
          </div>
        )}
        
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
};
