import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bell, 
  BellOff, 
  Download, 
  Upload, 
  Wifi, 
  WifiOff,
  HardDrive,
  Trash2,
  Settings,
  TestTube,
  Smartphone
} from 'lucide-react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useOfflineSync } from '@/hooks/useOfflineSync';
import { cn } from '@/lib/utils';

interface MobileNotificationCenterProps {
  className?: string;
}

export const MobileNotificationCenter: React.FC<MobileNotificationCenterProps> = ({
  className
}) => {
  const {
    isSupported: pushSupported,
    isSubscribed,
    preferences,
    isLoading: pushLoading,
    subscribe,
    unsubscribe,
    updatePreferences,
    sendTestNotification
  } = usePushNotifications();

  const {
    isOnline,
    syncProgress,
    isSyncing,
    totalOfflineSize,
    syncPendingChanges,
    clearOfflineContent,
    getOfflineStats
  } = useOfflineSync();

  const [activeTab, setActiveTab] = useState('notifications');
  const offlineStats = getOfflineStats();

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Card className={cn("w-full max-w-2xl mx-auto", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="h-5 w-5" />
          Mobile Settings
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="offline" className="flex items-center gap-2">
              {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
              Offline
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notifications" className="space-y-6">
            {/* Push Notification Status */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Push Notifications</h3>
                  <p className="text-sm text-muted-foreground">
                    {pushSupported 
                      ? "Get notified about course updates and deadlines"
                      : "Not supported on this device"
                    }
                  </p>
                </div>
                <Badge variant={isSubscribed ? "default" : "secondary"}>
                  {isSubscribed ? "Enabled" : "Disabled"}
                </Badge>
              </div>

              {pushSupported && (
                <div className="flex gap-2">
                  {!isSubscribed ? (
                    <Button 
                      onClick={subscribe} 
                      disabled={pushLoading}
                      className="flex items-center gap-2"
                    >
                      <Bell className="h-4 w-4" />
                      Enable Notifications
                    </Button>
                  ) : (
                    <>
                      <Button 
                        variant="outline"
                        onClick={unsubscribe} 
                        disabled={pushLoading}
                        className="flex items-center gap-2"
                      >
                        <BellOff className="h-4 w-4" />
                        Disable
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={sendTestNotification}
                        className="flex items-center gap-2"
                      >
                        <TestTube className="h-4 w-4" />
                        Test
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Notification Preferences */}
            {preferences && isSubscribed && (
              <div className="space-y-4">
                <h3 className="font-semibold">Notification Types</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="course-updates">Course Updates</Label>
                    <Switch
                      id="course-updates"
                      checked={preferences.course_updates}
                      onCheckedChange={(checked) => 
                        updatePreferences({ course_updates: checked })
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="workshop-reminders">Workshop Reminders</Label>
                    <Switch
                      id="workshop-reminders"
                      checked={preferences.workshop_reminders}
                      onCheckedChange={(checked) => 
                        updatePreferences({ workshop_reminders: checked })
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="assignment-deadlines">Assignment Deadlines</Label>
                    <Switch
                      id="assignment-deadlines"
                      checked={preferences.assignment_deadlines}
                      onCheckedChange={(checked) => 
                        updatePreferences({ assignment_deadlines: checked })
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="social-interactions">Social Interactions</Label>
                    <Switch
                      id="social-interactions"
                      checked={preferences.social_interactions}
                      onCheckedChange={(checked) => 
                        updatePreferences({ social_interactions: checked })
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="achievements">Achievements</Label>
                    <Switch
                      id="achievements"
                      checked={preferences.achievements}
                      onCheckedChange={(checked) => 
                        updatePreferences({ achievements: checked })
                      }
                    />
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="offline" className="space-y-6">
            {/* Connection Status */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
              {isOnline ? (
                <>
                  <Wifi className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="font-medium">Connected</p>
                    <p className="text-sm text-muted-foreground">All features available</p>
                  </div>
                </>
              ) : (
                <>
                  <WifiOff className="h-5 w-5 text-orange-500" />
                  <div>
                    <p className="font-medium">Offline Mode</p>
                    <p className="text-sm text-muted-foreground">Using cached content</p>
                  </div>
                </>
              )}
            </div>

            {/* Sync Status */}
            {isSyncing && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-medium">Syncing changes...</p>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(syncProgress)}%
                  </span>
                </div>
                <Progress value={syncProgress} className="h-2" />
              </div>
            )}

            {/* Offline Content Stats */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2">
                <HardDrive className="h-4 w-4" />
                Offline Content
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <p className="text-2xl font-bold">{offlineStats.totalItems}</p>
                  <p className="text-sm text-muted-foreground">Items Cached</p>
                </div>
                <div className="text-center p-3 bg-muted/30 rounded-lg">
                  <p className="text-2xl font-bold">{offlineStats.totalSizeMB}MB</p>
                  <p className="text-sm text-muted-foreground">Storage Used</p>
                </div>
              </div>

              {offlineStats.pendingSyncItems > 0 && (
                <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
                  <div className="flex items-center gap-2">
                    <Upload className="h-4 w-4 text-orange-600" />
                    <p className="font-medium text-orange-800 dark:text-orange-200">
                      {offlineStats.pendingSyncItems} changes waiting to sync
                    </p>
                  </div>
                </div>
              )}

              {/* Content Type Breakdown */}
              {offlineStats.totalItems > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Cached by type:</p>
                  <div className="space-y-1">
                    {Object.entries(offlineStats.byType).map(([type, count]) => (
                      <div key={type} className="flex justify-between text-sm">
                        <span className="capitalize">{type.replace('_', ' ')}</span>
                        <span>{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              {isOnline && offlineStats.pendingSyncItems > 0 && (
                <Button
                  onClick={syncPendingChanges}
                  disabled={isSyncing}
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Sync Now
                </Button>
              )}
              
              {offlineStats.totalItems > 0 && (
                <Button
                  variant="outline"
                  onClick={clearOfflineContent}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear Cache
                </Button>
              )}
            </div>

            {/* Offline Tips */}
            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                Offline Learning Tips
              </h4>
              <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                <li>• Download courses before traveling</li>
                <li>• Video content is cached automatically</li>
                <li>• Your progress is saved offline</li>
                <li>• Changes sync when you're back online</li>
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};