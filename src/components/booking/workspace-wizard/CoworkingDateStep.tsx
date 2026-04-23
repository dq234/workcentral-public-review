/**
 * Step: Coworking Day Pass Date Selection
 * Only shown when user selects a day pass.
 * Shows real-time seat availability from RPC.
 * Uses timezone-safe local date construction (Africa/Lagos).
 */

import React, { useMemo } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarIcon, Info, Users, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useCoworkingAvailability } from '@/hooks/coworking/useCoworkingAvailability';

interface CoworkingDateStepProps {
  selectedDate?: Date;
  onDateSelect: (date: Date | undefined) => void;
  /** Location ID for availability check */
  locationId?: string;
  /** Max days ahead allowed (default: 30) */
  maxDaysAhead?: number;
}

export const CoworkingDateStep: React.FC<CoworkingDateStepProps> = ({
  selectedDate,
  onDateSelect,
  locationId,
  maxDaysAhead = 30
}) => {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const maxDate = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + maxDaysAhead);
    return d;
  }, [today, maxDaysAhead]);

  // Fetch availability for selected date
  const { data: availability, isLoading: availabilityLoading } = useCoworkingAvailability(
    locationId,
    selectedDate
  );

  return (
    <div>
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-1">Select Your Date</h3>
        <p className="text-sm text-muted-foreground">
          Choose the day you'd like to use your pass
        </p>
      </div>

      <div className="max-w-sm mx-auto space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarIcon className="h-5 w-5 text-primary" />
              Day Pass Date
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={onDateSelect}
              disabled={(date) => date < today || date > maxDate}
              initialFocus
              className={cn("p-3 pointer-events-auto w-full")}
            />

            {selectedDate && (
              <div className="mt-4 p-3 bg-primary/5 rounded-lg text-center">
                <p className="text-sm text-muted-foreground">Selected Date</p>
                <p className="font-semibold text-primary">
                  {format(selectedDate, 'EEEE, d MMMM yyyy')}
                </p>
              </div>
            )}

            {/* Seat Availability Indicator */}
            {selectedDate && locationId && (
              <div className="mt-3">
                {availabilityLoading ? (
                  <div className="flex items-center justify-center gap-2 p-3 bg-muted/50 rounded-lg">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
                    <span className="text-sm text-muted-foreground">Checking availability...</span>
                  </div>
                ) : availability ? (
                  <div className={cn(
                    "flex items-center justify-between p-3 rounded-lg border",
                    availability.is_available
                      ? "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800"
                      : "bg-destructive/10 border-destructive/20"
                  )}>
                    <div className="flex items-center gap-2">
                      {availability.is_available ? (
                        <Users className="h-4 w-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                      )}
                      <span className={cn(
                        "text-sm font-medium",
                        availability.is_available
                          ? "text-green-700 dark:text-green-300"
                          : "text-destructive"
                      )}>
                        {availability.is_available
                          ? `${availability.available_count} of ${availability.total_capacity} seats available`
                          : 'No seats available on this date'
                        }
                      </span>
                    </div>
                    {availability.is_available && (
                      <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700">
                        Available
                      </Badge>
                    )}
                  </div>
                ) : null}
              </div>
            )}

            <div className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
              <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              <span>
                Day passes are valid for the full working hours on the selected date.
                You can book up to {maxDaysAhead} days in advance.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CoworkingDateStep;
