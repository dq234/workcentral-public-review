
import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MoreVertical, Maximize2, Minimize2, RefreshCw } from 'lucide-react';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { cn } from '@/lib/utils';

interface ResponsiveDashboardWidgetProps {
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  refreshable?: boolean;
  onRefresh?: () => void;
  expandable?: boolean;
  className?: string;
  size?: 'small' | 'medium' | 'large' | 'auto';
  loading?: boolean;
}

export const ResponsiveDashboardWidget: React.FC<ResponsiveDashboardWidgetProps> = ({
  title,
  children,
  actions,
  refreshable = false,
  onRefresh,
  expandable = false,
  className,
  size = 'auto',
  loading = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { isMobile, isTablet, screenSize } = useMobileDetection();
  const widgetRef = useRef<HTMLDivElement>(null);

  const handleRefresh = async () => {
    if (onRefresh && !isRefreshing) {
      setIsRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setTimeout(() => setIsRefreshing(false), 500);
      }
    }
  };

  const getSizeClasses = () => {
    if (isExpanded) return 'col-span-full row-span-full';
    
    switch (size) {
      case 'small':
        return isMobile ? 'col-span-1' : isTablet ? 'col-span-1' : 'col-span-1';
      case 'medium':
        return isMobile ? 'col-span-1' : isTablet ? 'col-span-2' : 'col-span-2';
      case 'large':
        return isMobile ? 'col-span-1' : isTablet ? 'col-span-3' : 'col-span-3';
      default:
        return isMobile ? 'col-span-1' : 'col-span-2';
    }
  };

  const getHeightClasses = () => {
    if (isExpanded) return 'h-full';
    
    switch (size) {
      case 'small':
        return 'h-48';
      case 'medium':
        return 'h-64';
      case 'large':
        return 'h-80';
      default:
        return 'h-64';
    }
  };

  return (
    <Card 
      ref={widgetRef}
      className={cn(
        'transition-all duration-300 relative',
        getSizeClasses(),
        getHeightClasses(),
        isExpanded && 'fixed inset-4 z-50 shadow-2xl',
        loading && 'opacity-75',
        className
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className={cn(
          'font-medium truncate',
          isMobile ? 'text-sm' : 'text-base'
        )}>
          {title}
        </CardTitle>
        
        <div className="flex items-center space-x-1">
          {refreshable && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="h-8 w-8"
            >
              <RefreshCw className={cn(
                'h-4 w-4',
                isRefreshing && 'animate-spin'
              )} />
            </Button>
          )}
          
          {expandable && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-8 w-8"
            >
              {isExpanded ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>
          )}
          
          {actions && (
            <div className="flex items-center">
              {actions}
            </div>
          )}
          
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className={cn(
        'h-full overflow-auto',
        isExpanded ? 'pb-16' : 'pb-4'
      )}>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
};
