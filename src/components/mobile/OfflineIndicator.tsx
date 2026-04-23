import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { WifiOff, Wifi, RotateCw } from 'lucide-react';
import { useGlobalMobile } from './GlobalMobileProvider';
import { cn } from '@/lib/utils';

export const OfflineIndicator: React.FC = () => {
  const { isOnline, pendingSync } = useGlobalMobile();

  if (isOnline && pendingSync === 0) {
    return null;
  }

  return (
    <div className="fixed top-16 left-4 right-4 z-40 animate-fade-in">
      <Card className={cn(
        "border-none shadow-sm",
        !isOnline ? "bg-destructive/10 border-destructive/20" : "bg-warning/10 border-warning/20"
      )}>
        <CardContent className="p-3">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              {!isOnline ? (
                <WifiOff className="w-4 h-4 text-destructive" />
              ) : (
                <Wifi className="w-4 h-4 text-success" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {!isOnline ? 'Offline' : 'Online'}
                </span>
                
                {pendingSync > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    <RotateCw className="w-3 h-3 mr-1" />
                    {pendingSync} pending
                  </Badge>
                )}
              </div>
              
              <p className="text-xs text-muted-foreground mt-1">
                {!isOnline 
                  ? 'You\'re offline. Changes will sync when you\'re back online.'
                  : pendingSync > 0 
                    ? 'Syncing changes...'
                    : 'All changes are saved.'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};