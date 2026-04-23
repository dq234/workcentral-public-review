import React from 'react';
import { cn } from '@/lib/utils';
import { Calendar, CreditCard, FileText, Clock, Bell, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

interface PortalMetric {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  variant?: 'default' | 'warning' | 'success';
}

interface PortalAction {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: 'default' | 'outline' | 'ghost';
  primary?: boolean;
}

interface PortalVariantHeaderProps {
  variant: 'transient' | 'long_term';
  title?: string;
  subtitle?: string;
  primaryAction?: PortalAction;
  secondaryActions?: PortalAction[];
  metrics?: PortalMetric[];
  className?: string;
  // Transient-specific props
  nextBookingDate?: Date | null;
  creditBalance?: number;
  // Long-term specific props
  renewalDueDate?: Date | null;
  billingStatus?: 'current' | 'overdue' | 'pending';
  openTickets?: number;
  pendingMailItems?: number;
}

// UX-JOURNEY: meeting_room (transient) | private_office | virtual_office (long_term)
// Added: PortalVariantHeader - differentiated dashboard experience

export const PortalVariantHeader: React.FC<PortalVariantHeaderProps> = ({
  variant,
  title,
  subtitle,
  primaryAction,
  secondaryActions = [],
  metrics: customMetrics,
  className,
  nextBookingDate,
  creditBalance,
  renewalDueDate,
  billingStatus,
  openTickets,
  pendingMailItems
}) => {
  // Build metrics based on variant
  const getDefaultMetrics = (): PortalMetric[] => {
    if (variant === 'transient') {
      const metrics: PortalMetric[] = [];
      if (nextBookingDate) {
        metrics.push({
          label: 'Next Booking',
          value: format(nextBookingDate, 'MMM d, h:mm a'),
          icon: <Calendar className="h-4 w-4" />
        });
      }
      if (typeof creditBalance === 'number') {
        metrics.push({
          label: 'Credit Balance',
          value: `${creditBalance} hours`,
          icon: <Clock className="h-4 w-4" />,
          variant: creditBalance > 0 ? 'success' : 'default'
        });
      }
      return metrics;
    }

    // Long-term metrics
    const metrics: PortalMetric[] = [];
    if (renewalDueDate) {
      const daysUntil = Math.ceil((renewalDueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      metrics.push({
        label: 'Renewal Due',
        value: daysUntil <= 0 ? 'Overdue' : `${daysUntil} days`,
        icon: <Calendar className="h-4 w-4" />,
        variant: daysUntil <= 7 ? 'warning' : 'default'
      });
    }
    if (billingStatus) {
      metrics.push({
        label: 'Billing',
        value: billingStatus.charAt(0).toUpperCase() + billingStatus.slice(1),
        icon: <CreditCard className="h-4 w-4" />,
        variant: billingStatus === 'overdue' ? 'warning' : billingStatus === 'current' ? 'success' : 'default'
      });
    }
    if (typeof openTickets === 'number' && openTickets > 0) {
      metrics.push({
        label: 'Open Tickets',
        value: openTickets,
        icon: <Bell className="h-4 w-4" />,
        variant: 'warning'
      });
    }
    if (typeof pendingMailItems === 'number' && pendingMailItems > 0) {
      metrics.push({
        label: 'Pending Mail',
        value: pendingMailItems,
        icon: <FileText className="h-4 w-4" />
      });
    }
    return metrics;
  };

  const displayMetrics = customMetrics || getDefaultMetrics();

  const renderAction = (action: PortalAction, isPrimary: boolean = false) => (
    <Button
      key={action.label}
      variant={isPrimary ? 'default' : (action.variant || 'outline')}
      size={isPrimary ? 'default' : 'sm'}
      onClick={action.onClick}
      asChild={!!action.href}
    >
      {action.href ? (
        <a href={action.href}>{action.label}</a>
      ) : (
        action.label
      )}
    </Button>
  );

  return (
    <div className={cn(
      "rounded-lg border bg-card p-4 md:p-6",
      variant === 'transient' && "border-primary/20 bg-gradient-to-r from-primary/5 to-transparent",
      variant === 'long_term' && "border-secondary/20 bg-gradient-to-r from-secondary/5 to-transparent",
      className
    )}>
      {/* Header row */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant={variant === 'transient' ? 'default' : 'secondary'} className="text-xs">
              {variant === 'transient' ? 'Booking Account' : 'Tenant Account'}
            </Badge>
          </div>
          {title && <h2 className="text-xl font-semibold">{title}</h2>}
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {secondaryActions.map(action => renderAction(action, false))}
          {primaryAction && renderAction(primaryAction, true)}
        </div>
      </div>

      {/* Metrics row */}
      {displayMetrics.length > 0 && (
        <div className="mt-4 pt-4 border-t flex flex-wrap gap-4 md:gap-6">
          {displayMetrics.map((metric, index) => (
            <div key={index} className="flex items-center gap-2">
              {metric.icon && (
                <div className={cn(
                  "p-1.5 rounded-full",
                  metric.variant === 'warning' && "bg-amber-100 text-amber-600 dark:bg-amber-900/30",
                  metric.variant === 'success' && "bg-green-100 text-green-600 dark:bg-green-900/30",
                  (!metric.variant || metric.variant === 'default') && "bg-muted text-muted-foreground"
                )}>
                  {metric.icon}
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground">{metric.label}</p>
                <p className={cn(
                  "text-sm font-medium",
                  metric.variant === 'warning' && "text-amber-600",
                  metric.variant === 'success' && "text-green-600"
                )}>
                  {metric.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PortalVariantHeader;
