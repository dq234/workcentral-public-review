/**
 * Notification Status Indicator
 * Shows users when notifications are being processed for visitor operations
 */

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Mail, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  MessageSquare,
  RefreshCw
} from 'lucide-react';

interface NotificationIndicatorProps {
  /** Show when operation completes to indicate notifications are queued */
  showQueued?: boolean;
  /** Show processing indicator */
  showProcessing?: boolean;
  /** Show when notifications are sent */
  showSent?: boolean;
  /** Show when there are notification errors */
  showError?: boolean;
  /** Notification count or details */
  notificationCount?: number;
  /** Custom message */
  message?: string;
  /** Compact mode for inline display */
  compact?: boolean;
}

export function NotificationIndicator({
  showQueued = false,
  showProcessing = false,
  showSent = false,
  showError = false,
  notificationCount = 0,
  message,
  compact = false
}: NotificationIndicatorProps) {
  // Don't render if no state is active
  if (!showQueued && !showProcessing && !showSent && !showError) {
    return null;
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {showQueued && (
          <Badge variant="secondary" className="text-xs">
            <Clock className="h-3 w-3 mr-1" />
            Notifications Queued
          </Badge>
        )}
        
        {showProcessing && (
          <Badge variant="default" className="text-xs">
            <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
            Sending
          </Badge>
        )}
        
        {showSent && (
          <Badge variant="default" className="text-xs">
            <CheckCircle className="h-3 w-3 mr-1" />
            Sent
          </Badge>
        )}
        
        {showError && (
          <Badge variant="destructive" className="text-xs">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Failed
          </Badge>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {showQueued && (
        <Alert className="border-blue-200 bg-blue-50">
          <Mail className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <span>
                {message || `Notifications have been queued for delivery${notificationCount > 0 ? ` (${notificationCount})` : ''}`}
              </span>
              <Badge variant="secondary" className="ml-2">
                <Clock className="h-3 w-3 mr-1" />
                Queued
              </Badge>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {showProcessing && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <span>
                {message || 'Sending notifications...'}
              </span>
              <Badge variant="default" className="ml-2">
                <MessageSquare className="h-3 w-3 mr-1" />
                Sending
              </Badge>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {showSent && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <span>
                {message || `Notifications sent successfully${notificationCount > 0 ? ` (${notificationCount})` : ''}`}
              </span>
              <Badge variant="default" className="ml-2">
                <CheckCircle className="h-3 w-3 mr-1" />
                Sent
              </Badge>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {showError && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <span>
                {message || 'Some notifications failed to send. They will be retried automatically.'}
              </span>
              <Badge variant="destructive" className="ml-2">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Failed
              </Badge>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

/**
 * Simple notification toast-style message
 * For inline feedback after visitor operations
 */
export function NotificationToast({ 
  type = 'queued', 
  count = 0 
}: { 
  type: 'queued' | 'processing' | 'sent' | 'failed';
  count?: number;
}) {
  const getConfig = () => {
    switch (type) {
      case 'queued':
        return {
          icon: <Clock className="h-4 w-4" />,
          className: 'bg-blue-50 border-blue-200 text-blue-800',
          message: 'Notifications queued'
        };
      case 'processing':
        return {
          icon: <RefreshCw className="h-4 w-4 animate-spin" />,
          className: 'bg-yellow-50 border-yellow-200 text-yellow-800',
          message: 'Sending notifications'
        };
      case 'sent':
        return {
          icon: <CheckCircle className="h-4 w-4" />,
          className: 'bg-green-50 border-green-200 text-green-800',
          message: 'Notifications sent'
        };
      case 'failed':
        return {
          icon: <AlertTriangle className="h-4 w-4" />,
          className: 'bg-red-50 border-red-200 text-red-800',
          message: 'Notification failed'
        };
    }
  };

  const config = getConfig();

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-md border text-sm ${config.className}`}>
      {config.icon}
      <span>
        {config.message}
        {count > 0 && ` (${count})`}
      </span>
    </div>
  );
}