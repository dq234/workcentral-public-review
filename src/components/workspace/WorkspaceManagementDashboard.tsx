import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building, 
  Users, 
  Search, 
  RefreshCw, 
  Database,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useCustomerWorkspaces } from '@/hooks/workspace/useCustomerWorkspaces';
import { toast } from 'sonner';

export const WorkspaceManagementDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { 
    customerWorkspaces, 
    workspaceStats, 
    isLoading, 
    migrateCustomerWorkspaces,
    refetch 
  } = useCustomerWorkspaces();

  const handleMigration = () => {
    if (confirm('Are you sure you want to migrate customers to individual workspaces? This will create new workspaces for each customer.')) {
      migrateCustomerWorkspaces.mutate();
    }
  };

  const filteredWorkspaces = customerWorkspaces.filter(workspace =>
    workspace.workspace_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    workspace.business_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    workspace.customer_email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const StatCard = ({ title, value, icon: Icon, description, variant = "default" }: {
    title: string;
    value: number;
    icon: React.ElementType;
    description: string;
    variant?: "default" | "success" | "warning" | "destructive";
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading workspace data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Workspace Management</h1>
          <p className="text-muted-foreground">
            Manage customer workspaces and monitor system health
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={refetch}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={handleMigration} disabled={migrateCustomerWorkspaces.isPending}>
            <Database className="h-4 w-4 mr-2" />
            {migrateCustomerWorkspaces.isPending ? 'Migrating...' : 'Migrate Customers'}
          </Button>
        </div>
      </div>

      {/* Statistics Overview */}
      {workspaceStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Workspaces"
            value={workspaceStats.total_workspaces}
            icon={Building}
            description="All workspaces in system"
          />
          <StatCard
            title="Customer Workspaces"
            value={workspaceStats.customer_workspaces}
            icon={Users}
            description="Dedicated customer spaces"
            variant="success"
          />
          <StatCard
            title="Active Workspaces"
            value={workspaceStats.active_workspaces}
            icon={CheckCircle}
            description="Currently operational"
            variant="success"
          />
          <StatCard
            title="Customers Without Workspace"
            value={workspaceStats.customers_without_workspace}
            icon={AlertCircle}
            description="Require workspace assignment"
            variant={workspaceStats.customers_without_workspace > 0 ? "warning" : "success"}
          />
        </div>
      )}

      <Tabs defaultValue="workspaces" className="space-y-4">
        <TabsList>
          <TabsTrigger value="workspaces">Customer Workspaces</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="migration">Migration Tools</TabsTrigger>
        </TabsList>

        <TabsContent value="workspaces" className="space-y-4">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search workspaces by name, business, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <div className="grid gap-4">
            {filteredWorkspaces.map((workspace) => (
              <Card key={workspace.workspace_id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {workspace.workspace_name}
                        {workspace.is_customer_workspace && (
                          <Badge variant="secondary">Customer</Badge>
                        )}
                      </CardTitle>
                      <CardDescription>
                        {workspace.business_name || 'No business name'}
                      </CardDescription>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <div>Contact: {workspace.contact_person || 'N/A'}</div>
                      <div>Email: {workspace.customer_email || 'N/A'}</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Workspace ID: {workspace.workspace_id?.substring(0, 8) || 'N/A'}...</span>
                      <span>Customer ID: {workspace.customer_id?.substring(0, 8) || 'N/A'}...</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      {new Date(workspace.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredWorkspaces.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No workspaces found</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? 'Try adjusting your search criteria' : 'No customer workspaces available'}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Workspace Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              {workspaceStats && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">Workspace Distribution</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Customer Workspaces:</span>
                        <span className="font-medium">{workspaceStats.customer_workspaces}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Internal Workspaces:</span>
                        <span className="font-medium">{workspaceStats.internal_workspaces}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Workspaces:</span>
                        <span className="font-medium">{workspaceStats.total_workspaces}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-3">Status Overview</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Active Workspaces:</span>
                        <span className="font-medium text-green-600">{workspaceStats.active_workspaces}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Inactive Workspaces:</span>
                        <span className="font-medium text-orange-600">{workspaceStats.inactive_workspaces}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Customers Without Workspace:</span>
                        <span className="font-medium text-red-600">{workspaceStats.customers_without_workspace}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="migration" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Customer Workspace Migration</CardTitle>
              <CardDescription>
                Tools to migrate customers to individual workspaces and manage bulk operations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border rounded-lg p-4 space-y-3">
                <h4 className="font-medium">Migrate Customers to Individual Workspaces</h4>
                <p className="text-sm text-muted-foreground">
                  This will create separate workspaces for customers currently sharing workspaces.
                  Each customer will get their own dedicated workspace.
                </p>
                <Button 
                  onClick={handleMigration}
                  disabled={migrateCustomerWorkspaces.isPending}
                  className="w-full"
                >
                  <Database className="h-4 w-4 mr-2" />
                  {migrateCustomerWorkspaces.isPending ? 'Running Migration...' : 'Run Migration'}
                </Button>
              </div>

              {workspaceStats && workspaceStats.customers_without_workspace > 0 && (
                <div className="border border-orange-200 rounded-lg p-4 bg-orange-50">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="h-4 w-4 text-orange-600" />
                    <span className="font-medium text-orange-800">Action Required</span>
                  </div>
                  <p className="text-sm text-orange-700">
                    {workspaceStats.customers_without_workspace} customers don't have assigned workspaces.
                    Running the migration will help assign them to individual workspaces.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};