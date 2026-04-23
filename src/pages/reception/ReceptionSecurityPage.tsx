import React from 'react';
import ReceptionLayout from './ReceptionLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Shield, AlertTriangle, Eye, Lock, Camera, FileCheck } from 'lucide-react';

const ReceptionSecurityPage: React.FC = () => {
  const securityAlerts = [
    {
      id: 1,
      type: 'warning',
      message: 'Visitor badge B005 not returned',
      time: '10 minutes ago',
      visitor: 'Tom Wilson'
    },
    {
      id: 2,
      type: 'info',
      message: 'Security checkpoint passed',
      time: '25 minutes ago',
      visitor: 'Sarah Johnson'
    }
  ];

  const complianceChecks = [
    { name: 'ID Verification', status: 'enabled', description: 'Require valid ID for all visitors' },
    { name: 'Photo Capture', status: 'enabled', description: 'Take visitor photos during check-in' },
    { name: 'Host Confirmation', status: 'enabled', description: 'Require host approval for visits' },
    { name: 'Background Check', status: 'disabled', description: 'Enhanced security screening' },
    { name: 'Watchlist Screening', status: 'enabled', description: 'Check against security watchlist' }
  ];

  return (
    <ReceptionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Security & Compliance</h1>
            <p className="text-muted-foreground">Security monitoring and compliance settings</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Eye className="h-4 w-4 mr-2" />
              View Logs
            </Button>
            <Button size="sm">
              <Shield className="h-4 w-4 mr-2" />
              Security Report
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Shield className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Security Level</p>
                  <p className="text-2xl font-bold text-green-600">High</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Alerts</p>
                  <p className="text-2xl font-bold">2</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Camera className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Photos Captured</p>
                  <p className="text-2xl font-bold">147</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <FileCheck className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Compliance Rate</p>
                  <p className="text-2xl font-bold">98%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Security Alerts
              </CardTitle>
              <CardDescription>Recent security events and alerts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {securityAlerts.map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        alert.type === 'warning' ? 'bg-orange-500' : 'bg-blue-500'
                      }`} />
                      <div>
                        <p className="font-medium">{alert.message}</p>
                        <p className="text-sm text-muted-foreground">
                          {alert.visitor} • {alert.time}
                        </p>
                      </div>
                    </div>
                    <Badge variant={alert.type === 'warning' ? 'destructive' : 'default'}>
                      {alert.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Compliance Settings
              </CardTitle>
              <CardDescription>Security and compliance configuration</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {complianceChecks.map((check, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium">{check.name}</p>
                      <p className="text-sm text-muted-foreground">{check.description}</p>
                    </div>
                    <Switch defaultChecked={check.status === 'enabled'} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Security Monitoring</CardTitle>
            <CardDescription>Real-time security status and monitoring</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium">Badge Tracking</p>
                  <Badge variant="default">Active</Badge>
                </div>
                <p className="text-sm text-muted-foreground">All visitor badges are being tracked</p>
              </div>
              
              <div className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium">Camera System</p>
                  <Badge variant="default">Online</Badge>
                </div>
                <p className="text-sm text-muted-foreground">Security cameras operational</p>
              </div>
              
              <div className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium">Access Control</p>
                  <Badge variant="default">Secured</Badge>
                </div>
                <p className="text-sm text-muted-foreground">All access points secured</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ReceptionLayout>
  );
};

export default ReceptionSecurityPage;