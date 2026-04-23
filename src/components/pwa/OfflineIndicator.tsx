import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { WifiOff, Wifi, RefreshCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showOfflineActions, setShowOfflineActions] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowOfflineActions(false);
      toast.success('Connection restored! Syncing data...', {
        icon: <Wifi className="h-4 w-4" />
      });
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflineActions(true);
      toast.error('Connection lost. Working offline.', {
        icon: <WifiOff className="h-4 w-4" />
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleRetryConnection = () => {
    if (navigator.onLine) {
      toast.success('Connection is active!');
      setIsOnline(true);
      setShowOfflineActions(false);
    } else {
      toast.error('Still offline. Please check your connection.');
    }
  };

  return (
    <>
      {/* Always visible connection status */}
      <div className="fixed top-4 right-4 z-50">
        <Badge 
          variant={isOnline ? "secondary" : "destructive"}
          className="flex items-center space-x-1"
        >
          {isOnline ? (
            <Wifi className="h-3 w-3" />
          ) : (
            <WifiOff className="h-3 w-3" />
          )}
          <span className="text-xs">
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </Badge>
      </div>

      {/* Offline actions panel */}
      <AnimatePresence>
        {showOfflineActions && (
          <motion.div
            initial={{ opacity: 0, y: -100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -100 }}
            className="fixed top-16 left-4 right-4 z-40 md:left-auto md:right-4 md:w-80"
          >
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                  <div className="flex-1 space-y-2">
                    <h3 className="font-semibold text-sm text-amber-800">
                      Working Offline
                    </h3>
                    <p className="text-xs text-amber-700">
                      Your changes are being saved locally and will sync when connection is restored.
                    </p>
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={handleRetryConnection}
                        className="text-xs border-amber-300 text-amber-700 hover:bg-amber-100"
                      >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Retry
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => setShowOfflineActions(false)}
                        className="text-xs text-amber-700 hover:bg-amber-100"
                      >
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default OfflineIndicator;