/**
 * CustomerEntitlementPanel
 * 
 * Admin component showing unified service entitlements for a target user.
 * Addresses Gap #4: Admin portal lacks per-customer entitlement overview.
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Building2, Home, Users, DoorOpen, Briefcase, 
  AlertCircle, CheckCircle2, Clock, XCircle
} from 'lucide-react';
import { useAdminUserServiceEntitlements } from '@/hooks/useUserServiceEntitlements';
import { getServiceTypeLabel, type UnifiedServiceEntitlement } from '@/types/serviceEntitlements';
import { format } from 'date-fns';

interface CustomerEntitlementPanelProps {
  userId: string;
  userName?: string;
  className?: string;
}

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  virtual_office: Building2,
  private_office: Home,
  private_office_canonical: Home,
  coworking: Users,
  resource_booking: DoorOpen,
};

const STATUS_CONFIG: Record<string, { icon: React.ComponentType<{ className?: string }>; variant: 'default' | 'secondary' | 'destructive' | 'outline'; color: string }> = {
  active: { icon: CheckCircle2, variant: 'default', color: 'text-green-600' },
  confirmed: { icon: CheckCircle2, variant: 'default', color: 'text-green-600' },
  pending: { icon: Clock, variant: 'secondary', color: 'text-yellow-600' },
  cancelled: { icon: XCircle, variant: 'destructive', color: 'text-destructive' },
  expired: { icon: AlertCircle, variant: 'outline', color: 'text-muted-foreground' },
  inactive: { icon: AlertCircle, variant: 'outline', color: 'text-muted-foreground' },
};

function EntitlementRow({ entitlement }: { entitlement: UnifiedServiceEntitlement }) {
  const serviceType = entitlement.service_type.startsWith('business_tool_') 
    ? 'business_tool' 
    : entitlement.service_type;
  const Icon = SERVICE_ICONS[serviceType] || Briefcase;
  const statusConfig = STATUS_CONFIG[entitlement.status] || STATUS_CONFIG.pending;
  const StatusIcon = statusConfig.icon;

  return (
    <div className="flex items-start justify-between py-3 border-b last:border-0">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-md bg-muted">
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">
              {getServiceTypeLabel(entitlement.service_type)}
            </span>
            <Badge variant={statusConfig.variant} className="text-xs">
              <StatusIcon className={`h-3 w-3 mr-1 ${statusConfig.color}`} />
              {entitlement.status}
            </Badge>
          </div>
          
          {entitlement.period_start && entitlement.period_end && (
            <p className="text-xs text-muted-foreground">
              {format(new Date(entitlement.period_start), 'MMM d, yyyy')} — {format(new Date(entitlement.period_end), 'MMM d, yyyy')}
            </p>
          )}
          
          {entitlement.details && (
            <div className="text-xs text-muted-foreground">
              {entitlement.details.monthly_amount && (
                <span>₦{Number(entitlement.details.monthly_amount).toLocaleString()}/mo</span>
              )}
              {entitlement.details.total_amount && !entitlement.details.monthly_amount && (
                <span>₦{Number(entitlement.details.total_amount).toLocaleString()}</span>
              )}
              {entitlement.details.quantity && entitlement.details.quantity > 1 && (
                <span className="ml-2">× {entitlement.details.quantity}</span>
              )}
            </div>
          )}
        </div>
      </div>
      
      <code className="text-xs text-muted-foreground font-mono">
        {entitlement.entitlement_id.slice(0, 8)}
      </code>
    </div>
  );
}

export function CustomerEntitlementPanel({ userId, userName, className }: CustomerEntitlementPanelProps) {
  const { data: entitlements, isLoading, error } = useAdminUserServiceEntitlements(userId);

  const activeCount = entitlements?.filter(e => e.status === 'active' || e.status === 'confirmed').length ?? 0;

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center justify-between">
          <span>Service Entitlements</span>
          {!isLoading && (
            <Badge variant="outline" className="font-normal">
              {activeCount} Active
            </Badge>
          )}
        </CardTitle>
        {userName && (
          <p className="text-sm text-muted-foreground">{userName}</p>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex items-center gap-2 text-destructive text-sm">
            <AlertCircle className="h-4 w-4" />
            <span>Failed to load entitlements</span>
          </div>
        ) : entitlements && entitlements.length > 0 ? (
          <ScrollArea className="max-h-[400px]">
            <div className="space-y-1">
              {entitlements.map((e) => (
                <EntitlementRow key={e.entitlement_id} entitlement={e} />
              ))}
            </div>
          </ScrollArea>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-6">
            No service entitlements found for this user
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default CustomerEntitlementPanel;
