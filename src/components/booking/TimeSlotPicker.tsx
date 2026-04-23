
import React, { useEffect, useCallback, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Clock, CheckCircle, XCircle, AlertTriangle, ShieldAlert, ArrowRight, RefreshCw, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useResourceAvailability } from '@/hooks/useResourceAvailability';
import { useRealtimeConflictAlert } from '@/hooks/useRealtimeConflictAlert';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { getNextAvailableSlot } from '@/services/workspace/booking/nextAvailableService';

interface TimeSlotPickerProps {
  resourceId: string;
  selectedDate: Date;
  selectedStartTime: string | null;
  selectedEndTime: string | null;
  onTimeSelect: (startTime: string, endTime: string) => void;
  onDateJump?: (date: Date) => void;
  durationMinutes?: number;
}

export const TimeSlotPicker: React.FC<TimeSlotPickerProps> = ({
  resourceId,
  selectedDate,
  selectedStartTime,
  selectedEndTime,
  onTimeSelect,
  onDateJump,
  durationMinutes = 60,
}) => {
  const { t } = useTranslation();
  const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSearchingNext, setIsSearchingNext] = useState(false);
  const {
    fetchAvailability,
    freeSlots,
    busySlots,
    isClosed,
    policy,
    loading,
    error,
  } = useResourceAvailability(resourceId, selectedDate, durationMinutes);

  // Memoize freeSlots reference for the realtime hook
  const freeSlotsRef = useMemo(() => freeSlots, [freeSlots]);

  // Real-time conflict detection for the selected slot
  const handleConflictDetected = useCallback(() => {
    toast.error('Slot conflict detected', {
      description: 'The time slot you selected was just booked. Please pick another.',
    });
    // Re-fetch availability to reflect the latest state
    if (resourceId && dateStr) {
      fetchAvailability(dateStr);
    }
  }, [resourceId, dateStr, fetchAvailability]);

  const { conflict, clearConflict } = useRealtimeConflictAlert(
    resourceId,
    selectedDate,
    selectedStartTime,
    selectedEndTime,
    handleConflictDetected,
    freeSlotsRef
  );

  // Refresh handler
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchAvailability(dateStr);
    setIsRefreshing(false);
    toast.success(t('booking.availability_refreshed', 'Availability refreshed'));
  }, [fetchAvailability, dateStr, t]);

  // Slots are now RPC-driven for the requested duration — no client-side filtering needed

  // Fetch RPC availability when date or resource changes
  useEffect(() => {
    if (resourceId && dateStr) {
      fetchAvailability(dateStr);
    }
  }, [resourceId, dateStr, fetchAvailability]);

  const formatTime = (time: string) => {
    const hour = parseInt(time.split(':')[0]);
    const min = time.split(':')[1] || '00';
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${min} ${ampm}`;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5 text-primary" />
            {t('booking.time_slots', 'Available Time Slots')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="h-14 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Error state — no fallback to client-side computation
  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5 text-primary" />
            {t('booking.time_slots', 'Available Time Slots')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <AlertTriangle className="h-10 w-10 mx-auto text-destructive mb-2" />
            <p className="text-muted-foreground">Availability can't be loaded right now.</p>
            <p className="text-sm text-muted-foreground mt-1">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Closed day
  if (isClosed) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5 text-primary" />
            {t('booking.time_slots', 'Available Time Slots')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <XCircle className="h-10 w-10 mx-auto text-destructive mb-2" />
            <p className="text-muted-foreground">This location is closed on this day.</p>
            <p className="text-sm text-muted-foreground mt-1">{t('booking.try_different_date')}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const openingHoursLabel = policy
    ? `${formatTime(policy.open_time)} – ${formatTime(policy.close_time)}`
    : '';

  return (
    <Card>
      <CardHeader className="space-y-3">
        <CardTitle className="flex items-center justify-between text-lg">
          <span className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            {t('booking.time_slots', 'Available Time Slots')}
          </span>
          <div className="flex items-center gap-2">
            {openingHoursLabel && (
              <span className="text-xs text-muted-foreground font-normal">{openingHoursLabel}</span>
            )}
            <Badge variant={freeSlots.length > 0 ? 'default' : 'destructive'}>
              {freeSlots.length} {t('booking.available', 'Available')}
            </Badge>
          </div>
        </CardTitle>
        {/* Refresh control */}
        <div className="flex items-center gap-2 justify-end">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs gap-1"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")} />
            {t('booking.refresh', 'Refresh')}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Real-time conflict alert with fallback guidance */}
        {conflict && (
          <Alert variant="destructive" className="mb-4">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle className="flex items-center justify-between">
              {t('booking.slot_unavailable', 'Slot No Longer Available')}
              <button
                onClick={clearConflict}
                className="text-xs underline hover:no-underline font-normal"
              >
                {t('booking.dismiss', 'Dismiss')}
              </button>
            </AlertTitle>
            <AlertDescription className="space-y-2">
              <p className="text-sm">{conflict.message}</p>
              {conflict.suggestedAlternative ? (
                <div className="flex items-center gap-2 mt-2 p-2 rounded-md bg-background/80 border border-border">
                  <Clock className="h-4 w-4 text-primary flex-shrink-0" />
                  <span className="text-sm text-foreground">
                    {t('booking.try_instead', 'Try instead:')} <strong>{formatTime(conflict.suggestedAlternative.start_time)} → {formatTime(conflict.suggestedAlternative.end_time)}</strong>
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="ml-auto h-7 text-xs"
                    onClick={() => {
                      onTimeSelect(conflict.suggestedAlternative!.start_time, conflict.suggestedAlternative!.end_time);
                      clearConflict();
                      toast.success(t('booking.slot_selected', 'Alternative slot selected'));
                    }}
                  >
                    {t('booking.select', 'Select')} <ArrowRight className="ml-1 h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground mt-1">
                  {t('booking.no_alternatives', 'No nearby alternatives available. Try a different date or refresh the page.')}
                </p>
              )}
            </AlertDescription>
          </Alert>
        )}

        {freeSlots.length === 0 && busySlots.length === 0 ? (
          <div className="text-center py-6">
            <XCircle className="h-10 w-10 mx-auto text-destructive mb-2" />
            <p className="text-muted-foreground">{t('booking.no_slots')}</p>
            <p className="text-sm text-muted-foreground mt-1">
              {t('booking.try_different_date')}
            </p>
            {/* G1: Find Next Available Slot CTA */}
            <Button
              variant="default"
              size="sm"
              className="mt-3 gap-2"
              disabled={isSearchingNext}
              onClick={async () => {
                setIsSearchingNext(true);
                try {
                  const result = await getNextAvailableSlot(
                    resourceId,
                    dateStr,
                    durationMinutes,
                    14
                  );
                  if (result.found && result.next_slot) {
                    const nextDate = new Date(result.next_slot.date + 'T00:00:00');
                    toast.success(`Found availability: ${result.next_slot.label}`, {
                      description: `Scanned ${result.scanned_days} day(s)`,
                    });
                    // Jump the calendar to the found date
                    if (onDateJump) {
                      onDateJump(nextDate);
                    }
                    // Auto-select the returned slot
                    onTimeSelect(result.next_slot.start_time, result.next_slot.end_time);
                  } else {
                    toast.info(result.reason || 'No availability in the next 14 days.');
                  }
                } catch (err) {
                  console.error('Next available search failed:', err);
                  toast.error('Failed to search for availability.');
                } finally {
                  setIsSearchingNext(false);
                }
              }}
            >
              <Search className={cn("h-4 w-4", isSearchingNext && "animate-spin")} />
              {isSearchingNext
                ? t('booking.searching', 'Searching…')
                : t('booking.find_next_available', 'Find next available slot')}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Available slots */}
            {freeSlots.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                {freeSlots.map((slot) => {
                  const isSelected = selectedStartTime === slot.start_time;

                  return (
                    <button
                      key={slot.start_time}
                      onClick={() => onTimeSelect(slot.start_time, slot.end_time)}
                      className={cn(
                        "flex flex-col items-center justify-center p-3 rounded-lg border-2 text-sm transition-all",
                        !isSelected && "border-border hover:border-primary/50 hover:bg-primary/5 cursor-pointer",
                        isSelected && "border-primary bg-primary/10 text-primary ring-2 ring-primary/20"
                      )}
                    >
                      <span className="font-medium">{formatTime(slot.start_time)}</span>
                      <span className="text-xs text-muted-foreground">
                        → {formatTime(slot.end_time)}
                      </span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                        <CheckCircle className="h-3 w-3" /> {t('booking.open')}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Booked / unavailable slots */}
            {busySlots.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                  <XCircle className="h-3.5 w-3.5" /> {t('booking.booked_slots', 'Already booked')}
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                  {busySlots.map((slot) => (
                    <div
                      key={slot.start_time}
                      className="flex flex-col items-center justify-center p-3 rounded-lg border-2 border-destructive/20 bg-destructive/5 text-sm opacity-60 cursor-not-allowed select-none"
                    >
                      <span className="font-medium line-through text-muted-foreground">{formatTime(slot.start_time)}</span>
                      <span className="text-xs text-muted-foreground line-through">
                        → {formatTime(slot.end_time)}
                      </span>
                      <span className="text-xs text-destructive flex items-center gap-1 mt-1">
                        <XCircle className="h-3 w-3" /> {t('booking.booked', 'Booked')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
