import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Wifi, 
  WifiOff, 
  Cloud, 
  CloudOff,
  RefreshCw,
  Database,
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  Upload
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface OfflineItem {
  id: string;
  type: 'contact' | 'deal' | 'activity' | 'note';
  action: 'create' | 'update' | 'delete';
  data: any;
  timestamp: Date;
  syncStatus: 'pending' | 'syncing' | 'synced' | 'error';
}

interface OfflineSyncProps {
  className?: string;
}

export const OfflineSync: React.FC<OfflineSyncProps> = ({ className }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [offlineItems, setOfflineItems] = useState<OfflineItem[]>([]);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [storageInfo, setStorageInfo] = useState({
    used: 0,
    total: 0,
    available: 0
  });

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("Back online - syncing data...");
      startSync();
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      toast.info("Working offline - changes will sync when connected");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Load offline data on mount
    loadOfflineData();
    calculateStorageInfo();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadOfflineData = () => {
    // No offline items — populated when user performs actions while offline
    setOfflineItems([]);
  };

  const calculateStorageInfo = async () => {
    try {
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        const estimate = await navigator.storage.estimate();
        setStorageInfo({
          used: (estimate.usage || 0) / (1024 * 1024), // Convert to MB
          total: (estimate.quota || 0) / (1024 * 1024),
          available: ((estimate.quota || 0) - (estimate.usage || 0)) / (1024 * 1024)
        });
      }
    } catch (error) {
      console.error('Error calculating storage:', error);
    }
  };

  const startSync = async () => {
    if (!isOnline || isSyncing) return;

    setIsSyncing(true);
    setSyncProgress(0);

    const pendingItems = offlineItems.filter(item => item.syncStatus === 'pending');
    
    for (let i = 0; i < pendingItems.length; i++) {
      const item = pendingItems[i];
      
      try {
        // Update status to syncing
        setOfflineItems(prev => 
          prev.map(prevItem => 
            prevItem.id === item.id 
              ? { ...prevItem, syncStatus: 'syncing' } 
              : prevItem
          )
        );

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Update status to synced
        setOfflineItems(prev => 
          prev.map(prevItem => 
            prevItem.id === item.id 
              ? { ...prevItem, syncStatus: 'synced' } 
              : prevItem
          )
        );

        setSyncProgress(((i + 1) / pendingItems.length) * 100);
        
      } catch (error) {
        console.error('Sync error for item:', item.id, error);
        
        // Update status to error
        setOfflineItems(prev => 
          prev.map(prevItem => 
            prevItem.id === item.id 
              ? { ...prevItem, syncStatus: 'error' } 
              : prevItem
          )
        );
      }
    }

    setIsSyncing(false);
    setLastSyncTime(new Date());
    toast.success("Sync completed successfully");
  };

  const retryFailedSync = () => {
    const failedItems = offlineItems.filter(item => item.syncStatus === 'error');
    
    failedItems.forEach(item => {
      setOfflineItems(prev => 
        prev.map(prevItem => 
          prevItem.id === item.id 
            ? { ...prevItem, syncStatus: 'pending' } 
            : prevItem
        )
      );
    });

    if (isOnline) {
      startSync();
    }
  };

  const clearSyncedItems = () => {
    setOfflineItems(prev => prev.filter(item => item.syncStatus !== 'synced'));
    toast.success("Synced items cleared");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'syncing': return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'synced': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-red-500" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'syncing': return 'bg-blue-100 text-blue-800';
      case 'synced': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'contact': return '👤';
      case 'deal': return '💰';
      case 'activity': return '📞';
      case 'note': return '📝';
      default: return '📄';
    }
  };

  const pendingCount = offlineItems.filter(item => item.syncStatus === 'pending').length;
  const errorCount = offlineItems.filter(item => item.syncStatus === 'error').length;
  const syncedCount = offlineItems.filter(item => item.syncStatus === 'synced').length;

  return (
    <div className={cn("space-y-6", className)}>
      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isOnline ? (
                <>
                  <Wifi className="h-5 w-5 text-green-500" />
                  <span>Online</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-5 w-5 text-red-500" />
                  <span>Offline</span>
                </>
              )}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={startSync}
              disabled={!isOnline || isSyncing}
              className="flex items-center gap-2"
            >
              <RefreshCw className={cn("h-4 w-4", isSyncing && "animate-spin")} />
              Sync Now
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Sync Progress */}
          {isSyncing && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Syncing changes...</span>
                <span>{Math.round(syncProgress)}%</span>
              </div>
              <Progress value={syncProgress} className="h-2" />
            </div>
          )}

          {/* Sync Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{errorCount}</div>
              <p className="text-xs text-muted-foreground">Errors</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{syncedCount}</div>
              <p className="text-xs text-muted-foreground">Synced</p>
            </div>
          </div>

          {lastSyncTime && (
            <p className="text-sm text-muted-foreground text-center">
              Last sync: {lastSyncTime.toLocaleString()}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Storage Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Offline Storage
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Used Storage</span>
            <span className="text-sm font-medium">
              {storageInfo.used.toFixed(1)} MB / {storageInfo.total.toFixed(1)} MB
            </span>
          </div>
          <Progress 
            value={(storageInfo.used / storageInfo.total) * 100} 
            className="h-2" 
          />
          <p className="text-xs text-muted-foreground">
            {storageInfo.available.toFixed(1)} MB available
          </p>
        </CardContent>
      </Card>

      {/* Offline Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Offline Changes</span>
            {syncedCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearSyncedItems}>
                Clear Synced
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {offlineItems.length === 0 ? (
            <div className="text-center py-8">
              <Cloud className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No offline changes</p>
            </div>
          ) : (
            <div className="space-y-3">
              {offlineItems.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="text-lg">{getTypeIcon(item.type)}</div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs">
                        {item.type}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {item.action}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {item.timestamp.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {getStatusIcon(item.syncStatus)}
                    <Badge className={getStatusColor(item.syncStatus)}>
                      {item.syncStatus}
                    </Badge>
                  </div>
                </div>
              ))}

              {errorCount > 0 && (
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={retryFailedSync}
                >
                  Retry Failed Items ({errorCount})
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};