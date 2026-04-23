/**
 * Desk Availability Timeline - compact visual timeline for dedicated desks
 * Mirrors AvailabilityTimeline for office suites
 */
import React from 'react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { Calendar, Clock, AlertCircle, CheckCircle2, Timer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDeskAvailability } from '@/hooks/coworking/useDeskAvailability';

interface DeskAvailabilityTimelineProps {
  deskId: string;
  compact?: boolean;
  className?: string;
}

export const DeskAvailabilityTimeline: React.FC<DeskAvailabilityTimelineProps> = ({
  deskId,
  compact = false,
  className
}) => {
  const { data: availability, isLoading, error } = useDeskAvailability(deskId);

  if (isLoading) {
    return (
      <div className={cn("animate-pulse h-8 bg-muted rounded", className)} />
    );
  }

  if (error || !availability || availability.error) {
    return null;
  }

  const today = new Date();
  const availableFrom = availability.available_from ? parseISO(availability.available_from) : null;
  const renewalDeadline = availability.renewal_deadline ? parseISO(availability.renewal_deadline) : null;
  const leaseEnd = availability.lease_end_date ? parseISO(availability.lease_end_date) : null;

  const daysUntilAvailable = availableFrom ? differenceInDays(availableFrom, today) : 0;
  const daysUntilRenewal = renewalDeadline ? differenceInDays(renewalDeadline, today) : null;

  if (compact) {
    return (
      <div className={cn("flex items-center gap-2 text-sm", className)}>
        {availability.is_occupied ? (
          <>
            <Clock className="h-4 w-4 text-amber-500" />
            <span className="text-muted-foreground">
              Available {format(availableFrom!, 'MMM d, yyyy')}
            </span>
            {availability.can_place_hold && (
              <span className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-full min-h-11 inline-flex items-center">
                Reserve now
              </span>
            )}
          </>
        ) : (
          <>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            <span className="text-green-600 font-medium">Available now</span>
          </>
        )}
      </div>
    );
  }

  // Full timeline view
  return (
    <div className={cn("space-y-3 p-4 bg-muted/30 rounded-lg border", className)}>
      <div className="flex items-center gap-2 text-sm font-medium">
        <Calendar className="h-4 w-4" />
        <span>Availability Timeline</span>
      </div>

      <div className="relative">
        {/* Timeline bar */}
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          {availability.is_occupied ? (
            <div 
              className="h-full bg-amber-400" 
              style={{ width: `${Math.min((daysUntilAvailable / 90) * 100, 100)}%` }}
            />
          ) : (
            <div className="h-full bg-green-400 w-full" />
          )}
        </div>

        {/* Milestones */}
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <div className="flex flex-col items-start">
            <span className="font-medium text-foreground">Today</span>
            <span>{format(today, 'MMM d')}</span>
          </div>

          {renewalDeadline && daysUntilRenewal !== null && daysUntilRenewal > 0 && (
            <div className="flex flex-col items-center">
              <span className="font-medium text-amber-600">Renew by</span>
              <span>{format(renewalDeadline, 'MMM d')}</span>
            </div>
          )}

          {leaseEnd && availability.is_occupied && (
            <div className="flex flex-col items-center">
              <span className="font-medium">Lease ends</span>
              <span>{format(leaseEnd, 'MMM d')}</span>
            </div>
          )}

          {availableFrom && availability.is_occupied && (
            <div className="flex flex-col items-end">
              <span className="font-medium text-green-600">Available</span>
              <span>{format(availableFrom, 'MMM d')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Status messages */}
      <div className="space-y-2 text-sm">
        {availability.is_occupied && (
          <div className="flex items-center gap-2 text-amber-600">
            <Timer className="h-4 w-4" />
            <span>Currently occupied • Available in {daysUntilAvailable} days</span>
          </div>
        )}

        {availability.has_active_hold && (
          <div className="flex items-center gap-2 text-blue-600">
            <AlertCircle className="h-4 w-4" />
            <span>Hold placed • Expires {availability.hold_expires_at && format(parseISO(availability.hold_expires_at), 'MMM d, h:mm a')}</span>
          </div>
        )}

        {availability.can_place_hold && !availability.has_active_hold && (
          <div className="flex items-center gap-2 text-primary">
            <CheckCircle2 className="h-4 w-4" />
            <span>You can reserve this desk now</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeskAvailabilityTimeline;
