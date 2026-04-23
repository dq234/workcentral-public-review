import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Bell, Mail, Shield, Users, AlertTriangle, CheckCircle, Info } from 'lucide-react';

const AdminNotificationsPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Admin Notifications | WorkCentral</title>
        <meta name="description" content="Manage administrative notifications and alerts" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Notifications</h1>
          <p className="text-muted-foreground">Configure administrative alerts and organization notifications</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* System Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="mr-2 h-5 w-5" />
                System & Security Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="security-breaches">Security Breach Attempts</Label>
                <Switch id="security-breaches" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="system-maintenance">Maintenance Notifications</Label>
                <Switch id="system-maintenance" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="performance-alerts">Performance Alerts</Label>
                <Switch id="performance-alerts" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="backup-status">Backup Status Updates</Label>
                <Switch id="backup-status" defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* User Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="mr-2 h-5 w-5" />
                User Management Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="new-user-registrations">New User Registrations</Label>
                <Switch id="new-user-registrations" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="user-role-changes">Role Changes</Label>
                <Switch id="user-role-changes" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="suspicious-activity">Suspicious User Activity</Label>
                <Switch id="suspicious-activity" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="bulk-operations">Bulk Operations</Label>
                <Switch id="bulk-operations" />
              </div>
            </CardContent>
          </Card>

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
                <Label htmlFor="daily-reports">Daily Admin Reports</Label>
                <Switch id="daily-reports" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="billing-alerts">Billing & Payment Alerts</Label>
                <Switch id="billing-alerts" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="usage-warnings">Usage Limit Warnings</Label>
                <Switch id="usage-warnings" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="compliance-updates">Compliance Updates</Label>
                <Switch id="compliance-updates" />
              </div>
            </CardContent>
          </Card>

          {/* Recent Admin Alerts */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Administrative Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start space-x-3 p-3 border rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">High CPU usage detected</p>
                      <Badge variant="secondary">Critical</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">Server load at 85% for the past 15 minutes</p>
                    <p className="text-xs text-muted-foreground">15 minutes ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 border rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">Backup completed successfully</p>
                      <Badge variant="default">Success</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">Daily backup process finished without errors</p>
                    <p className="text-xs text-muted-foreground">2 hours ago</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 border rounded-lg">
                  <Info className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">5 new user registrations</p>
                      <Badge variant="outline">Info</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">New users await approval for enterprise access</p>
                    <p className="text-xs text-muted-foreground">4 hours ago</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button>Save Notification Preferences</Button>
        </div>
      </div>
    </>
  );
};

export default AdminNotificationsPage;