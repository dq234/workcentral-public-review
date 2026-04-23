import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

export interface ConflictAlert {
  message: string;
  conflictingSlot: { start_time: string; end_time: string };
  suggestedAlternative?: { start_time: string; end_time: string } | null;
}

interface FreeSlot {
  start_time: string;
  end_time: string;
}

/**
 * Subscribes to real-time INSERT/UPDATE on resource_bookings for a given
 * resource + date. If a new booking overlaps the currently selected slot,
 * fires a conflict alert with a suggested alternative from the remaining free slots.
 */
export const useRealtimeConflictAlert = (
  resourceId: string | null,
  selectedDate: Date | null,
  selectedStartTime: string | null,
  selectedEndTime: string | null,
  onConflictDetected?: () => void,
  freeSlots?: FreeSlot[]
) => {
  const [conflict, setConflict] = useState<ConflictAlert | null>(null);

  const clearConflict = useCallback(() => setConflict(null), []);

  useEffect(() => {
    if (!resourceId || !selectedDate) return;

    const dateStr = selectedDate.toISOString().split('T')[0];
    const channelName = `conflict-${resourceId}-${dateStr}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'resource_bookings',
          filter: `resource_id=eq.${resourceId}`,
        },
        (payload: RealtimePostgresChangesPayload<Record<string, any>>) => {
          const row = payload.new as Record<string, any> | undefined;
          if (!row || !selectedStartTime || !selectedEndTime) return;

          // Only care about bookings on the same date
          if (row.start_date !== dateStr) return;

          // Skip cancelled/rejected
          if (row.status === 'cancelled' || row.status === 'rejected') return;

          // Check time overlap
          const newStart = row.start_time as string | null;
          const newEnd = row.end_time as string | null;
          if (!newStart || !newEnd) return;

          if (newStart < selectedEndTime && newEnd > selectedStartTime) {
            // Find the closest available alternative from free slots
            let suggestedAlternative: FreeSlot | null = null;
            if (freeSlots && freeSlots.length > 0) {
              // Find first free slot that doesn't overlap with the new booking
              const nonConflicting = freeSlots.filter(
                (s) => !(s.start_time < newEnd && s.end_time > newStart) &&
                       s.start_time !== selectedStartTime
              );

              if (nonConflicting.length > 0) {
                // Prefer the slot closest (after) to the originally selected time
                const afterSlots = nonConflicting.filter(s => s.start_time >= selectedStartTime);
                const beforeSlots = nonConflicting.filter(s => s.start_time < selectedStartTime);
                suggestedAlternative = afterSlots[0] || beforeSlots[beforeSlots.length - 1] || null;
              }
            }

            setConflict({
              message: 'This time slot was just booked by another user.',
              conflictingSlot: { start_time: newStart, end_time: newEnd },
              suggestedAlternative,
            });
            onConflictDetected?.();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [resourceId, selectedDate, selectedStartTime, selectedEndTime, onConflictDetected, freeSlots]);

  return { conflict, clearConflict };
};
