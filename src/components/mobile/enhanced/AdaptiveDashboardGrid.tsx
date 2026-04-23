
import React from 'react';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { cn } from '@/lib/utils';

interface GridItem {
  id: string;
  component: React.ReactNode;
  size: 'small' | 'medium' | 'large';
  priority: number;
}

interface AdaptiveDashboardGridProps {
  items: GridItem[];
  className?: string;
}

export const AdaptiveDashboardGrid: React.FC<AdaptiveDashboardGridProps> = ({
  items,
  className
}) => {
  const { isMobile, isTablet, screenSize, orientation } = useMobileDetection();

  const getGridClasses = () => {
    if (isMobile) {
      return 'grid-cols-1 gap-4';
    }
    
    if (isTablet) {
      return orientation === 'portrait' 
        ? 'grid-cols-2 gap-4' 
        : 'grid-cols-3 gap-6';
    }
    
    // Desktop
    switch (screenSize) {
      case 'xl':
        return 'grid-cols-4 gap-6';
      case 'lg':
        return 'grid-cols-3 gap-6';
      default:
        return 'grid-cols-2 gap-4';
    }
  };

  // Sort items by priority for mobile (show most important first)
  const sortedItems = [...items].sort((a, b) => a.priority - b.priority);

  return (
    <div className={cn(
      'grid auto-rows-max',
      getGridClasses(),
      className
    )}>
      {sortedItems.map((item) => (
        <div key={item.id} className="h-fit">
          {item.component}
        </div>
      ))}
    </div>
  );
};
