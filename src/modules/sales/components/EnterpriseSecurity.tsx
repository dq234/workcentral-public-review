import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { 
  Shield, 
  Lock, 
  Key, 
  Eye, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  User,
  FileText,
  Database,
  RefreshCw,
  Settings
} from 'lucide-react';

interface SecurityEvent {
  id: string;
  type: 'login' | 'data_access' | 'export' | 'permission_change';
  severity: 'low' | 'medium' | 'high' | 'critical';
  user: string;
  action: string;
  timestamp: string;
  location?: string;
  ipAddress?: string;
}

interface AuditTrail {
  id: string;
  entityType: 'lead' | 'deal' | 'contact' | 'document';
  entityId: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'export';
  user: string;
  timestamp: string;
  changes?: Record<string, { from: any; to: any }>;
  metadata?: Record<string, any>;
}

interface RolePermission {
  role: string;
  permissions: {
    leads: { read: boolean; write: boolean; delete: boolean; export: boolean };
    deals: { read: boolean; write: boolean; delete: boolean; export: boolean };
    contacts: { read: boolean; write: boolean; delete: boolean; export: boolean };
    analytics: { read: boolean; write: boolean; delete: boolean; export: boolean };
  };
  users: string[];
  isActive: boolean;
}

const EnterpriseSecurity: React.FC = () => {
  const [securityScore, setSecurityScore] = useState(85);
  const [encryptionEnabled, setEncryptionEnabled] = useState(true);
  const [twoFactorRequired, setTwoFactorRequired] = useState(true);
  const [auditLogging, setAuditLogging] = useState(true);
  const [dataRetentionPeriod, setDataRetentionPeriod] = useState(90);

  // Mock data - in real app, this would come from API
  const [securityEvents] = useState<SecurityEvent[]>([
    {
      id: '1',
      type: 'login',
      severity: 'medium',
      user: 'sarah.johnson@company.com',
      action: 'Failed login attempt',
      timestamp: '2024-01-15T10:30:00Z',
      location: 'New York, US',
      ipAddress: '192.168.1.100'
    },
    {
      id: '2',
      type: 'data_access',
      severity: 'low',
      user: 'mike.chen@company.com',
      action: 'Accessed customer database',
      timestamp: '2024-01-15T09:15:00Z',
      location: 'San Francisco, US',
      ipAddress: '192.168.1.101'
    },
    {
      id: '3',
      type: 'export',
      severity: 'high',
      user: 'emily.davis@company.com',
      action: 'Exported 500 lead records',
      timestamp: '2024-01-15T08:45:00Z',
      location: 'Chicago, US',
      ipAddress: '192.168.1.102'
    }
  ]);

  const [auditTrails] = useState<AuditTrail[]>([
    {
      id: '1',
      entityType: 'deal',
      entityId: 'deal_123',
      action: 'update',
      user: 'sarah.johnson@company.com',
      timestamp: '2024-01-15T11:00:00Z',
      changes: {
        status: { from: 'negotiation', to: 'closed_won' },
        value: { from: 50000, to: 55000 }
      }
    },
    {
      id: '2',
      entityType: 'lead',
      entityId: 'lead_456',
      action: 'create',
      user: 'mike.chen@company.com',
      timestamp: '2024-01-15T10:45:00Z',
      metadata: { source: 'web_form', campaign: 'Q1_2024' }
    },
    {
      id: '3',
      entityType: 'contact',
      entityId: 'contact_789',
      action: 'export',
      user: 'emily.davis@company.com',
      timestamp: '2024-01-15T10:30:00Z',
      metadata: { format: 'csv', recordCount: 500 }
    }
  ]);

  const [rolePermissions] = useState<RolePermission[]>([
    {
      role: 'Sales Manager',
      permissions: {
        leads: { read: true, write: true, delete: true, export: true },
        deals: { read: true, write: true, delete: true, export: true },
        contacts: { read: true, write: true, delete: true, export: true },
        analytics: { read: true, write: true, delete: false, export: true }
      },
      users: ['sarah.johnson@company.com', 'mike.chen@company.com'],
      isActive: true
    },
    {
      role: 'Sales Rep',
      permissions: {
        leads: { read: true, write: true, delete: false, export: false },
        deals: { read: true, write: true, delete: false, export: false },
        contacts: { read: true, write: true, delete: false, export: false },
        analytics: { read: true, write: false, delete: false, export: false }
      },
      users: ['emily.davis@company.com', 'john.smith@company.com'],
      isActive: true
    },
    {
      role: 'Viewer',
      permissions: {
        leads: { read: true, write: false, delete: false, export: false },
        deals: { read: true, write: false, delete: false, export: false },
        contacts: { read: true, write: false, delete: false, export: false },
        analytics: { read: true, write: false, delete: false, export: false }
      },
      users: ['guest@company.com'],
      isActive: true
    }
  ]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Enterprise Security & Compliance</h2>
          <p className="text-muted-foreground">
            Advanced security controls, audit trails, and compliance monitoring
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="px-3 py-1">
            <Shield className="mr-2 h-4 w-4" />
            Security Score: {securityScore}%
          </Badge>
          <Button variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Configure
          </Button>
        </div>
      </div>

      {/* Security Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityScore}%</div>
            <Progress value={securityScore} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              Excellent security posture
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">
              Across all platforms
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Events</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              Last 24 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Compliant</div>
            <p className="text-xs text-muted-foreground">
              GDPR, SOC2, HIPAA
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Security Tabs */}
      <Tabs defaultValue="settings" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="settings">Security Settings</TabsTrigger>
          <TabsTrigger value="events">Security Events</TabsTrigger>
          <TabsTrigger value="audit">Audit Trails</TabsTrigger>
          <TabsTrigger value="access">Access Control</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Data Encryption</CardTitle>
                <CardDescription>Configure encryption settings for sensitive data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Data at Rest Encryption</Label>
                    <p className="text-sm text-muted-foreground">AES-256 encryption for stored data</p>
                  </div>
                  <Switch checked={encryptionEnabled} onCheckedChange={setEncryptionEnabled} />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Data in Transit Encryption</Label>
                    <p className="text-sm text-muted-foreground">TLS 1.3 for data transmission</p>
                  </div>
                  <Switch checked={true} disabled />
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex items-center space-x-2">
                    <Lock className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-600">All data encrypted</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Authentication Settings</CardTitle>
                <CardDescription>Configure multi-factor authentication and session policies</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Require 2FA</Label>
                    <p className="text-sm text-muted-foreground">Mandatory two-factor authentication</p>
                  </div>
                  <Switch checked={twoFactorRequired} onCheckedChange={setTwoFactorRequired} />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Session Timeout</Label>
                    <p className="text-sm text-muted-foreground">Auto-logout after inactivity</p>
                  </div>
                  <span className="text-sm">30 minutes</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Password Policy</Label>
                    <p className="text-sm text-muted-foreground">Strong password requirements</p>
                  </div>
                  <Badge variant="outline">Enforced</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Audit & Compliance</CardTitle>
                <CardDescription>Configure audit logging and compliance settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Audit Logging</Label>
                    <p className="text-sm text-muted-foreground">Log all user activities</p>
                  </div>
                  <Switch checked={auditLogging} onCheckedChange={setAuditLogging} />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Data Retention</Label>
                    <p className="text-sm text-muted-foreground">Automatic data purging</p>
                  </div>
                  <span className="text-sm">{dataRetentionPeriod} days</span>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm">GDPR Compliant</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm">SOC2 Type II</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm">HIPAA Ready</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Data Loss Prevention</CardTitle>
                <CardDescription>Monitor and prevent unauthorized data access</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Export Monitoring</Label>
                    <p className="text-sm text-muted-foreground">Track data exports</p>
                  </div>
                  <Switch checked={true} />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Unusual Access Alerts</Label>
                    <p className="text-sm text-muted-foreground">Detect anomalous behavior</p>
                  </div>
                  <Switch checked={true} />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">IP Whitelisting</Label>
                    <p className="text-sm text-muted-foreground">Restrict access by location</p>
                  </div>
                  <Switch checked={false} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Security Events</CardTitle>
              <CardDescription>Monitor and investigate security-related activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {securityEvents.map((event) => (
                  <div key={event.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Badge variant={getSeverityBadge(event.severity)}>
                          {event.severity.toUpperCase()}
                        </Badge>
                        <span className="font-medium">{event.action}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatTimestamp(event.timestamp)}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">User: </span>
                        <span>{event.user}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Type: </span>
                        <span className="capitalize">{event.type.replace('_', ' ')}</span>
                      </div>
                      {event.location && (
                        <div>
                          <span className="text-muted-foreground">Location: </span>
                          <span>{event.location}</span>
                        </div>
                      )}
                      {event.ipAddress && (
                        <div>
                          <span className="text-muted-foreground">IP Address: </span>
                          <span>{event.ipAddress}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Audit Trail</CardTitle>
              <CardDescription>Complete history of all system activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditTrails.map((audit) => (
                  <div key={audit.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{audit.action.toUpperCase()}</Badge>
                        <span className="font-medium">{audit.entityType}</span>
                        <span className="text-muted-foreground">#{audit.entityId}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatTimestamp(audit.timestamp)}
                      </div>
                    </div>
                    
                    <div className="text-sm mb-2">
                      <span className="text-muted-foreground">User: </span>
                      <span>{audit.user}</span>
                    </div>
                    
                    {audit.changes && (
                      <div className="mt-2 p-2 bg-muted rounded">
                        <div className="text-sm font-medium mb-1">Changes:</div>
                        {Object.entries(audit.changes).map(([field, change]) => (
                          <div key={field} className="text-sm">
                            <span className="font-medium">{field}:</span>
                            <span className="text-red-600 line-through ml-1">{String(change.from)}</span>
                            <span className="text-green-600 ml-1">{String(change.to)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {audit.metadata && (
                      <div className="mt-2 p-2 bg-muted rounded">
                        <div className="text-sm font-medium mb-1">Metadata:</div>
                        <div className="text-sm">
                          {Object.entries(audit.metadata).map(([key, value]) => (
                            <div key={key}>
                              <span className="font-medium">{key}:</span>
                              <span className="ml-1">{String(value)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Role-Based Access Control</CardTitle>
              <CardDescription>Manage user roles and permissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {rolePermissions.map((role, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold">{role.role}</h4>
                        <Badge variant={role.isActive ? 'default' : 'secondary'}>
                          {role.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {role.users.length} users
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-4 mb-4">
                      {Object.entries(role.permissions).map(([module, perms]) => (
                        <div key={module} className="border rounded p-2">
                          <div className="font-medium text-sm mb-2 capitalize">{module}</div>
                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span>Read:</span>
                              <span className={perms.read ? 'text-green-600' : 'text-red-600'}>
                                {perms.read ? '✓' : '✗'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Write:</span>
                              <span className={perms.write ? 'text-green-600' : 'text-red-600'}>
                                {perms.write ? '✓' : '✗'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Delete:</span>
                              <span className={perms.delete ? 'text-green-600' : 'text-red-600'}>
                                {perms.delete ? '✓' : '✗'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Export:</span>
                              <span className={perms.export ? 'text-green-600' : 'text-red-600'}>
                                {perms.export ? '✓' : '✗'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div>
                      <div className="text-sm font-medium mb-2">Assigned Users:</div>
                      <div className="flex flex-wrap gap-2">
                        {role.users.map((user, userIndex) => (
                          <Badge key={userIndex} variant="outline">
                            {user}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnterpriseSecurity;