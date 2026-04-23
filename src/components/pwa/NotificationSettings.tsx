/**
 * Notification Settings Component
 * Toggle push notification preferences for different event types
 */

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bell, BellOff, Clock, GraduationCap, Megaphone, Loader2 } from 'lucide-react';
import { pushNotificationService, NotificationEventType } from '@/services/pwa/pushNotifications';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface NotificationOption {
  id: NotificationEventType;
  label: string;
  description: string;
  icon: React.ElementType;
}

const notificationOptions: NotificationOption[] = [
  {
    id: 'shift_reminder',
    label: 'Shift Reminders',
    description: 'Get notified 15 minutes before your shift starts',
    icon: Clock,
  },
  {
    id: 'training_due',
    label: 'Training Due Dates',
    description: 'Reminders for upcoming training deadlines',
    icon: GraduationCap,
  },
  {
    id: 'announcement',
    label: 'Announcements',
    description: 'Important company announcements and updates',
    icon: Megaphone,
  },
];

const NotificationSettings: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [subscribedEvents, setSubscribedEvents] = useState<NotificationEventType[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    setIsLoading(true);
    try {
      const perm = await pushNotificationService.getPermissionStatus();
      setPermission(perm);

      const subscribed = await pushNotificationService.isSubscribed();
      setIsSubscribed(subscribed);

      if (subscribed) {
        const events = await pushNotificationService.getSubscribedEvents();
        setSubscribedEvents(events);
      }
    } catch (error) {
      console.error('Failed to load notification status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnableNotifications = async () => {
    setIsUpdating(true);
    try {
      const success = await pushNotificationService.subscribe();
      if (success) {
        setIsSubscribed(true);
        setSubscribedEvents(['shift_reminder', 'training_due', 'announcement']);
        toast.success('Notifications enabled');
      } else {
        toast.error('Failed to enable notifications');
      }
      await loadStatus();
    } catch (error) {
      toast.error('Failed to enable notifications');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDisableNotifications = async () => {
    setIsUpdating(true);
    try {
      const success = await pushNotificationService.unsubscribe();
      if (success) {
        setIsSubscribed(false);
        setSubscribedEvents([]);
        toast.success('Notifications disabled');
      }
    } catch (error) {
      toast.error('Failed to disable notifications');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleEvent = async (eventType: NotificationEventType) => {
    if (!isSubscribed) return;

    setIsUpdating(true);
    try {
      const newEvents = subscribedEvents.includes(eventType)
        ? subscribedEvents.filter(e => e !== eventType)
        : [...subscribedEvents, eventType];

      const success = await pushNotificationService.updateSubscribedEvents(newEvents);
      if (success) {
        setSubscribedEvents(newEvents);
      } else {
        toast.error('Failed to update preferences');
      }
    } catch (error) {
      toast.error('Failed to update preferences');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (permission === 'denied') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellOff className="h-5 w-5 text-muted-foreground" />
            Notifications Blocked
          </CardTitle>
          <CardDescription>
            Push notifications are blocked in your browser settings. 
            Please enable them in your browser to receive alerts.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Push Notifications
            </CardTitle>
            <CardDescription>
              Manage your notification preferences
            </CardDescription>
          </div>
          <Badge
            variant={isSubscribed ? 'default' : 'outline'}
            className={cn(
              isSubscribed && 'bg-success text-success-foreground'
            )}
          >
            {isSubscribed ? 'Enabled' : 'Disabled'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Master toggle */}
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="space-y-1">
            <Label className="text-base font-medium">
              Enable Notifications
            </Label>
            <p className="text-sm text-muted-foreground">
              Receive push notifications on this device
            </p>
          </div>
          {isSubscribed ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDisableNotifications}
              disabled={isUpdating}
            >
              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Disable'}
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleEnableNotifications}
              disabled={isUpdating}
            >
              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Enable'}
            </Button>
          )}
        </div>

        {/* Individual toggles */}
        {isSubscribed && (
          <div className="space-y-4">
            <Label className="text-sm font-medium text-muted-foreground">
              Notification Types
            </Label>
            {notificationOptions.map((option) => {
              const Icon = option.icon;
              const isEnabled = subscribedEvents.includes(option.id);

              return (
                <div
                  key={option.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'p-2 rounded-full',
                      isEnabled ? 'bg-primary/10' : 'bg-muted'
                    )}>
                      <Icon className={cn(
                        'h-4 w-4',
                        isEnabled ? 'text-primary' : 'text-muted-foreground'
                      )} />
                    </div>
                    <div>
                      <Label className="font-medium cursor-pointer">
                        {option.label}
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {option.description}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={isEnabled}
                    onCheckedChange={() => handleToggleEvent(option.id)}
                    disabled={isUpdating}
                  />
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NotificationSettings;
