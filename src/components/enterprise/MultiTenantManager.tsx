import React, { useState, useEffect } from 'react';
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { 
  Building2, 
  Users, 
  Settings, 
  Database, 
  Shield, 
  Globe,
  Plus,
  Edit,
  Trash2,
  Monitor,
  Palette,
  Server,
  Activity
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface Tenant {
  id: string;
  name: string;
  domain: string;
  status: 'active' | 'suspended' | 'inactive';
  plan: 'starter' | 'professional' | 'enterprise';
  userCount: number;
  storageUsed: number;
  storageLimit: number;
  customBranding: boolean;
  ssoEnabled: boolean;
  createdAt: string;
  lastActivity: string;
  features: string[];
}

interface TenantConfig {
  isolation: 'shared' | 'dedicated';
  backup: 'daily' | 'hourly' | 'realtime';
  monitoring: boolean;
  analytics: boolean;
  customDomain: boolean;
  whiteLabel: boolean;
}

const MultiTenantManager: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newTenant, setNewTenant] = useState({
    name: '',
    domain: '',
    plan: 'starter',
    adminEmail: ''
  });

  useEffect(() => {
    loadTenants();
  }, []);

  const loadTenants = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase.functions.invoke('tenant-management', {
        method: 'GET',
        headers: { Authorization: `Bearer ${session.access_token}` }
      });

      if (error) throw error;

      const transformedTenants: Tenant[] = data.tenants.map((tenant: any) => ({
        id: tenant.id,
        name: tenant.name,
        domain: tenant.domain,
        status: tenant.status,
        plan: tenant.plan,
        userCount: tenant.user_count,
        storageUsed: tenant.storage_used,
        storageLimit: tenant.storage_limit,
        customBranding: tenant.custom_branding,
        ssoEnabled: tenant.sso_enabled,
        createdAt: new Date(tenant.created_at).toLocaleDateString(),
        lastActivity: new Date(tenant.last_activity).toLocaleDateString(),
        features: tenant.tenant_features?.map((f: any) => f.feature_name) || []
      }));

      setTenants(transformedTenants);
    } catch (error) {
      console.error('Error loading tenants:', error);
      toast.error('Failed to load tenants');
    }
  };

  const createTenant = async () => {
    if (!newTenant.name || !newTenant.domain || !newTenant.adminEmail) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase.functions.invoke('tenant-management', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: {
          name: newTenant.name,
          slug: newTenant.domain.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
          domain: newTenant.domain,
          plan: newTenant.plan,
          admin_email: newTenant.adminEmail
        }
      });

      if (error) throw error;

      setNewTenant({ name: '', domain: '', plan: 'starter', adminEmail: '' });
      setIsCreating(false);
      toast.success('Tenant created successfully');
      loadTenants(); // Reload tenants
    } catch (error) {
      console.error('Error creating tenant:', error);
      toast.error('Failed to create tenant');
    }
  };

  const suspendTenant = async (tenantId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const tenant = tenants.find(t => t.id === tenantId);
      const newStatus = tenant?.status === 'suspended' ? 'active' : 'suspended';

      const { error } = await supabase.functions.invoke('tenant-management', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: { status: newStatus, tenantId }
      });

      if (error) throw error;

      setTenants(prev => 
        prev.map(tenant => 
          tenant.id === tenantId 
            ? { ...tenant, status: newStatus as any }
            : tenant
        )
      );
      toast.success('Tenant status updated');
    } catch (error) {
      console.error('Error updating tenant:', error);
      toast.error('Failed to update tenant status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500 text-white';
      case 'suspended': return 'bg-yellow-500 text-white';
      case 'inactive': return 'bg-gray-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'enterprise': return 'bg-purple-500 text-white';
      case 'professional': return 'bg-blue-500 text-white';
      case 'starter': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  // Multi-tenant sections with enhanced organization
  const tenantSections = [
    { 
      value: "tenants", 
      label: "Tenants", 
      icon: Building2, 
      category: "Core",
      description: "Manage tenant organizations and configurations"
    },
    { 
      value: "configuration", 
      label: "Configuration", 
      icon: Settings, 
      category: "Security",
      description: "Global tenant isolation and security settings"
    },
    { 
      value: "monitoring", 
      label: "Monitoring", 
      icon: Monitor, 
      category: "Operations",
      description: "Performance metrics and system health monitoring"
    }
  ];

  const categories = [
    { name: "Core", color: "bg-primary/10 text-primary border-primary/20" },
    { name: "Security", color: "bg-secondary/10 text-secondary border-secondary/20" },
    { name: "Operations", color: "bg-destructive/10 text-destructive border-destructive/20" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6 space-y-8">
      <Helmet>
        <title>Multi-Tenant Manager | Super Admin</title>
        <meta name="description" content="Enterprise multi-tenant management, configuration, and monitoring" />
      </Helmet>
      
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 rounded-2xl blur-xl opacity-50" />
        <Card className="relative border-0 bg-card/80 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <Building2 className="h-8 w-8 text-blue-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Multi-Tenant Manager
                  </CardTitle>
                  <CardDescription className="text-lg mt-2">
                    Enterprise tenant management, configuration, isolation, and monitoring
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex gap-2">
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                    ● Multi-Tenant
                  </Badge>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                    Enterprise Ready
                  </Badge>
                </div>
                <Button onClick={() => setIsCreating(true)} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Tenant
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Enhanced Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="relative border-0 bg-gradient-to-br from-blue-500/5 to-blue-600/10 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent rounded-lg opacity-50" />
          <CardHeader className="pb-3 relative">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <Building2 className="h-5 w-5 text-blue-600" />
              </div>
              <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20 text-xs">
                Active
              </Badge>
            </div>
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Tenants</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold text-blue-600">{tenants.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {tenants.filter(t => t.status === 'active').length} active organizations
            </p>
          </CardContent>
        </Card>

        <Card className="relative border-0 bg-gradient-to-br from-green-500/5 to-green-600/10 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-lg opacity-50" />
          <CardHeader className="pb-3 relative">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-green-500/10 border border-green-500/20">
                <Users className="h-5 w-5 text-green-600" />
              </div>
              <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">
                Users
              </Badge>
            </div>
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold text-green-600">
              {tenants.reduce((sum, t) => sum + t.userCount, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Across all tenants</p>
          </CardContent>
        </Card>

        <Card className="relative border-0 bg-gradient-to-br from-orange-500/5 to-orange-600/10 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent rounded-lg opacity-50" />
          <CardHeader className="pb-3 relative">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                <Database className="h-5 w-5 text-orange-600" />
              </div>
              <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-500/20 text-xs">
                Storage
              </Badge>
            </div>
            <CardTitle className="text-sm font-medium text-muted-foreground">Storage Used</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold text-orange-600">
              {tenants.reduce((sum, t) => sum + t.storageUsed, 0).toFixed(1)}GB
            </div>
            <p className="text-xs text-muted-foreground mt-1">Total capacity utilized</p>
          </CardContent>
        </Card>

        <Card className="relative border-0 bg-gradient-to-br from-purple-500/5 to-purple-600/10 backdrop-blur-sm shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-lg opacity-50" />
          <CardHeader className="pb-3 relative">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                <Shield className="h-5 w-5 text-purple-600" />
              </div>
              <Badge variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-500/20 text-xs">
                Enterprise
              </Badge>
            </div>
            <CardTitle className="text-sm font-medium text-muted-foreground">Enterprise Features</CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold text-purple-600">
              {tenants.filter(t => t.plan === 'enterprise').length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Enterprise tenants</p>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Multi-Tenant Tabs */}
      <Tabs defaultValue="tenants" className="space-y-8">
        {/* Category Navigation */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge key={category.name} variant="outline" className={`${category.color} px-3 py-1.5 text-sm font-medium`}>
                {category.name}
              </Badge>
            ))}
          </div>
          
          {/* Enhanced Tab Navigation */}
          <Card className="border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-2">
              <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 gap-1 bg-transparent h-auto p-1">
                {tenantSections.map((section) => {
                  const IconComponent = section.icon;
                  const categoryColor = categories.find(c => c.name === section.category)?.color || "";
                  
                  return (
                    <TabsTrigger
                      key={section.value}
                      value={section.value}
                      className="flex flex-col items-center gap-2 p-4 h-auto text-center data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/20 hover:bg-muted/50 transition-all duration-200 relative group"
                    >
                      <div className="flex items-center justify-center p-2 rounded-lg bg-muted/20 group-data-[state=active]:bg-primary/10 transition-colors">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-medium leading-tight">{section.label}</div>
                        <Badge variant="outline" className={`${categoryColor} text-[10px] px-1 py-0 h-auto`}>
                          {section.category}
                        </Badge>
                      </div>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </CardContent>
          </Card>
        </div>

        <TabsContent value="tenants" className="space-y-6">
          {/* Create Tenant Modal */}
          {isCreating && (
            <Card className="border-primary">
              <CardHeader>
                <CardTitle>Create New Tenant</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="tenant-name">Organization Name</Label>
                    <Input
                      id="tenant-name"
                      value={newTenant.name}
                      onChange={(e) => setNewTenant(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Acme Corporation"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tenant-domain">Subdomain</Label>
                    <div className="flex">
                      <Input
                        id="tenant-domain"
                        value={newTenant.domain}
                        onChange={(e) => setNewTenant(prev => ({ ...prev, domain: e.target.value }))}
                        placeholder="acme"
                        className="rounded-r-none"
                      />
                      <div className="px-3 py-2 bg-muted border border-l-0 rounded-r text-sm text-muted-foreground">
                        .workcentral.app
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="admin-email">Admin Email</Label>
                    <Input
                      id="admin-email"
                      type="email"
                      value={newTenant.adminEmail}
                      onChange={(e) => setNewTenant(prev => ({ ...prev, adminEmail: e.target.value }))}
                      placeholder="admin@acme.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="plan">Plan</Label>
                    <Select value={newTenant.plan} onValueChange={(value) => setNewTenant(prev => ({ ...prev, plan: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="starter">Starter</SelectItem>
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="enterprise">Enterprise</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={createTenant}>Create Tenant</Button>
                  <Button variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tenants List */}
          <div className="grid gap-4">
            {tenants.map((tenant) => (
              <Card key={tenant.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Building2 className="h-8 w-8 p-2 bg-primary/10 rounded" />
                      <div>
                        <CardTitle className="text-lg">{tenant.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{tenant.domain}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(tenant.status)}>
                        {tenant.status}
                      </Badge>
                      <Badge className={getPlanColor(tenant.plan)}>
                        {tenant.plan}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Users</div>
                      <div className="font-medium">{tenant.userCount}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Storage</div>
                      <div className="font-medium">{tenant.storageUsed}GB / {tenant.storageLimit}GB</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Created</div>
                      <div className="font-medium">{tenant.createdAt}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Last Activity</div>
                      <div className="font-medium">{tenant.lastActivity}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {tenant.features.map((feature, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Monitor className="h-4 w-4 mr-1" />
                        Monitor
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        variant={tenant.status === 'suspended' ? 'default' : 'destructive'} 
                        size="sm"
                        onClick={() => suspendTenant(tenant.id)}
                      >
                        {tenant.status === 'suspended' ? 'Activate' : 'Suspend'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="configuration" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Global Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Tenant Isolation</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Database Isolation</span>
                      <Select defaultValue="shared">
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="shared">Shared</SelectItem>
                          <SelectItem value="dedicated">Dedicated</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Schema Separation</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Cross-Tenant Queries</span>
                      <Switch />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Security & Compliance</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Data Encryption</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Audit Logging</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Compliance Monitoring</span>
                      <Switch defaultChecked />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm">Average Response Time</span>
                    <span className="font-medium">245ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Database Connections</span>
                    <span className="font-medium">1,247 / 2,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Memory Usage</span>
                    <span className="font-medium">67%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">CPU Usage</span>
                    <span className="font-medium">34%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Database Status</span>
                    <Badge className="bg-green-500 text-white">Healthy</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Cache Status</span>
                    <Badge className="bg-green-500 text-white">Optimal</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">API Gateway</span>
                    <Badge className="bg-green-500 text-white">Online</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Background Jobs</span>
                    <Badge className="bg-yellow-500 text-white">Processing</Badge>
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

export default MultiTenantManager;