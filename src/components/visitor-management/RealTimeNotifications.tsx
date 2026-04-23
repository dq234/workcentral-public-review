import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bell, X, Clock, AlertTriangle, UserPlus, Shield } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Notification {
  id: string;
  type: 'visitor_checkin' | 'security_alert' | 'system_update' | 'host_notification';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  read: boolean;
  data?: any;
}

export const RealTimeNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Subscribe to real-time notifications
    const channel = supabase
      .channel('visitor_notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'visitor_visits'
      }, (payload) => {
        const newNotification: Notification = {
          id: payload.new.id,
          type: 'visitor_checkin',
          title: 'New Visitor Check-in',
          message: `Visitor has checked in at ${new Date().toLocaleTimeString()}`,
          priority: 'medium',
          created_at: new Date().toISOString(),
          read: false,
          data: payload.new
        };
        
        setNotifications(prev => [newNotification, ...prev.slice(0, 9)]);
        toast.success('New visitor checked in');
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'visitor_security_checks'
      }, (payload) => {
        const newNotification: Notification = {
          id: payload.new.id,
          type: 'security_alert',
          title: 'Security Check Alert',
          message: `Security check ${payload.new.status} for visitor`,
          priority: payload.new.status === 'failed' ? 'high' : 'low',
          created_at: new Date().toISOString(),
          read: false,
          data: payload.new
        };
        
        setNotifications(prev => [newNotification, ...prev.slice(0, 9)]);
        
        if (payload.new.status === 'failed') {
          toast.error('Security check failed');
        }
      })
      .subscribe();

    // Load initial notifications
    loadInitialNotifications();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadInitialNotifications = async () => {
    // Notifications are populated by real-time Supabase subscriptions above
    setNotifications([]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'visitor_checkin':
        return <UserPlus className="h-4 w-4" />;
      case 'security_alert':
        return <Shield className="h-4 w-4" />;
      case 'system_update':
        return <Clock className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'text-red-600 bg-red-50';
      case 'high':
        return 'text-orange-600 bg-orange-50';
      case 'medium':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      {/* Notification Bell */}
      <div className="relative">
        <Button
          onClick={() => setIsVisible(!isVisible)}
          variant="outline"
          size="sm"
          className="relative"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-2 -right-2 h-5 w-5 text-xs p-0 flex items-center justify-center"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </div>

      {/* Notification Panel */}
      {isVisible && (
        <Card className="absolute top-12 right-0 w-80 max-h-96 overflow-y-auto shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Notifications</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsVisible(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {notifications.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No notifications
              </p>
            ) : (
              <div className="space-y-2">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      notification.read ? 'bg-gray-50' : 'bg-white'
                    } ${getPriorityColor(notification.priority)}`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-2 flex-1">
                        {getNotificationIcon(notification.type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {notification.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {notification.message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(notification.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          dismissNotification(notification.id);
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};