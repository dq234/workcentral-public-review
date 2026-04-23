/**
 * ServiceEntitlementOverview
 * 
 * Ops dashboard widget showing cross-service entitlement visibility.
 * Addresses Gap #5: Ops dashboard has no cross-service entitlement visibility.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Building2, Home, Users, DoorOpen, Briefcase,
  TrendingUp, AlertTriangle
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';

interface ServiceStats {
  service_type: string;
  total: number;
  active: number;
  pending: number;
  expiring_soon: number;
}

const SERVICE_CONFIG: Record<string, { icon: React.ComponentType<{ className?: string }>; label: string; color: string }> = {
  virtual_office: { icon: Building2, label: 'Virtual Office', color: 'bg-blue-500' },
  private_office: { icon: Home, label: 'Private Office', color: 'bg-purple-500' },
  private_office_canonical: { icon: Home, label: 'Private Office', color: 'bg-purple-500' },
  coworking: { icon: Users, label: 'Coworking', color: 'bg-green-500' },
  resource_booking: { icon: DoorOpen, label: 'Room Bookings', color: 'bg-orange-500' },
};

async function fetchEntitlementStats(): Promise<ServiceStats[]> {
  // Query aggregated stats from the unified view
  const { data, error } = await supabase
    .from('v_unified_service_entitlements' as any)
    .select('service_type, status, period_end');

  if (error) throw error;

  const now = new Date();
  const soon = new Date();
  soon.setDate(soon.getDate() + 30);

  // Aggregate by service type
  const statsMap = new Map<string, ServiceStats>();

  (data || []).forEach((row: any) => {
    const type = row.service_type?.startsWith('business_tool_') ? 'business_tool' : row.service_type;
    if (!type) return;

    if (!statsMap.has(type)) {
      statsMap.set(type, { service_type: type, total: 0, active: 0, pending: 0, expiring_soon: 0 });
    }

    const stats = statsMap.get(type)!;
    stats.total++;

    if (row.status === 'active' || row.status === 'confirmed') {
      stats.active++;
      if (row.period_end) {
        const end = new Date(row.period_end);
        if (end > now && end <= soon) {
          stats.expiring_soon++;
        }
      }
    } else if (row.status === 'pending') {
      stats.pending++;
    }
  });

  return Array.from(statsMap.values()).sort((a, b) => b.active - a.active);
}

function ServiceStatCard({ stats }: { stats: ServiceStats }) {
  const config = SERVICE_CONFIG[stats.service_type] || { 
    icon: Briefcase, 
    label: stats.service_type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    color: 'bg-gray-500'
  };
  const Icon = config.icon;
  const activePercent = stats.total > 0 ? (stats.active / stats.total) * 100 : 0;

  return (
    <div className="p-4 border rounded-lg space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded ${config.color}/10`}>
            <Icon className={`h-4 w-4 ${config.color.replace('bg-', 'text-')}`} />
          </div>
          <span className="font-medium text-sm">{config.label}</span>
        </div>
        <Badge variant="outline" className="text-xs">
          {stats.total} total
        </Badge>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Active</span>
          <span className="font-medium">{stats.active}</span>
        </div>
        <Progress value={activePercent} className="h-1.5" />
      </div>

      <div className="flex items-center justify-between text-xs">
        {stats.pending > 0 && (
          <span className="text-yellow-600">
            {stats.pending} pending
          </span>
        )}
        {stats.expiring_soon > 0 && (
          <span className="flex items-center gap-1 text-orange-600">
            <AlertTriangle className="h-3 w-3" />
            {stats.expiring_soon} expiring soon
          </span>
        )}
        {stats.pending === 0 && stats.expiring_soon === 0 && (
          <span className="text-muted-foreground">—</span>
        )}
      </div>
    </div>
  );
}

export function ServiceEntitlementOverview({ className }: { className?: string }) {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['ops-entitlement-stats'],
    queryFn: fetchEntitlementStats,
    staleTime: 5 * 60 * 1000, // 5 min
  });

  const totalActive = stats?.reduce((sum, s) => sum + s.active, 0) ?? 0;
  const totalExpiring = stats?.reduce((sum, s) => sum + s.expiring_soon, 0) ?? 0;

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Service Entitlements
          </CardTitle>
          {!isLoading && (
            <div className="flex items-center gap-2">
              <Badge variant="default">{totalActive} Active</Badge>
              {totalExpiring > 0 && (
                <Badge variant="outline" className="text-orange-600 border-orange-300">
                  {totalExpiring} Expiring
                </Badge>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">Failed to load entitlement stats</p>
        ) : stats && stats.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {stats.map((s) => (
              <ServiceStatCard key={s.service_type} stats={s} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-6">
            No entitlement data available
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default ServiceEntitlementOverview;
