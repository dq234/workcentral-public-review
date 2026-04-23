import React from 'react';
import { cn } from '@/lib/utils';
import { format, differenceInDays, isPast, isToday, isFuture } from 'date-fns';
import { Calendar, Clock, AlertCircle, CheckCircle, Building, CalendarClock, Flag } from 'lucide-react';
import { SuiteAvailability } from '@/hooks/useOfficeSuiteLeases';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface AvailabilityTimelineProps {
  availability: SuiteAvailability | null;
  loading?: boolean;
  compact?: boolean;
  className?: string;
}

interface TimelineMilestone {
  id: string;
  label: string;
  date: Date | null;
  icon: React.ComponentType<{ className?: string }>;
  status: 'past' | 'current' | 'future' | 'highlight';
  description?: string;
}

export const AvailabilityTimeline: React.FC<AvailabilityTimelineProps> = ({
  availability,
  loading = false,
  compact = false,
  className
}) => {
  if (loading) {
    return (
      <div className={cn("animate-pulse", className)}>
        <div className="h-16 bg-muted rounded-lg" />
      </div>
    );
  }

  if (!availability) {
    return (
      <div className={cn("p-3 bg-muted/50 rounded-lg text-center", className)}>
        <Building className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
        <p className="text-sm text-muted-foreground">Availability status unavailable</p>
      </div>
    );
  }

  const today = new Date();
  
  // Build milestones based on availability data
  const milestones: TimelineMilestone[] = [];

  // Today milestone
  milestones.push({
    id: 'today',
    label: 'Today',
    date: today,
    icon: Calendar,
    status: 'current',
    description: format(today, 'MMM d, yyyy')
  });

  // If occupied, add renewal and lease end dates
  if (availability.is_occupied_now) {
    // Renewal deadline (if exists)
    if (availability.renewal_deadline) {
      const renewalDeadline = new Date(availability.renewal_deadline);
      const daysUntil = differenceInDays(renewalDeadline, today);
      milestones.push({
        id: 'renewal',
        label: 'Renewal Deadline',
        date: renewalDeadline,
        icon: Clock,
        status: isPast(renewalDeadline) ? 'past' : (daysUntil <= 7 ? 'highlight' : 'future'),
        description: availability.renewal_intent 
          ? `Intent: ${availability.renewal_intent}` 
          : (isPast(renewalDeadline) ? 'Deadline passed' : `${daysUntil} days left`)
      });
    }

    // Lease end date
    if (availability.current_lease_end_date) {
      const leaseEnd = new Date(availability.current_lease_end_date);
      milestones.push({
        id: 'lease-end',
        label: 'Lease Ends',
        date: leaseEnd,
        icon: Flag,
        status: isPast(leaseEnd) ? 'past' : 'future',
        description: format(leaseEnd, 'MMM d, yyyy')
      });
    }

    // Available from date
    if (availability.available_from_date) {
      const availableFrom = new Date(availability.available_from_date);
      milestones.push({
        id: 'available',
        label: 'Available From',
        date: availableFrom,
        icon: CheckCircle,
        status: isPast(availableFrom) ? 'past' : 'highlight',
        description: format(availableFrom, 'MMM d, yyyy')
      });
    }

    // Hold window (if can place hold)
    if (availability.can_place_hold) {
      milestones.push({
        id: 'hold-window',
        label: 'Reserve Now',
        date: null,
        icon: CalendarClock,
        status: 'highlight',
        description: 'Hold window open'
      });
    }
  } else {
    // Available now
    milestones.push({
      id: 'available-now',
      label: 'Available Now',
      date: today,
      icon: CheckCircle,
      status: 'highlight',
      description: 'Ready for immediate lease'
    });
  }

  // Sort milestones by date (nulls at end)
  milestones.sort((a, b) => {
    if (!a.date) return 1;
    if (!b.date) return -1;
    return a.date.getTime() - b.date.getTime();
  });

  // Compact mode - just show key info inline
  if (compact) {
    return (
      <div className={cn("flex items-center gap-2 flex-wrap", className)}>
        {availability.is_occupied_now ? (
          <>
            <Badge variant="secondary" className="gap-1">
              <Building className="h-3 w-3" />
              Occupied
            </Badge>
            {availability.available_from_date && (
              <span className="text-xs text-muted-foreground">
                Available {format(new Date(availability.available_from_date), 'MMM d')}
              </span>
            )}
            {availability.can_place_hold && (
              <Badge variant="outline" className="gap-1 text-primary border-primary">
                <CalendarClock className="h-3 w-3" />
                Reserve
              </Badge>
            )}
          </>
        ) : (
          <Badge className="gap-1 bg-green-600">
            <CheckCircle className="h-3 w-3" />
            Available Now
          </Badge>
        )}
      </div>
    );
  }

  // Full timeline view
  return (
    <TooltipProvider>
      <div className={cn("p-4 bg-muted/30 rounded-lg", className)}>
        <div className="flex items-center gap-1 mb-3">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Availability Timeline</span>
        </div>
        
        <div className="relative flex items-center">
          {/* Timeline line */}
          <div className="absolute left-0 right-0 h-0.5 bg-border top-1/2 -translate-y-1/2" />
          
          {/* Milestones */}
          <div className="relative flex justify-between w-full">
            {milestones.map((milestone, index) => (
              <Tooltip key={milestone.id}>
                <TooltipTrigger asChild>
                  <div className="flex flex-col items-center relative z-10">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center border-2 bg-background transition-colors",
                      milestone.status === 'current' && "border-primary bg-primary text-primary-foreground",
                      milestone.status === 'past' && "border-muted-foreground bg-muted text-muted-foreground",
                      milestone.status === 'future' && "border-border bg-background text-muted-foreground",
                      milestone.status === 'highlight' && "border-green-500 bg-green-50 text-green-600 dark:bg-green-950"
                    )}>
                      <milestone.icon className="h-4 w-4" />
                    </div>
                    <span className={cn(
                      "text-xs mt-1 text-center max-w-[60px] truncate",
                      milestone.status === 'current' && "font-medium text-foreground",
                      milestone.status === 'past' && "text-muted-foreground",
                      milestone.status === 'future' && "text-muted-foreground",
                      milestone.status === 'highlight' && "font-medium text-green-600"
                    )}>
                      {milestone.label}
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-center">
                    <p className="font-medium">{milestone.label}</p>
                    {milestone.description && (
                      <p className="text-xs text-muted-foreground">{milestone.description}</p>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>

        {/* Summary text */}
        <div className="mt-3 pt-3 border-t border-border/50">
          {availability.is_occupied_now ? (
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
              <span className="text-muted-foreground">
                {availability.can_place_hold 
                  ? `This suite is occupied but you can reserve it starting ${availability.available_from_date ? format(new Date(availability.available_from_date), 'MMMM d, yyyy') : 'when available'}.`
                  : availability.renewal_intent === 'renew'
                    ? 'Current tenant is renewing. Check back later.'
                    : 'Pending tenant decision on renewal.'
                }
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
              <span className="text-muted-foreground">
                This suite is available for immediate occupancy. Start your lease today!
              </span>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
};

export default AvailabilityTimeline;
