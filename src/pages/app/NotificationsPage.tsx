import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Bell, Mail, MessageSquare, AlertTriangle, CheckCircle } from 'lucide-react';

const AppNotificationsPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Notifications | WorkCentral</title>
        <meta name="description" content="Manage your notification preferences and alerts" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">Control how and when you receive notifications</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Email Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Mail className="mr-2 h-5 w-5" />
                Email Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="email-updates">Project Updates</Label>
                <Switch id="email-updates" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="email-marketing">Marketing Communications</Label>
                <Switch id="email-marketing" />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="email-security">Security Alerts</Label>
                <Switch id="email-security" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="email-billing">Billing Notifications</Label>
                <Switch id="email-billing" defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* Push Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="mr-2 h-5 w-5" />
                Push Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="push-messages">New Messages</Label>
                <Switch id="push-messages" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="push-tasks">Task Assignments</Label>
                <Switch id="push-tasks" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="push-mentions">Mentions & Comments</Label>
                <Switch id="push-mentions" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="push-deadlines">Deadline Reminders</Label>
                <Switch id="push-deadlines" defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* Recent Notifications */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start space-x-3 p-3 border rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Project milestone completed</p>
                    <p className="text-xs text-muted-foreground">Your team completed the Q4 planning phase</p>
                    <p className="text-xs text-muted-foreground">2 hours ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 border rounded-lg">
                  <MessageSquare className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">New comment on your task</p>
                    <p className="text-xs text-muted-foreground">Sarah reviewed your proposal and left feedback</p>
                    <p className="text-xs text-muted-foreground">5 hours ago</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 border rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Subscription renewal reminder</p>
                    <p className="text-xs text-muted-foreground">Your plan will renew in 7 days</p>
                    <p className="text-xs text-muted-foreground">1 day ago</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button>Save Preferences</Button>
        </div>
      </div>
    </>
  );
};

export default AppNotificationsPage;