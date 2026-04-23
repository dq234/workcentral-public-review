import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Bell, MessageCircle, Link, BarChart3, Send, Settings, Users } from "lucide-react";
import { toast } from "sonner";

interface PushNotification {
  id: string;
  title: string;
  body: string;
  targetSegment: string;
  scheduledFor?: Date;
  status: 'draft' | 'scheduled' | 'sent';
  stats: {
    sent: number;
    opened: number;
    clicked: number;
  };
}

interface InAppMessage {
  id: string;
  type: 'banner' | 'modal' | 'tooltip';
  content: string;
  triggerEvent: string;
  targetPage: string;
  isActive: boolean;
}

const MobileMarketing: React.FC = () => {
  const [pushNotifications, setPushNotifications] = useState<PushNotification[]>([
    {
      id: '1',
      title: 'New Workspace Available!',
      body: 'Check out our newly opened workspace in downtown.',
      targetSegment: 'premium_users',
      status: 'sent',
      stats: {
        sent: 1250,
        opened: 425,
        clicked: 89
      }
    },
    {
      id: '2',
      title: 'Booking Reminder',
      body: 'Your workspace booking starts in 30 minutes.',
      targetSegment: 'active_bookers',
      status: 'scheduled',
      scheduledFor: new Date(Date.now() + 2 * 60 * 60 * 1000),
      stats: {
        sent: 0,
        opened: 0,
        clicked: 0
      }
    }
  ]);

  const [inAppMessages, setInAppMessages] = useState<InAppMessage[]>([
    {
      id: '1',
      type: 'banner',
      content: 'Welcome to our mobile app! Explore all features.',
      triggerEvent: 'app_open',
      targetPage: 'home',
      isActive: true
    },
    {
      id: '2',
      type: 'modal',
      content: 'Complete your profile to get personalized recommendations.',
      triggerEvent: 'profile_incomplete',
      targetPage: 'profile',
      isActive: true
    }
  ]);

  const [currentPushNotification, setCurrentPushNotification] = useState<Partial<PushNotification>>({
    title: '',
    body: '',
    targetSegment: '',
    status: 'draft'
  });

  const [currentInAppMessage, setCurrentInAppMessage] = useState<Partial<InAppMessage>>({
    type: 'banner',
    content: '',
    triggerEvent: '',
    targetPage: '',
    isActive: false
  });

  const segments = [
    { value: 'all_users', label: 'All Users' },
    { value: 'premium_users', label: 'Premium Users' },
    { value: 'active_bookers', label: 'Active Bookers' },
    { value: 'new_users', label: 'New Users' },
    { value: 'inactive_users', label: 'Inactive Users' }
  ];

  const messageTypes = [
    { value: 'banner', label: 'Banner' },
    { value: 'modal', label: 'Modal' },
    { value: 'tooltip', label: 'Tooltip' }
  ];

  const triggerEvents = [
    { value: 'app_open', label: 'App Open' },
    { value: 'page_visit', label: 'Page Visit' },
    { value: 'profile_incomplete', label: 'Profile Incomplete' },
    { value: 'booking_completed', label: 'Booking Completed' },
    { value: 'first_time_user', label: 'First Time User' }
  ];

  const sendPushNotification = () => {
    if (!currentPushNotification.title || !currentPushNotification.body) {
      toast.error('Please fill in title and body');
      return;
    }

    const newNotification: PushNotification = {
      id: Date.now().toString(),
      title: currentPushNotification.title,
      body: currentPushNotification.body,
      targetSegment: currentPushNotification.targetSegment || 'all_users',
      status: 'sent',
      stats: {
        sent: 0,
        opened: 0,
        clicked: 0
      }
    };

    setPushNotifications(prev => [newNotification, ...prev]);
    setCurrentPushNotification({ title: '', body: '', targetSegment: '', status: 'draft' });
    toast.success('Push notification sent successfully!');
  };

  const schedulePushNotification = () => {
    if (!currentPushNotification.title || !currentPushNotification.body) {
      toast.error('Please fill in title and body');
      return;
    }

    const newNotification: PushNotification = {
      id: Date.now().toString(),
      title: currentPushNotification.title,
      body: currentPushNotification.body,
      targetSegment: currentPushNotification.targetSegment || 'all_users',
      status: 'scheduled',
      scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000),
      stats: {
        sent: 0,
        opened: 0,
        clicked: 0
      }
    };

    setPushNotifications(prev => [newNotification, ...prev]);
    setCurrentPushNotification({ title: '', body: '', targetSegment: '', status: 'draft' });
    toast.success('Push notification scheduled successfully!');
  };

  const createInAppMessage = () => {
    if (!currentInAppMessage.content || !currentInAppMessage.triggerEvent) {
      toast.error('Please fill in content and trigger event');
      return;
    }

    const newMessage: InAppMessage = {
      id: Date.now().toString(),
      type: currentInAppMessage.type || 'banner',
      content: currentInAppMessage.content,
      triggerEvent: currentInAppMessage.triggerEvent,
      targetPage: currentInAppMessage.targetPage || 'home',
      isActive: true
    };

    setInAppMessages(prev => [newMessage, ...prev]);
    setCurrentInAppMessage({ type: 'banner', content: '', triggerEvent: '', targetPage: '', isActive: false });
    toast.success('In-app message created successfully!');
  };

  const toggleInAppMessage = (messageId: string) => {
    setInAppMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, isActive: !msg.isActive } : msg
    ));
    toast.success('In-app message status updated');
  };

  const calculateOpenRate = (notification: PushNotification) => {
    return notification.stats.sent > 0 ? (notification.stats.opened / notification.stats.sent * 100).toFixed(1) : '0';
  };

  const calculateClickRate = (notification: PushNotification) => {
    return notification.stats.opened > 0 ? (notification.stats.clicked / notification.stats.opened * 100).toFixed(1) : '0';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Mobile Marketing
          </CardTitle>
          <CardDescription>
            Engage users with push notifications and in-app messages
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">2.4k</div>
              <div className="text-sm text-muted-foreground">Active App Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">1.8k</div>
              <div className="text-sm text-muted-foreground">Push Subscribers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">34%</div>
              <div className="text-sm text-muted-foreground">Avg. Open Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">12%</div>
              <div className="text-sm text-muted-foreground">Avg. Click Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Push Notifications
            </CardTitle>
            <CardDescription>
              Send targeted push notifications to your app users
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="push-title">Notification Title</Label>
              <Input
                id="push-title"
                placeholder="Enter notification title"
                value={currentPushNotification.title}
                onChange={(e) => setCurrentPushNotification(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="push-body">Notification Body</Label>
              <Textarea
                id="push-body"
                placeholder="Enter notification message"
                value={currentPushNotification.body}
                onChange={(e) => setCurrentPushNotification(prev => ({ ...prev, body: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="push-segment">Target Segment</Label>
              <Select
                value={currentPushNotification.targetSegment}
                onValueChange={(value) => setCurrentPushNotification(prev => ({ ...prev, targetSegment: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select target segment" />
                </SelectTrigger>
                <SelectContent>
                  {segments.map(segment => (
                    <SelectItem key={segment.value} value={segment.value}>
                      {segment.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={sendPushNotification} className="flex-1">
                <Send className="h-4 w-4 mr-2" />
                Send Now
              </Button>
              <Button onClick={schedulePushNotification} variant="outline" className="flex-1">
                <Settings className="h-4 w-4 mr-2" />
                Schedule
              </Button>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Recent Notifications</h4>
              {pushNotifications.map((notification) => (
                <div key={notification.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-medium">{notification.title}</h5>
                    <Badge variant={
                      notification.status === 'sent' ? 'default' : 
                      notification.status === 'scheduled' ? 'secondary' : 
                      'outline'
                    }>
                      {notification.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{notification.body}</p>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <div className="font-medium">{notification.stats.sent}</div>
                      <div className="text-muted-foreground">Sent</div>
                    </div>
                    <div>
                      <div className="font-medium">{calculateOpenRate(notification)}%</div>
                      <div className="text-muted-foreground">Open Rate</div>
                    </div>
                    <div>
                      <div className="font-medium">{calculateClickRate(notification)}%</div>
                      <div className="text-muted-foreground">Click Rate</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              In-App Messages
            </CardTitle>
            <CardDescription>
              Create contextual messages within your app
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="message-type">Message Type</Label>
              <Select
                value={currentInAppMessage.type}
                onValueChange={(value: any) => setCurrentInAppMessage(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select message type" />
                </SelectTrigger>
                <SelectContent>
                  {messageTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="message-content">Message Content</Label>
              <Textarea
                id="message-content"
                placeholder="Enter message content"
                value={currentInAppMessage.content}
                onChange={(e) => setCurrentInAppMessage(prev => ({ ...prev, content: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="trigger-event">Trigger Event</Label>
              <Select
                value={currentInAppMessage.triggerEvent}
                onValueChange={(value) => setCurrentInAppMessage(prev => ({ ...prev, triggerEvent: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select trigger event" />
                </SelectTrigger>
                <SelectContent>
                  {triggerEvents.map(event => (
                    <SelectItem key={event.value} value={event.value}>
                      {event.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="target-page">Target Page</Label>
              <Input
                id="target-page"
                placeholder="Enter target page"
                value={currentInAppMessage.targetPage}
                onChange={(e) => setCurrentInAppMessage(prev => ({ ...prev, targetPage: e.target.value }))}
              />
            </div>

            <Button onClick={createInAppMessage} className="w-full">
              <MessageCircle className="h-4 w-4 mr-2" />
              Create Message
            </Button>

            <div className="space-y-3">
              <h4 className="font-medium">Active Messages</h4>
              {inAppMessages.map((message) => (
                <div key={message.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline">{message.type}</Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleInAppMessage(message.id)}
                    >
                      {message.isActive ? 'Disable' : 'Enable'}
                    </Button>
                  </div>
                  <p className="text-sm mb-2">{message.content}</p>
                  <div className="text-xs text-muted-foreground">
                    Trigger: {message.triggerEvent} • Page: {message.targetPage}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MobileMarketing;