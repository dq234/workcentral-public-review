import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useCustomerMigration } from '@/hooks/useCustomerMigration';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { supabase } from '@/integrations/supabase/client';
import { Users, ArrowRight, CheckCircle, Clock, AlertCircle, Building2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import CustomerDetailModal from './CustomerDetailModal';

interface Customer {
  id: string;
  business_name?: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: any;
  workspace_id?: string;
  status?: string;
  type?: string;
  tags?: string[];
  custom_fields?: any;
  created_at: string;
  updated_at?: string;
}

interface MigrationStats {
  totalCustomers: number;
  readyToMigrate: number;
  inProgress: number;
  completed: number;
}

const CustomerMigrationDashboard: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([]);
  const [migrations, setMigrations] = useState<any[]>([]);
  const [stats, setStats] = useState<MigrationStats>({
    totalCustomers: 0,
    readyToMigrate: 0,
    inProgress: 0,
    completed: 0
  });
  const [loadingData, setLoadingData] = useState(true);
  const [selectedCustomerForDetail, setSelectedCustomerForDetail] = useState<Customer | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const { activeWorkspaceId } = useTenantIsolation();
  const { isSuperAdmin } = useUnifiedRoleAccess();
  const { migrating, migrateCustomers, getCustomerMigrations } = useCustomerMigration();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoadingData(true);
    try {
      // Super admins can see customers from all workspaces
      let customersQuery = supabase
        .from('customers')
        .select('*');

      // Regular users are restricted to their active workspace
      if (!isSuperAdmin && activeWorkspaceId) {
        customersQuery = customersQuery.eq('workspace_id', activeWorkspaceId);
      } else if (!isSuperAdmin && !activeWorkspaceId) {
        console.log('No active workspace ID for non-super admin user');
        return;
      }

      // Load customers from the correct table
      const { data: customersData, error: customersError } = await customersQuery
        .order('created_at', { ascending: false });

      if (customersError) throw customersError;
      setCustomers(customersData || []);

      // Load migrations
      const migrationResult = await getCustomerMigrations();
      if (migrationResult.success) {
        setMigrations(migrationResult.data || []);
      }

      // Calculate stats
      const migratedCustomerIds = new Set(
        (migrationResult.data || []).map((m: any) => m.customer_id)
      );

      const totalCustomers = customersData?.length || 0;
      const completed = migrationResult.data?.filter((m: any) => m.migration_status === 'completed').length || 0;
      const inProgress = migrationResult.data?.filter((m: any) => m.migration_status === 'pending').length || 0;
      const readyToMigrate = totalCustomers - migratedCustomerIds.size;

      setStats({
        totalCustomers,
        readyToMigrate,
        inProgress,
        completed
      });

    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load customer data');
    } finally {
      setLoadingData(false);
    }
  };

  const handleMigrateSelected = async () => {
    if (selectedCustomers.length === 0) {
      toast.error('Please select customers to migrate');
      return;
    }

    const result = await migrateCustomers(selectedCustomers, 'trial');
    if (result.success) {
      setSelectedCustomers([]);
      await loadData(); // Refresh data
    }
  };

  const toggleCustomerSelection = (customerId: string) => {
    setSelectedCustomers(prev => 
      prev.includes(customerId) 
        ? prev.filter(id => id !== customerId)
        : [...prev, customerId]
    );
  };

  const selectAllEligible = () => {
    const migratedCustomerIds = new Set(migrations.map(m => m.customer_id));
    const eligibleCustomers = customers
      .filter(c => c.email && !migratedCustomerIds.has(c.id))
      .map(c => c.id);
    setSelectedCustomers(eligibleCustomers);
  };

  const getMigrationStatus = (customerId: string) => {
    const migration = migrations.find(m => m.customer_id === customerId);
    return migration?.migration_status || null;
  };

  const getOnboardingProgress = (customerId: string) => {
    const migration = migrations.find(m => m.customer_id === customerId);
    if (!migration) return 0;
    return Math.min((migration.onboarding_step / 5) * 100, 100);
  };

  const handleViewCustomerDetails = (customer: Customer, event: React.MouseEvent) => {
    event.stopPropagation();
    setSelectedCustomerForDetail(customer);
    setDetailModalOpen(true);
  };

  if (loadingData) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Customers</p>
                <p className="text-2xl font-bold">{stats.totalCustomers}</p>
              </div>
              <Users className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ready to Migrate</p>
                <p className="text-2xl font-bold text-orange-600">{stats.readyToMigrate}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
              </div>
              <ArrowRight className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Migration Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Migration to SaaS Platform</CardTitle>
          <CardDescription>
            Convert your existing customers into SaaS users with full access to business tools
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              onClick={selectAllEligible}
              variant="outline"
              disabled={migrating}
            >
              Select All Eligible
            </Button>
            <Button
              onClick={() => setSelectedCustomers([])}
              variant="outline"
              disabled={selectedCustomers.length === 0 || migrating}
            >
              Clear Selection
            </Button>
            <Button
              onClick={handleMigrateSelected}
              disabled={selectedCustomers.length === 0 || migrating}
              className="ml-auto"
            >
              {migrating ? 'Migrating...' : `Migrate ${selectedCustomers.length} Customer${selectedCustomers.length !== 1 ? 's' : ''}`}
            </Button>
          </div>

          {selectedCustomers.length > 0 && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                Selected {selectedCustomers.length} customer{selectedCustomers.length !== 1 ? 's' : ''} for migration. 
                They will receive trial access to all business tools.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Customer List */}
      <Card>
        <CardHeader>
          <CardTitle>Customer List</CardTitle>
          <CardDescription>
            Select customers to migrate to the SaaS platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {customers.map((customer) => {
              const isSelected = selectedCustomers.includes(customer.id);
              const migrationStatus = getMigrationStatus(customer.id);
              const progress = getOnboardingProgress(customer.id);
              const hasEmail = !!customer.email;

              return (
                <div
                  key={customer.id}
                  className={`flex items-center justify-between p-4 border rounded-lg transition-colors ${
                    isSelected ? 'border-primary bg-primary/5' : 'border-border'
                  } ${
                    !hasEmail || migrationStatus ? 'opacity-60' : 'hover:bg-muted/50 cursor-pointer'
                  }`}
                  onClick={() => {
                    if (hasEmail && !migrationStatus) {
                      toggleCustomerSelection(customer.id);
                    }
                  }}
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Building2 className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">
                          {customer.business_name || customer.contact_person || 'Unnamed Customer'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {customer.email || 'No email address'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => handleViewCustomerDetails(customer, e)}
                      className="flex items-center gap-1"
                    >
                      <Eye className="h-3 w-3" />
                      Details
                    </Button>

                    {migrationStatus && (
                      <div className="text-right">
                        <Badge 
                          variant={migrationStatus === 'completed' ? 'default' : 'secondary'}
                        >
                          {migrationStatus === 'completed' ? 'Migrated' : 'In Progress'}
                        </Badge>
                        {migrationStatus === 'pending' && (
                          <div className="mt-1">
                            <Progress value={progress} className="w-20 h-2" />
                            <p className="text-xs text-muted-foreground mt-1">
                              {Math.round(progress)}% complete
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {!hasEmail && (
                      <div className="flex items-center space-x-1 text-amber-600">
                        <AlertCircle className="h-4 w-4" />
                        <span className="text-sm">No Email</span>
                      </div>
                    )}

                    {hasEmail && !migrationStatus && (
                      <input
                        type="checkbox"
                        checked={isSelected}
                        readOnly
                        className="h-4 w-4 text-primary"
                      />
                    )}
                  </div>
                </div>
              );
            })}

            {customers.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No customers found. Import customers from Zoho Books first.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <CustomerDetailModal
        customer={selectedCustomerForDetail}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
      />
    </div>
  );
};

export default CustomerMigrationDashboard;