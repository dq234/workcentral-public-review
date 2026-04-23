/**
 * Cloud Sync Status Indicator
 * Shows orange when offline/pending, green when synced
 */

import React from 'react';
import { Cloud, CloudOff, RefreshCw, AlertCircle } from 'lucide-react';
import { useAttendanceOfflineSync, AttendanceSyncStatus } from '@/hooks/useAttendanceOfflineSync';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';

interface SyncStatusIndicatorProps {
  className?: string;
  showLabel?: boolean;
}

const SyncStatusIndicator: React.FC<SyncStatusIndicatorProps> = ({
  className,
  showLabel = false,
}) => {
  const {
    isOnline,
    syncStatus,
    pendingCount,
    failedCount,
    lastSyncTime,
    triggerSync,
    isSyncing,
  } = useAttendanceOfflineSync();

  const getStatusConfig = () => {
    if (!isOnline) {
      return {
        icon: CloudOff,
        color: 'text-warning',
        bgColor: 'bg-warning/20',
        label: 'Offline',
        description: `${pendingCount} item${pendingCount !== 1 ? 's' : ''} waiting to sync`,
      };
    }

    if (syncStatus === 'syncing' || isSyncing) {
      return {
        icon: RefreshCw,
        color: 'text-info',
        bgColor: 'bg-info/20',
        label: 'Syncing...',
        description: 'Synchronizing with server',
        animate: true,
      };
    }

    if (failedCount > 0) {
      return {
        icon: AlertCircle,
        color: 'text-destructive',
        bgColor: 'bg-destructive/20',
        label: 'Sync Error',
        description: `${failedCount} item${failedCount !== 1 ? 's' : ''} failed to sync`,
      };
    }

    if (pendingCount > 0) {
      return {
        icon: Cloud,
        color: 'text-warning',
        bgColor: 'bg-warning/20',
        label: 'Pending',
        description: `${pendingCount} item${pendingCount !== 1 ? 's' : ''} waiting`,
      };
    }

    return {
      icon: Cloud,
      color: 'text-success',
      bgColor: 'bg-success/20',
      label: 'Synced',
      description: lastSyncTime
        ? `Last synced ${lastSyncTime.toLocaleTimeString()}`
        : 'All data synchronized',
    };
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  const handleClick = () => {
    if (isOnline && pendingCount > 0) {
      triggerSync();
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              'gap-2 px-2',
              config.bgColor,
              className
            )}
            onClick={handleClick}
            disabled={!isOnline || pendingCount === 0}
          >
            <Icon
              className={cn(
                'h-4 w-4',
                config.color,
                config.animate && 'animate-spin'
              )}
            />
            {showLabel && (
              <span className={cn('text-sm font-medium', config.color)}>
                {config.label}
              </span>
            )}
            {pendingCount > 0 && !showLabel && (
              <span className={cn(
                'text-xs font-semibold px-1.5 py-0.5 rounded-full',
                config.bgColor,
                config.color
              )}>
                {pendingCount}
              </span>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold">{config.label}</p>
            <p className="text-sm text-muted-foreground">{config.description}</p>
            {isOnline && pendingCount > 0 && (
              <p className="text-xs text-primary">Click to sync now</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default SyncStatusIndicator;
