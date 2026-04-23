import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, DollarSign, TrendingUp, Plus } from 'lucide-react';
import { useSalesLeads, useCRMClients, useCRMDeals, useCRMMetrics } from '@/hooks/crm/useCRMData';
import { useTenant } from '@/contexts/TenantContext';

interface CRMDashboardProps {
  onAddLead?: () => void;
  onAddClient?: () => void;
  onAddDeal?: () => void;
}

export const CRMDashboard: React.FC<CRMDashboardProps> = ({
  onAddLead,
  onAddClient,
  onAddDeal
}) => {
  const { tenantId } = useTenant();
  const { data: leads = [] } = useSalesLeads(tenantId);
  const { data: clients = [] } = useCRMClients(tenantId);
  const { data: deals = [] } = useCRMDeals(tenantId);

  const totalDealsValue = Array.isArray(deals) ? deals.reduce((sum, deal) => sum + (deal.deal_value || 0), 0) : 0;
  const hotLeads = Array.isArray(leads) ? leads.filter(lead => (lead as any).temperature === 'hot').length : 0;
  const activeDeals = Array.isArray(deals) ? deals.filter(deal => deal.status === 'active').length : 0;

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leads.length}</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Badge variant="secondary" className="text-xs">
                {hotLeads} hot
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients.length}</div>
            <p className="text-xs text-muted-foreground">
              Total client accounts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Deals</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeDeals}</div>
            <p className="text-xs text-muted-foreground">
              In pipeline
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₦{totalDealsValue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Total opportunity value
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onAddLead}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Lead
            </CardTitle>
            <CardDescription>
              Create a new sales lead in your pipeline
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onAddClient}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Client
            </CardTitle>
            <CardDescription>
              Register a new client account
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onAddDeal}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Create New Deal
            </CardTitle>
            <CardDescription>
              Start tracking a new deal opportunity
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest updates from your CRM</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.isArray(leads) && leads.slice(0, 5).map((lead, index) => (
              <div key={lead.id} className="flex items-center justify-between p-2 rounded-lg border">
                <div>
                  <p className="font-medium">{lead.name}</p>
                  <p className="text-sm text-muted-foreground">{lead.company || 'No company'}</p>
                </div>
                <Badge variant={(lead as any).temperature === 'hot' ? 'default' : 'secondary'}>
                  {(lead as any).temperature || 'cold'}
                </Badge>
              </div>
            ))}
            {(!Array.isArray(leads) || leads.length === 0) && (
              <p className="text-center text-muted-foreground py-4">
                No leads yet. Start by adding your first lead!
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};