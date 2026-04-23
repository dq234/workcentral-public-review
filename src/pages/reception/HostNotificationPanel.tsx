import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Check } from "lucide-react";
import { useNotifications } from "@/context/UnifiedNotificationContext";

const HostNotificationPanel: React.FC = () => {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();
  
  // Filter for reception-specific notifications
  const receptionNotifications = notifications.filter(n => 
    n.category === 'reception' || 
    n.category === 'reception_visitor_checkin' ||
    n.category === 'reception_visitor_checkout' ||
    n.category === 'reception_security_alert' ||
    n.category === 'reception_host_notification'
  ).slice(0, 10);

  const unreadCount = receptionNotifications.filter(n => !n.read).length;

  return (
    <div className="bg-white rounded-lg shadow p-6 border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Host Notifications
          {unreadCount > 0 && (
            <Badge variant="destructive" className="ml-2">
              {unreadCount}
            </Badge>
          )}
        </h3>
        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="outline"
            onClick={markAllAsRead}
          >
            Mark All Read
          </Button>
        )}
      </div>
      
      {receptionNotifications.length === 0 ? (
        <div className="text-muted-foreground text-center py-4">
          No notifications yet
        </div>
      ) : (
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {receptionNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-3 rounded-lg border ${
                notification.read 
                  ? 'bg-muted/30 border-muted' 
                  : 'bg-blue-50 border-blue-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{notification.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {notification.message}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {notification.timestamp.toLocaleString()}
                  </p>
                </div>
                {!notification.read && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => markAsRead(notification.id)}
                    className="ml-2"
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HostNotificationPanel;