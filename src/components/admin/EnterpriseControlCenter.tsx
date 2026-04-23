import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { useEnterpriseSSO } from '@/hooks/useEnterpriseSSO';
import { useEnterpriseRBAC } from '@/hooks/useEnterpriseRBAC';
import { 
  Shield, 
  Users, 
  Building, 
  Globe, 
  Settings,
  CheckCircle,
  AlertTriangle,
  Activity,
  Database,
  Cloud,
  Lock
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))'];

export const EnterpriseControlCenter = () => {
  const { configurations: ssoConfigurations, loading: ssoLoading } = useEnterpriseSSO();
  const { roles, permissions, loading: rbacLoading } = useEnterpriseRBAC();
  
  const [enterpriseMetrics, setEnterpriseMetrics] = useState<any>(null);
  const [systemHealth, setSystemHealth] = useState<any>(null);

  useEffect(() => {
    // Mock enterprise metrics - in production, fetch from actual sources
    setEnterpriseMetrics({
      totalTenants: 45,
      activeTenants: 42,
      totalUsers: 1250,
      ssoUsers: 890,
      apiCalls24h: 125000,
      uptime: 99.97,
      securityIncidents: 2,
      complianceScore: 98
    });

    setSystemHealth({
      database: { status: 'healthy', responseTime: 12, connections: 145 },
      api: { status: 'healthy', responseTime: 45, requests: 1250 },
      storage: { status: 'healthy', usage: 67, capacity: '2.5TB' },
      cdn: { status: 'healthy', hitRate: 94, bandwidth: '45GB' }
    });
  }, []);

  const isLoading = ssoLoading || rbacLoading;

  const tenantGrowthData = [
    { month: 'Jan', tenants: 25, users: 580 },
    { month: 'Feb', tenants: 32, users: 720 },
    { month: 'Mar', tenants: 38, users: 950 },
    { month: 'Apr', tenants: 42, users: 1100 },
    { month: 'May', tenants: 45, users: 1250 }
  ];

  const securityData = [
    { name: 'SSO Enabled', value: 890, color: COLORS[0] },
    { name: 'MFA Enabled', value: 1120, color: COLORS[1] },
    { name: 'Regular Auth', value: 130, color: COLORS[2] }
  ];

  const regionData = [
    { region: 'US East', tenants: 18, performance: 98 },
    { region: 'US West', tenants: 12, performance: 97 },
    { region: 'EU Central', tenants: 10, performance: 99 },
    { region: 'Asia Pacific', tenants: 5, performance: 96 }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Enterprise Control Center</h1>
          <p className="text-muted-foreground">Multi-tenant management, security, and infrastructure monitoring</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Activity className="mr-2 h-4 w-4" />
            System Health
          </Button>
          <Button>
            <Shield className="mr-2 h-4 w-4" />
            Security Center
          </Button>
        </div>
      </div>

      {/* Enterprise KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enterpriseMetrics?.totalTenants || 0}</div>
            <p className="text-xs text-muted-foreground">
              {enterpriseMetrics?.activeTenants || 0} active tenants
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enterpriseMetrics?.totalUsers?.toLocaleString() || 0}</div>
            <p className="text-xs text-muted-foreground">
              {enterpriseMetrics?.ssoUsers || 0} using SSO
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enterpriseMetrics?.uptime || 0}%</div>
            <p className="text-xs text-muted-foreground">
              SLA: 99.99% target
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enterpriseMetrics?.complianceScore || 0}/100</div>
            <p className="text-xs text-muted-foreground">
              {enterpriseMetrics?.securityIncidents || 0} incidents this month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tenants">Multi-Tenancy</TabsTrigger>
          <TabsTrigger value="security">Security & SSO</TabsTrigger>
          <TabsTrigger value="permissions">RBAC</TabsTrigger>
          <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Tenant Growth</CardTitle>
                <CardDescription>Monthly tenant and user acquisition</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={tenantGrowthData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="tenants" stroke="hsl(var(--primary))" strokeWidth={2} />
                    <Line type="monotone" dataKey="users" stroke="hsl(var(--secondary))" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Distribution</CardTitle>
                <CardDescription>Authentication methods across platform</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={securityData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label
                    >
                      {securityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Regional Performance</CardTitle>
              <CardDescription>Multi-region deployment performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={regionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="region" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="tenants" fill="hsl(var(--primary))" />
                  <Bar dataKey="performance" fill="hsl(var(--secondary))" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tenants" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Tenant Isolation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Database Isolation</span>
                    <Badge variant="default">Active</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Network Segmentation</span>
                    <Badge variant="default">Active</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Resource Quotas</span>
                    <Badge variant="default">Enforced</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Custom Domains
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">23</div>
                <p className="text-xs text-muted-foreground">Active custom domains</p>
                <Progress value={67} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-1">67% of enterprise tenants</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  White-Label
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">18</div>
                <p className="text-xs text-muted-foreground">Fully white-labeled</p>
                <Progress value={40} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-1">40% custom branding</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Tenant Management</CardTitle>
              <CardDescription>Overview of tenant configurations and status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((tenant) => (
                  <div key={tenant} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <h3 className="font-medium">Enterprise Corp {tenant}</h3>
                      <div className="flex gap-2">
                        <Badge variant="outline">Enterprise Plan</Badge>
                        <Badge variant="default">SSO Enabled</Badge>
                        <Badge variant="secondary">Custom Domain</Badge>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="text-sm text-muted-foreground">
                        — users
                      </p>
                      <p className="text-sm text-muted-foreground">
                        — uptime
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>SSO Configurations</CardTitle>
                <CardDescription>Active single sign-on providers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">SAML 2.0 Providers</span>
                    <Badge>{ssoConfigurations.filter(c => c.provider === 'saml').length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">OAuth Providers</span>
                    <Badge>{ssoConfigurations.filter(c => c.provider === 'oauth').length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Active Directory</span>
                    <Badge>{ssoConfigurations.filter(c => c.provider === 'active_directory').length}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Metrics</CardTitle>
                <CardDescription>Platform security indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm">MFA Adoption</span>
                  <span className="font-medium">89.6%</span>
                </div>
                <Progress value={89.6} />
                
                <div className="flex justify-between">
                  <span className="text-sm">Password Strength</span>
                  <span className="font-medium">94.2%</span>
                </div>
                <Progress value={94.2} />
                
                <div className="flex justify-between">
                  <span className="text-sm">Session Security</span>
                  <span className="font-medium">98.1%</span>
                </div>
                <Progress value={98.1} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="permissions" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Roles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{roles.length}</div>
                <p className="text-xs text-muted-foreground">Custom roles defined</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Permissions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{permissions.length}</div>
                <p className="text-xs text-muted-foreground">Granular permissions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Policy Engine</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Active</div>
                <p className="text-xs text-muted-foreground">Real-time enforcement</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="infrastructure" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Infrastructure component status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {systemHealth && Object.entries(systemHealth).map(([component, health]: [string, any]) => (
                  <div key={component} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${health.status === 'healthy' ? 'bg-green-500' : 'bg-red-500'}`} />
                      <span className="text-sm capitalize">{component}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{health.responseTime}ms</div>
                      <div className="text-xs text-muted-foreground">{health.status}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Auto-Scaling Status</CardTitle>
                <CardDescription>Dynamic resource allocation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm">Active Instances</span>
                  <span className="font-medium">12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">CPU Utilization</span>
                  <span className="font-medium">67%</span>
                </div>
                <Progress value={67} />
                <div className="flex justify-between">
                  <span className="text-sm">Memory Usage</span>
                  <span className="font-medium">45%</span>
                </div>
                <Progress value={45} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">SOC 2 Type II</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm">Compliant</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">GDPR</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm">Compliant</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">HIPAA</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm">Compliant</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">ISO 27001</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  <span className="text-sm">In Progress</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};