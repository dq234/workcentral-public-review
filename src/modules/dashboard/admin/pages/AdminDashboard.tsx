import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Package, CreditCard, FileText, TrendingUp, Calendar } from 'lucide-react';
import TenantAwareTeamManagement from '@/components/admin/TenantAwareTeamManagement';
import UserRoles from '../components/UserRoles';
import OrgServices from '../components/OrgServices';
import TenantAwareBillingOverview from '@/components/admin/TenantAwareBillingOverview';
import { useTenant } from '@/contexts/TenantContext';
import { useTenantAwareQuery } from '@/hooks/useTenantAwareQuery';
import { supabase } from '@/integrations/supabase/client';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const { tenantName, tenantId, isLoading, error } = useTenant();

  // Fetch KPI data
  const { data: kpiData } = useTenantAwareQuery({
    queryKey: ['admin-dashboard-kpis'],
    queryFn: async (tenantId: string) => {
      const [membersRes, servicesRes, invoicesRes, bookingsRes] = await Promise.all([
        supabase.from('workspace_members').select('id', { count: 'exact', head: true }).eq('workspace_id', tenantId),
        (supabase as any).from('workspace_services').select('id', { count: 'exact', head: true }).eq('workspace_id', tenantId).eq('status', 'active'),
        (supabase as any).from('v_all_invoices_canonical').select('id, total_amount, status').eq('workspace_id', tenantId).in('status', ['pending', 'sent']),
        (supabase as any).from('resource_bookings').select('id', { count: 'exact', head: true }).eq('workspace_id', tenantId).eq('status', 'confirmed'),
      ]);

      const pendingAmount = ((invoicesRes.data || []) as any[]).reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0);

      return {
        teamCount: membersRes.count || 0,
        activeServices: servicesRes.count || 0,
        pendingInvoices: invoicesRes.data?.length || 0,
        pendingAmount,
        activeBookings: bookingsRes.count || 0,
      };
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Loading tenant information...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Admin Dashboard | {tenantName || 'WorkCentral'}</title>
        <meta name="description" content="Organization administration and management dashboard" />
      </Helmet>

      <div className="space-y-6 p-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage {tenantName}'s team, services, and billing
          </p>
          {tenantId && (
            <p className="text-xs text-muted-foreground mt-1">
              Organization ID: {tenantId}
            </p>
          )}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Team Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpiData?.teamCount ?? '—'}</div>
              <p className="text-xs text-muted-foreground">Active members</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Services</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpiData?.activeServices ?? '—'}</div>
              <p className="text-xs text-muted-foreground">Enabled services</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpiData?.pendingInvoices ?? '—'}</div>
              <p className="text-xs text-muted-foreground">
                {kpiData?.pendingAmount ? `₦${kpiData.pendingAmount.toLocaleString()} outstanding` : 'No pending'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpiData?.activeBookings ?? '—'}</div>
              <p className="text-xs text-muted-foreground">Confirmed bookings</p>
            </CardContent>
          </Card>
        </div>

        {/* Top Row - Team and Roles */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <TenantAwareTeamManagement />
          <UserRoles />
        </div>

        {/* Bottom Row - Services and Billing */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <OrgServices />
          <TenantAwareBillingOverview />
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
