
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { WifiOff, Wifi, RefreshCw } from 'lucide-react';
import { offlineSync } from '@/utils/performance/offlineSync';

export const OfflineBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingSync, setPendingSync] = useState(0);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine);
      setShowBanner(!navigator.onLine || pendingSync > 0);
    };

    const updatePendingSync = () => {
      setPendingSync(offlineSync.getPendingCount());
    };

    // Initial check
    updateOnlineStatus();
    updatePendingSync();

    // Event listeners
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    // Check pending sync periodically
    const syncInterval = setInterval(updatePendingSync, 5000);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      clearInterval(syncInterval);
    };
  }, [pendingSync]);

  if (!showBanner) return null;

  return (
    <Card className="fixed top-4 right-4 z-50 max-w-sm shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          {isOnline ? (
            <Wifi className="h-5 w-5 text-green-600" />
          ) : (
            <WifiOff className="h-5 w-5 text-red-600" />
          )}
          
          <div className="flex-1">
            <div className="font-medium text-sm">
              {isOnline ? 'Back Online' : 'Offline Mode'}
            </div>
            
            {pendingSync > 0 && (
              <div className="text-xs text-gray-600 mt-1">
                {pendingSync} item{pendingSync !== 1 ? 's' : ''} pending sync
              </div>
            )}
          </div>
          
          {pendingSync > 0 && (
            <Badge variant="secondary" className="text-xs">
              {pendingSync}
            </Badge>
          )}
          
          {isOnline && pendingSync === 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowBanner(false)}
              className="h-6 w-6 p-0"
            >
              ×
            </Button>
          )}
        </div>
        
        {!isOnline && (
          <div className="mt-3 text-xs text-gray-500">
            Your changes will sync when you're back online
          </div>
        )}
      </CardContent>
    </Card>
  );
};
