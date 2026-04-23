import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Bell, Server, Shield, Database, Users, AlertTriangle } from 'lucide-react';

const SuperAdminNotificationsPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Platform Notifications | Super Admin</title>
        <meta name="description" content="Manage platform-wide notifications and critical alerts" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Platform Notifications</h1>
          <p className="text-muted-foreground">Configure platform-wide alerts and system notifications</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Critical System Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="mr-2 h-5 w-5 text-red-500" />
                Critical System Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="system-failures">System Failures</Label>
                <Switch id="system-failures" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="security-breaches">Security Breaches</Label>
                <Switch id="security-breaches" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="data-corruption">Data Corruption</Label>
                <Switch id="data-corruption" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="license-violations">License Violations</Label>
                <Switch id="license-violations" defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* Infrastructure Monitoring */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Server className="mr-2 h-5 w-5" />
                Infrastructure Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="server-performance">Server Performance</Label>
                <Switch id="server-performance" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="database-health">Database Health</Label>
                <Switch id="database-health" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="storage-capacity">Storage Capacity</Label>
                <Switch id="storage-capacity" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="network-issues">Network Issues</Label>
                <Switch id="network-issues" defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* Recent Platform Alerts */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Platform Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start space-x-3 p-3 border rounded-lg border-red-200 bg-red-50">
                  <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">High memory usage across all servers</p>
                      <Badge variant="destructive">Critical</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">Memory usage at 95% across 3 server clusters</p>
                    <p className="text-xs text-muted-foreground">5 minutes ago</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 border rounded-lg border-amber-200 bg-amber-50">
                  <Database className="h-5 w-5 text-amber-500 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">Database backup delayed</p>
                      <Badge variant="secondary">Warning</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">Automated backup process is 2 hours behind schedule</p>
                    <p className="text-xs text-muted-foreground">1 hour ago</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 border rounded-lg border-blue-200 bg-blue-50">
                  <Users className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">Unusual spike in user registrations</p>
                      <Badge variant="outline">Info</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">500% increase in new user sign-ups detected</p>
                    <p className="text-xs text-muted-foreground">3 hours ago</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button>Save Notification Settings</Button>
        </div>
      </div>
    </>
  );
};

export default SuperAdminNotificationsPage;