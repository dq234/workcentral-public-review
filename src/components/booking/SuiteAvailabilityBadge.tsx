import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, CheckCircle, Building } from 'lucide-react';
import { format } from 'date-fns';
import { SuiteAvailability } from '@/hooks/useOfficeSuiteLeases';

interface SuiteAvailabilityBadgeProps {
  availability: SuiteAvailability | null;
  loading?: boolean;
  onReserve?: () => void;
  showReserveButton?: boolean;
  compact?: boolean;
}

export const SuiteAvailabilityBadge: React.FC<SuiteAvailabilityBadgeProps> = ({
  availability,
  loading = false,
  onReserve,
  showReserveButton = true,
  compact = false
}) => {
  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-6 bg-muted rounded w-24" />
      </div>
    );
  }

  if (!availability) {
    return (
      <Badge variant="outline" className="gap-1">
        <Building className="h-3 w-3" />
        Status Unknown
      </Badge>
    );
  }

  // Suite is currently occupied
  if (availability.is_occupied_now) {
    // Can place a hold for future
    if (availability.can_place_hold && availability.available_from_date) {
      return (
        <div className={`flex ${compact ? 'flex-col gap-1' : 'items-center gap-3'}`}>
          <div className="flex flex-col">
            <Badge variant="secondary" className="gap-1 mb-1">
              <Building className="h-3 w-3" />
              Occupied
            </Badge>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Available from {format(new Date(availability.available_from_date), 'MMM d, yyyy')}
            </span>
          </div>
          {showReserveButton && onReserve && (
            <Button size="sm" onClick={onReserve} className="text-xs">
              Reserve for {format(new Date(availability.available_from_date), 'MMM d')}
            </Button>
          )}
        </div>
      );
    }

    // Cannot place hold yet (tenant may renew)
    return (
      <div className="flex flex-col gap-1">
        <Badge variant="secondary" className="gap-1">
          <Building className="h-3 w-3" />
          Occupied
        </Badge>
        {availability.renewal_deadline && (
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {availability.renewal_intent === 'renew' 
              ? 'Tenant renewing' 
              : `Pending renewal (deadline: ${format(new Date(availability.renewal_deadline), 'MMM d')})`
            }
          </span>
        )}
      </div>
    );
  }

  // Suite is available now
  return (
    <div className={`flex ${compact ? 'flex-col gap-1' : 'items-center gap-3'}`}>
      <Badge variant="default" className="gap-1 bg-green-600">
        <CheckCircle className="h-3 w-3" />
        Available Now
      </Badge>
      {showReserveButton && onReserve && (
        <Button size="sm" onClick={onReserve}>
          Lease This Suite
        </Button>
      )}
    </div>
  );
};
