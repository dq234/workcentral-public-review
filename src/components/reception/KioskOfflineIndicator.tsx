import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { WifiOff, RefreshCw, CheckCircle, Clock } from 'lucide-react';

interface KioskOfflineIndicatorProps {
  isOnline: boolean;
  pendingCount: number;
  isSyncing: boolean;
  onSyncNow?: () => void;
}

export const KioskOfflineIndicator: React.FC<KioskOfflineIndicatorProps> = ({
  isOnline,
  pendingCount,
  isSyncing,
  onSyncNow,
}) => {
  // Don't show anything if online and no pending
  if (isOnline && pendingCount === 0) {
    return null;
  }

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
      isOnline 
        ? 'bg-amber-50 border border-amber-200' 
        : 'bg-red-50 border border-red-200'
    }`}>
      {!isOnline ? (
        <>
          <WifiOff className="h-4 w-4 text-red-500" />
          <span className="text-sm font-medium text-red-700">
            Offline Mode
          </span>
        </>
      ) : (
        <>
          <Clock className="h-4 w-4 text-amber-500" />
          <span className="text-sm font-medium text-amber-700">
            Syncing...
          </span>
        </>
      )}

      {pendingCount > 0 && (
        <Badge variant="secondary" className={`${
          isOnline ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
        }`}>
          {pendingCount} pending
        </Badge>
      )}

      {isOnline && pendingCount > 0 && onSyncNow && (
        <Button
          size="sm"
          variant="ghost"
          onClick={onSyncNow}
          disabled={isSyncing}
          className="h-7 px-2"
        >
          <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
        </Button>
      )}
    </div>
  );
};

export default KioskOfflineIndicator;
