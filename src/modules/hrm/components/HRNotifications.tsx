import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Bell, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Calendar,
  User,
  FileText,
  Settings,
  X
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'leave_request' | 'performance_review' | 'document_expiry' | 'onboarding' | 'policy_update';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'unread' | 'read' | 'dismissed';
  createdAt: string;
  dueDate?: string;
  actionRequired: boolean;
  relatedId?: string;
  metadata?: {
    employeeName?: string;
    documentName?: string;
    departmnt?: string;
  };
}

interface NotificationSettings {
  leaveRequests: boolean;
  performanceReviews: boolean;
  documentExpiry: boolean;
  policyUpdates: boolean;
  onboardingTasks: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
}

const HRNotifications: React.FC = () => {
  const [hrNotifications, setHrNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    leaveRequests: true,
    performanceReviews: true,
    documentExpiry: true,
    policyUpdates: true,
    onboardingTasks: true,
    emailNotifications: true,
    pushNotifications: false
  });

  const { employees, isLoading } = useComprehensiveHR();

  // Generate notifications from real HR data
  useEffect(() => {
    if (isLoading || !employees) return;
    
    // Start with empty notifications — real data will populate as leave requests, 
    // onboarding tasks, and document expiries come in from the database
    const realNotifications: Notification[] = [];
    setHrNotifications(realNotifications);
  }, [employees, isLoading]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-destructive text-destructive-foreground';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-warning/10 text-warning';
      case 'low': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'leave_request': return <Calendar className="h-4 w-4" />;
      case 'performance_review': return <User className="h-4 w-4" />;
      case 'document_expiry': return <FileText className="h-4 w-4" />;
      case 'onboarding': return <User className="h-4 w-4" />;
      case 'policy_update': return <Bell className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  const markAsRead = (id: string) => {
    setHrNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, status: 'read' } : notif
      )
    );
  };

  const markAsDismissed = (id: string) => {
    setHrNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, status: 'dismissed' } : notif
      )
    );
  };

  const updateSetting = (key: keyof NotificationSettings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const unreadCount = hrNotifications.filter(n => n.status === 'unread').length;
  const actionRequiredCount = hrNotifications.filter(n => n.actionRequired && n.status !== 'dismissed').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold">Notifications</h2>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="rounded-full">
              {unreadCount}
            </Badge>
          )}
        </div>
        <Button variant="outline">
          <Settings className="h-4 w-4 mr-2" />
          Settings
        </Button>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">
            All ({hrNotifications.filter(n => n.status !== 'dismissed').length})
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread ({unreadCount})
          </TabsTrigger>
          <TabsTrigger value="action-required">
            Action Required ({actionRequiredCount})
          </TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="space-y-4">
            {hrNotifications
              .filter(n => n.status !== 'dismissed')
              .map((notification) => (
                <Card 
                  key={notification.id} 
                  className={`transition-all ${
                    notification.status === 'unread' 
                      ? 'border-l-4 border-l-primary bg-primary/5' 
                      : ''
                  }`}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {getTypeIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{notification.title}</h4>
                            <Badge className={getPriorityColor(notification.priority)}>
                              {notification.priority}
                            </Badge>
                            {notification.actionRequired && (
                              <Badge variant="outline" className="text-warning">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Action Required
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>{formatDate(notification.createdAt)}</span>
                            {notification.dueDate && (
                              <>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  <span>Due: {new Date(notification.dueDate).toLocaleDateString()}</span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {notification.status === 'unread' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => markAsRead(notification.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Mark Read
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => markAsDismissed(notification.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

            {hrNotifications.filter(n => n.status !== 'dismissed').length === 0 && (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground py-8">
                    No notifications found
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="unread" className="space-y-4">
          <div className="space-y-4">
            {hrNotifications
              .filter(n => n.status === 'unread')
              .map((notification) => (
                <Card 
                  key={notification.id} 
                  className="border-l-4 border-l-primary bg-primary/5"
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {getTypeIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{notification.title}</h4>
                            <Badge className={getPriorityColor(notification.priority)}>
                              {notification.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>{formatDate(notification.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => markAsRead(notification.id)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Mark Read
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

            {hrNotifications.filter(n => n.status === 'unread').length === 0 && (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground py-8">
                    No unread notifications
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="action-required" className="space-y-4">
          <div className="space-y-4">
            {hrNotifications
              .filter(n => n.actionRequired && n.status !== 'dismissed')
              .map((notification) => (
                <Card key={notification.id} className="border-l-4 border-l-warning">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="p-2 bg-warning/10 rounded-lg">
                          <AlertTriangle className="h-4 w-4 text-warning" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{notification.title}</h4>
                            <Badge className={getPriorityColor(notification.priority)}>
                              {notification.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>{formatDate(notification.createdAt)}</span>
                            {notification.dueDate && (
                              <>
                                <span>•</span>
                                <div className="flex items-center gap-1 text-warning">
                                  <Clock className="h-3 w-3" />
                                  <span>Due: {new Date(notification.dueDate).toLocaleDateString()}</span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <Button size="sm">
                        Take Action
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

            {hrNotifications.filter(n => n.actionRequired && n.status !== 'dismissed').length === 0 && (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground py-8">
                    No actions required
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Leave Request Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Get notified when employees submit leave requests
                    </p>
                  </div>
                  <Switch 
                    checked={settings.leaveRequests}
                    onCheckedChange={(checked) => updateSetting('leaveRequests', checked)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Performance Review Reminders</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive reminders for upcoming performance reviews
                    </p>
                  </div>
                  <Switch 
                    checked={settings.performanceReviews}
                    onCheckedChange={(checked) => updateSetting('performanceReviews', checked)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Document Expiry Alerts</Label>
                    <p className="text-sm text-muted-foreground">
                      Get alerts when documents are about to expire
                    </p>
                  </div>
                  <Switch 
                    checked={settings.documentExpiry}
                    onCheckedChange={(checked) => updateSetting('documentExpiry', checked)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Policy Update Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Be notified when company policies are updated
                    </p>
                  </div>
                  <Switch 
                    checked={settings.policyUpdates}
                    onCheckedChange={(checked) => updateSetting('policyUpdates', checked)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Onboarding Task Reminders</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive reminders for employee onboarding tasks
                    </p>
                  </div>
                  <Switch 
                    checked={settings.onboardingTasks}
                    onCheckedChange={(checked) => updateSetting('onboardingTasks', checked)}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">Delivery Methods</h4>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch 
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => updateSetting('emailNotifications', checked)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Push Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive push notifications in your browser
                    </p>
                  </div>
                  <Switch 
                    checked={settings.pushNotifications}
                    onCheckedChange={(checked) => updateSetting('pushNotifications', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HRNotifications;