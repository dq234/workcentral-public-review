import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, CheckCircle, XCircle } from 'lucide-react';
import { useTenantAwareQuery } from '@/hooks/useTenantAwareQuery';
import { supabase } from '@/integrations/supabase/client';

interface OrgServicesProps {
  className?: string;
}

export const OrgServices: React.FC<OrgServicesProps> = ({ className }) => {
  // Fetch workspace services
  const { data: services, isLoading } = useTenantAwareQuery({
    queryKey: ['admin-org-services'],
    queryFn: async (tenantId: string) => {
      const { data, error } = await (supabase as any)
        .from('workspace_services')
        .select('id, service_type, status, service_name, created_at')
        .eq('workspace_id', tenantId);

      if (error) throw error;
      return data || [];
    },
  });

  // Fetch active subscriptions count
  const { data: subscriptions } = useTenantAwareQuery({
    queryKey: ['admin-org-subscriptions'],
    queryFn: async (tenantId: string) => {
      const { data, error } = await (supabase as any)
        .from('user_subscriptions')
        .select('id, status')
        .eq('workspace_id', tenantId);

      if (error) throw error;
      return data || [];
    },
  });

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-48">
          <div className="text-sm text-muted-foreground">Loading services...</div>
        </CardContent>
      </Card>
    );
  }

  const activeServices = services?.filter(s => s.status === 'active') || [];
  const inactiveServices = services?.filter(s => s.status !== 'active') || [];
  const activeSubscriptions = subscriptions?.filter(s => s.status === 'active')?.length || 0;

  const formatServiceType = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Organization Services
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-muted/50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{activeServices.length}</div>
            <p className="text-xs text-muted-foreground">Active Services</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-muted-foreground">{inactiveServices.length}</div>
            <p className="text-xs text-muted-foreground">Inactive</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground">Subscriptions</p>
          </div>
        </div>

        {/* Services List */}
        <div className="space-y-3">
          {services && services.length > 0 ? (
            services.map((service: any) => (
              <div key={service.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {service.status === 'active' ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-muted-foreground" />
                  )}
                  <div>
                    <h4 className="font-medium text-sm">{formatServiceType(service.service_type)}</h4>
                    <p className="text-xs text-muted-foreground">
                      Added {new Date(service.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Badge variant={service.status === 'active' ? 'default' : 'secondary'}>
                  {service.status}
                </Badge>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No services configured for this organization.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrgServices;
