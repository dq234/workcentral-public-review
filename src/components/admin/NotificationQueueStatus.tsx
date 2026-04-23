/**
 * Notification Queue Status Component
 * Shows queue statistics and allows manual processing
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  RefreshCw, 
  Play, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Mail,
  MessageSquare,
  XCircle
} from 'lucide-react';
import { useNotificationQueue, NotificationQueueUtils } from '@/hooks/useNotificationQueue';

export function NotificationQueueStatus() {
  const { 
    stats, 
    isLoading, 
    refreshStats, 
    triggerProcessing, 
    processingLoading 
  } = useNotificationQueue();

  const queueHealth = NotificationQueueUtils.getQueueHealth(stats);
  const pendingCount = NotificationQueueUtils.getPendingCount(stats);
  const failedCount = NotificationQueueUtils.getFailedCount(stats);
  const formattedStats = NotificationQueueUtils.formatStats(stats);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'processing': return <RefreshCw className="h-4 w-4 animate-spin" />;
      case 'sent': return <CheckCircle className="h-4 w-4" />;
      case 'failed': return <XCircle className="h-4 w-4" />;
      default: return <Mail className="h-4 w-4" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'processing': return 'default';
      case 'sent': return 'default';
      case 'failed': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          Notification Queue
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refreshStats()}
            disabled={isLoading}
            className="h-8"
          >
            <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => triggerProcessing(false)}
            disabled={processingLoading}
            className="h-8"
          >
            <Play className={`h-3 w-3 ${processingLoading ? 'animate-spin' : ''}`} />
            Process
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Queue Health Status */}
        <Alert className={`mb-4 ${queueHealth.status === 'warning' ? 'border-yellow-200 bg-yellow-50' : 'border-green-200 bg-green-50'}`}>
          <div className="flex items-center gap-2">
            {queueHealth.status === 'warning' ? (
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
            ) : (
              <CheckCircle className="h-4 w-4 text-green-600" />
            )}
            <AlertDescription className="text-sm">
              {queueHealth.message}
            </AlertDescription>
          </div>
        </Alert>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {pendingCount}
            </div>
            <div className="text-xs text-blue-600 font-medium">
              Pending
            </div>
          </div>
          <div className="text-center p-3 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">
              {failedCount}
            </div>
            <div className="text-xs text-red-600 font-medium">
              Failed
            </div>
          </div>
        </div>

        {/* Detailed Stats */}
        {formattedStats.length > 0 ? (
          <div className="space-y-2">
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Queue Details
            </div>
            {formattedStats.map((stat) => (
              <div key={stat.status} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-md">
                <div className="flex items-center gap-3">
                  {getStatusIcon(stat.status)}
                  <div className="flex flex-col">
                    <div className="text-sm font-medium">
                      {stat.statusLabel}
                    </div>
                    {stat.oldestAge && (
                      <div className="text-xs text-gray-500">
                        Oldest: {stat.oldestAge}
                      </div>
                    )}
                  </div>
                </div>
                <Badge 
                  variant={getStatusVariant(stat.status)}
                  className="text-xs"
                >
                  {stat.count}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Loading queue statistics...
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Mail className="h-8 w-8 text-gray-300" />
                <div className="text-sm">No notifications in queue</div>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons for Issues */}
        {failedCount > 0 && (
          <div className="mt-4 pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => triggerProcessing(true)}
              disabled={processingLoading}
              className="w-full"
            >
              <RefreshCw className={`h-3 w-3 mr-2 ${processingLoading ? 'animate-spin' : ''}`} />
              Process All (Including Retries)
            </Button>
          </div>
        )}

        {/* Last Updated Info */}
        <div className="mt-4 pt-4 border-t">
          <div className="text-xs text-gray-500 text-center">
            Auto-refreshes every 30 seconds
          </div>
        </div>
      </CardContent>
    </Card>
  );
}