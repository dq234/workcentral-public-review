/**
 * Coworking Notifications Page
 * Route: /app/coworking/notifications
 * View and manage notifications
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Calendar,
  Check,
  CheckCheck,
  ChevronRight,
  CreditCard,
  Loader2,
  Sparkles,
  Users,
  AlertCircle,
  CheckCircle,
  Info,
  AlertTriangle
} from 'lucide-react';
import { useNotifications, type UserNotification } from '@/hooks/notifications/useNotifications';
import { formatDistanceToNow } from 'date-fns';

const severityConfig = {
  info: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  success: { icon: CheckCircle, color: 'text-secondary', bg: 'bg-secondary/10' },
  warning: { icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  critical: { icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10' }
};

const categoryConfig = {
  billing: { icon: CreditCard, label: 'Billing' },
  coworking: { icon: Sparkles, label: 'Coworking' },
  community: { icon: Users, label: 'Community' },
  events: { icon: Calendar, label: 'Events' },
  system: { icon: Bell, label: 'System' }
};

const NotificationItem = ({
  notification,
  onMarkRead
}: {
  notification: UserNotification;
  onMarkRead: (id: string) => void;
}) => {
  const navigate = useNavigate();
  const severity = severityConfig[notification.severity];
  const category = categoryConfig[notification.category];
  const SeverityIcon = severity.icon;

  const handleClick = () => {
    if (!notification.is_read) {
      onMarkRead(notification.id);
    }
    if (notification.cta_url) {
      navigate(notification.cta_url);
    }
  };

  return (
    <div 
      className={`p-4 border-b last:border-b-0 cursor-pointer transition-colors ${
        notification.is_read ? 'bg-background' : 'bg-muted/30'
      } hover:bg-muted/50`}
      onClick={handleClick}
    >
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${severity.bg}`}>
          <SeverityIcon className={`h-5 w-5 ${severity.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className={`font-medium text-sm ${notification.is_read ? 'text-muted-foreground' : ''}`}>
                {notification.title}
              </h3>
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {notification.body}
              </p>
            </div>
            {!notification.is_read && (
              <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-2" />
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="text-xs capitalize">
              {category.label}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
            </span>
          </div>
        </div>
        {notification.cta_url && (
          <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
        )}
      </div>
    </div>
  );
};

const EmptyState = ({ category }: { category: string }) => (
  <div className="text-center py-12">
    <BellOff className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
    <h3 className="font-medium mb-2">No Notifications</h3>
    <p className="text-sm text-muted-foreground">
      {category === 'all' 
        ? "You're all caught up!"
        : `No ${category} notifications yet`}
    </p>
  </div>
);

const CoworkingNotificationsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const { 
    notifications, 
    groupedNotifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
    isMarkingAllRead
  } = useNotifications();

  const filteredNotifications = activeTab === 'all' 
    ? notifications 
    : groupedNotifications[activeTab] || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4">
        <Skeleton className="h-10 w-32 mb-6" />
        {[1, 2, 3, 4, 5].map(i => (
          <Skeleton key={i} className="h-20 w-full mb-2" />
        ))}
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Notifications | WorkCentral</title>
        <meta name="description" content="Your notifications" />
      </Helmet>

      <div className="min-h-screen bg-background pb-20">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link to="/app/coworking">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-lg font-bold">Notifications</h1>
                {unreadCount > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {unreadCount} unread
                  </p>
                )}
              </div>
            </div>
            {unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => markAllAsRead()}
                disabled={isMarkingAllRead}
              >
                {isMarkingAllRead ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <CheckCheck className="h-4 w-4 mr-1" />
                    Mark all read
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="px-4 py-2 border-b overflow-x-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="h-9">
              <TabsTrigger value="all" className="text-xs px-3">
                All
                {notifications.length > 0 && (
                  <Badge variant="secondary" className="ml-1 h-4 px-1 text-[10px]">
                    {notifications.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="billing" className="text-xs px-3">
                <CreditCard className="h-3 w-3 mr-1" />
                Billing
              </TabsTrigger>
              <TabsTrigger value="coworking" className="text-xs px-3">
                <Sparkles className="h-3 w-3 mr-1" />
                Coworking
              </TabsTrigger>
              <TabsTrigger value="community" className="text-xs px-3">
                <Users className="h-3 w-3 mr-1" />
                Community
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Notification List */}
        <div>
          {filteredNotifications.length === 0 ? (
            <EmptyState category={activeTab} />
          ) : (
            filteredNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onMarkRead={markAsRead}
              />
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default CoworkingNotificationsPage;
