import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  UserCheck, QrCode, History, Settings, 
  Users, Clock, TrendingUp, Shield 
} from 'lucide-react';
import { EnhancedVisitorCheckIn } from '@/components/visitor-management/EnhancedVisitorCheckIn';
import { VisitorQRCodeGenerator } from '@/components/visitor-management/VisitorQRCodeGenerator';
import { VisitorHistory } from '@/components/visitor-management/VisitorHistory';

const EnhancedVisitorManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('check-in');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Enhanced Visitor Management</h1>
          <p className="text-muted-foreground">
            Smart visitor check-in with recognition, QR codes, and comprehensive history tracking
          </p>
        </div>
        <Badge variant="secondary" className="px-3 py-1">
          <Shield className="h-4 w-4 mr-1" />
          Enhanced Security
        </Badge>
      </div>

      {/* Feature Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-green-100 rounded-full">
                <UserCheck className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <div className="text-sm font-medium">Returning Visitors</div>
                <div className="text-xs text-muted-foreground">Quick recognition</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 rounded-full">
                <QrCode className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <div className="text-sm font-medium">QR Code System</div>
                <div className="text-xs text-muted-foreground">Contactless check-in</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-purple-100 rounded-full">
                <History className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <div className="text-sm font-medium">Visit History</div>
                <div className="text-xs text-muted-foreground">Complete audit trail</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-orange-100 rounded-full">
                <TrendingUp className="h-4 w-4 text-orange-600" />
              </div>
              <div>
                <div className="text-sm font-medium">Smart Suggestions</div>
                <div className="text-xs text-muted-foreground">AI-powered insights</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="check-in" className="flex items-center gap-2">
            <UserCheck className="h-4 w-4" />
            Enhanced Check-In
          </TabsTrigger>
          <TabsTrigger value="qr-codes" className="flex items-center gap-2">
            <QrCode className="h-4 w-4" />
            QR Code Manager
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            Visitor History
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            System Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="check-in" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Enhanced Visitor Check-In
              </CardTitle>
              <CardDescription>
                Smart visitor recognition with multi-modal identification and streamlined check-in for returning visitors.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EnhancedVisitorCheckIn />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="qr-codes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                QR Code Management
              </CardTitle>
              <CardDescription>
                Generate and manage QR codes for visitors to enable quick, contactless check-in.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <VisitorQRCodeGenerator />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Visitor History & Analytics
              </CardTitle>
              <CardDescription>
                Comprehensive visitor history with detailed analytics and audit trails.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <VisitorHistory />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="grid gap-6">
            {/* Recognition Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Recognition Settings
                </CardTitle>
                <CardDescription>
                  Configure visitor recognition methods and security levels.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">Phone Number Recognition</div>
                      <div className="text-sm text-muted-foreground">
                        Allow visitor lookup by phone number
                      </div>
                    </div>
                    <Badge variant="secondary">Enabled</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">Email Recognition</div>
                      <div className="text-sm text-muted-foreground">
                        Allow visitor lookup by email address
                      </div>
                    </div>
                    <Badge variant="secondary">Enabled</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">QR Code Scanning</div>
                      <div className="text-sm text-muted-foreground">
                        Enable QR code-based check-in
                      </div>
                    </div>
                    <Badge variant="secondary">Enabled</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">Biometric Recognition</div>
                      <div className="text-sm text-muted-foreground">
                        Face recognition for high-security areas (Future)
                      </div>
                    </div>
                    <Badge variant="outline">In Development</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Security Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security & Compliance
                </CardTitle>
                <CardDescription>
                  Configure security levels and compliance settings.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">Data Retention Period</div>
                      <div className="text-sm text-muted-foreground">
                        How long to keep visitor data
                      </div>
                    </div>
                    <Badge variant="secondary">12 Months</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">Photo Verification</div>
                      <div className="text-sm text-muted-foreground">
                        Require photo verification for VIP visitors
                      </div>
                    </div>
                    <Badge variant="secondary">Enabled</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">Audit Logging</div>
                      <div className="text-sm text-muted-foreground">
                        Log all visitor recognition attempts
                      </div>
                    </div>
                    <Badge variant="secondary">Enabled</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">GDPR Compliance</div>
                      <div className="text-sm text-muted-foreground">
                        Automatic data anonymization and deletion
                      </div>
                    </div>
                    <Badge variant="secondary">Compliant</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* System Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  System Performance
                </CardTitle>
                <CardDescription>
                  Monitor system performance and recognition accuracy.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">Recognition Accuracy</div>
                      <div className="text-sm text-muted-foreground">
                        Average accuracy for visitor recognition
                      </div>
                    </div>
                    <Badge variant="secondary">98.5%</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">Average Check-in Time</div>
                      <div className="text-sm text-muted-foreground">
                        Time from arrival to badge generation
                      </div>
                    </div>
                    <Badge variant="secondary">32 seconds</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">Returning Visitor Rate</div>
                      <div className="text-sm text-muted-foreground">
                        Percentage of visitors using quick check-in
                      </div>
                    </div>
                    <Badge variant="secondary">67%</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="font-medium">Daily Active Visitors</div>
                      <div className="text-sm text-muted-foreground">
                        Average visitors per day across all locations
                      </div>
                    </div>
                    <Badge variant="secondary">142</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedVisitorManagement;