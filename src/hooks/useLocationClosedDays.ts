import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

/**
 * Fetches closed days of week for a resource's location from location_opening_hours.
 * Returns a Set of day-of-week numbers (0=Sunday, 6=Saturday) that are closed.
 */
export function useLocationClosedDays(resourceId: string | null) {
  const [closedDays, setClosedDays] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    if (!resourceId) return;
    setLoading(true);
    try {
      // Get location_id for the resource
      const { data: resource } = await supabase
        .from('workspace_resources')
        .select('location_id')
        .eq('id', resourceId)
        .single();

      if (!resource?.location_id) {
        setClosedDays(new Set());
        return;
      }

      // Get closed days from location_opening_hours
      const { data: hours } = await supabase
        .from('location_opening_hours' as any)
        .select('day_of_week, is_closed')
        .eq('location_id', resource.location_id);

      if (!hours || hours.length === 0) {
        setClosedDays(new Set());
        return;
      }

      // Days present with is_closed=true, plus days NOT present at all (implicitly closed)
      const presentDays = new Set((hours as any[]).map((h: any) => h.day_of_week as number));
      const closed = new Set<number>();
      
      for (const h of hours as any[]) {
        if (h.is_closed) closed.add(h.day_of_week as number);
      }
      // Days 0-6 not present in the table are implicitly closed
      for (let d = 0; d < 7; d++) {
        if (!presentDays.has(d)) closed.add(d);
      }

      setClosedDays(closed);
    } catch (err) {
      console.error('Error fetching location closed days:', err);
    } finally {
      setLoading(false);
    }
  }, [resourceId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { closedDays, loading };
}
