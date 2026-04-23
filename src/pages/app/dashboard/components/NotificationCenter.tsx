
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, Check, Clock, Info, AlertTriangle, X } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Notification {
  id: string;
  title: string;
  description: string;
  type: 'info' | 'warning' | 'success';
  timestamp: string;
  read: boolean;
  service: string;
}

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('all');
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Business Registration Approved',
      description: 'Your business registration for "Acme Inc." has been approved.',
      type: 'success',
      timestamp: '2023-10-15T10:30:00',
      read: false,
      service: 'Business Setup'
    },
    {
      id: '2',
      title: 'Virtual Office Mail Received',
      description: 'You have 3 new mail items that need your attention.',
      type: 'info',
      timestamp: '2023-10-14T15:45:00',
      read: false,
      service: 'Virtual Office'
    },
    {
      id: '3',
      title: 'CRM Integration Warning',
      description: 'CRM integration with Email Marketing failed. Please check your connection settings.',
      type: 'warning',
      timestamp: '2023-10-13T09:15:00',
      read: true,
      service: 'Digital Tools'
    },
    {
      id: '4',
      title: 'Invoice Due Soon',
      description: 'You have an invoice due in 3 days. Please review and process payment.',
      type: 'warning',
      timestamp: '2023-10-12T11:20:00',
      read: true,
      service: 'Billing'
    },
    {
      id: '5',
      title: 'New Feature Available',
      description: 'Advanced Analytics Dashboard is now available for your subscription.',
      type: 'info',
      timestamp: '2023-10-10T14:00:00',
      read: false,
      service: 'Digital Tools'
    }
  ]);

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true } 
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications(prev => 
      prev.filter(notification => notification.id !== notificationId)
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const filteredNotifications = notifications.filter(notification => {
    if (activeTab === 'all') return true;
    if (activeTab === 'unread') return !notification.read;
    return notification.type === activeTab;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!isOpen) return null;

  const getNotificationIcon = (type: string) => {
    switch(type) {
      case 'success':
        return <Check className="h-5 w-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case 'info':
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  return (
    <Card className="fixed top-16 right-4 w-full max-w-md h-[70vh] z-50 shadow-lg border-muted/60 animate-scale-in">
      <CardHeader className="p-4 flex flex-row items-center justify-between bg-muted/30">
        <CardTitle className="text-lg flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notifications
          {unreadCount > 0 && (
            <Badge className="ml-2 bg-primary">{unreadCount}</Badge>
          )}
        </CardTitle>
        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="text-xs h-8"
          >
            Mark all read
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose} 
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex flex-col h-[calc(70vh-60px)]">
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-4 w-full rounded-none border-b">
            <TabsTrigger value="all" className="rounded-none py-2 text-xs">All</TabsTrigger>
            <TabsTrigger value="unread" className="rounded-none py-2 text-xs">Unread</TabsTrigger>
            <TabsTrigger value="warning" className="rounded-none py-2 text-xs">Alerts</TabsTrigger>
            <TabsTrigger value="success" className="rounded-none py-2 text-xs">Updates</TabsTrigger>
          </TabsList>
        </Tabs>

        {filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 p-6 text-muted-foreground">
            <Bell className="h-12 w-12 mb-4 opacity-30" />
            <p>No notifications to display</p>
          </div>
        ) : (
          <ScrollArea className="flex-1">
            <div className="divide-y">
              {filteredNotifications.map(notification => (
                <div 
                  key={notification.id} 
                  className={`p-4 relative ${notification.read ? 'bg-background' : 'bg-muted/20'}`}
                >
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h4 className={`text-sm font-medium ${notification.read ? '' : 'text-primary'}`}>
                          {notification.title}
                        </h4>
                        <div className="flex items-center gap-1 ml-2">
                          <span className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatTimeAgo(notification.timestamp)}
                          </span>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 opacity-60 hover:opacity-100" 
                            onClick={() => deleteNotification(notification.id)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{notification.description}</p>
                      <div className="mt-2 flex justify-between items-center">
                        <Badge variant="outline" className="text-xs bg-muted/30">
                          {notification.service}
                        </Badge>
                        {!notification.read && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-7 text-xs px-2 opacity-70 hover:opacity-100" 
                            onClick={() => markAsRead(notification.id)}
                          >
                            Mark as read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        {filteredNotifications.length > 0 && (
          <div className="p-3 border-t flex justify-between">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={clearAllNotifications}
              className="text-xs h-8"
            >
              Clear all
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              className="text-xs h-8"
              onClick={onClose}
            >
              Close
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NotificationCenter;
