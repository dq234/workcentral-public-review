/**
 * OpsServiceHealthBoard — Displays service health status for ops staff.
 * Reads from service_configurations table.
 */

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

export const OpsServiceHealthBoard: React.FC = () => {
  const { data: services = [], isLoading } = useQuery({
    queryKey: ['ops-service-health'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_configurations')
        .select('*')
        .order('service_key');
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 30_000,
  });

  const healthIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'degraded': return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'down': return <XCircle className="h-4 w-4 text-destructive" />;
      default: return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Service Health
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading services...</p>
        ) : (
          <div className="space-y-2">
            {services.map((svc: any) => (
              <div key={svc.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div className="flex items-center gap-2">
                  {healthIcon(svc.health_status)}
                  <span className="text-sm font-medium">
                    {svc.service_key?.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={svc.is_enabled ? 'default' : 'secondary'}>
                    {svc.is_enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {svc.health_status || 'unknown'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default OpsServiceHealthBoard;
