import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';
import { useHubOperationsLocations, HubLocation } from '@/hooks/internal/useHubOperationsLocations';
import { supabase } from '@/integrations/supabase/client';

interface HubContextType {
  /** Currently selected hub UUID */
  selectedHubId: string;
  /** Full location object for selected hub */
  selectedHub: HubLocation | undefined;
  /** All available locations */
  locations: HubLocation[];
  /** Whether locations are still loading */
  isLoading: boolean;
  /** Whether hub was resolved automatically or manually chosen */
  resolutionSource: 'staff_profile' | 'localStorage' | 'default' | 'manual' | 'none';
  /** Change the selected hub (persists + audits) */
  setHub: (hubId: string) => void;
  /** Whether the user needs to manually pick a hub (nothing resolved) */
  requiresSelection: boolean;
  /** Whether "All Locations" is supported for the current view */
  allowAll: boolean;
  /** Set whether "All Locations" is allowed */
  setAllowAll: (v: boolean) => void;
}

const HubContext = createContext<HubContextType | undefined>(undefined);

export const useHubContext = () => {
  const ctx = useContext(HubContext);
  if (!ctx) throw new Error('useHubContext must be used within HubContextProvider');
  return ctx;
};

const STORAGE_KEY_PREFIX = 'wc_hub_selection_';

function getStorageKey(userId: string) {
  return `${STORAGE_KEY_PREFIX}${userId}`;
}

export const HubContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useOptimizedAuth();
  const { locations, isLoading: locationsLoading, getLocationById } = useHubOperationsLocations();

  const [selectedHubId, setSelectedHubId] = useState<string>('');
  const [resolutionSource, setResolutionSource] = useState<HubContextType['resolutionSource']>('none');
  const [resolved, setResolved] = useState(false);
  const [allowAll, setAllowAll] = useState(false);
  const [staffProfileHubId, setStaffProfileHubId] = useState<string | null>(null);
  const [staffProfileLoaded, setStaffProfileLoaded] = useState(false);

  // Step 1: Load staff_profile.primary_location_id
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    
    supabase
      .from('staff_profiles')
      .select('primary_location_id')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        setStaffProfileHubId(data?.primary_location_id ?? null);
        setStaffProfileLoaded(true);
      });

    return () => { cancelled = true; };
  }, [user?.id]);

  // Step 2: Resolve hub once locations + staff profile are loaded
  useEffect(() => {
    if (locationsLoading || !staffProfileLoaded || resolved || locations.length === 0) return;

    const userId = user?.id;

    // Precedence 1: staff_profile.primary_location_id
    if (staffProfileHubId && locations.some(l => l.id === staffProfileHubId)) {
      setSelectedHubId(staffProfileHubId);
      setResolutionSource('staff_profile');
      setResolved(true);
      return;
    }

    // Precedence 2: localStorage (per-user)
    if (userId) {
      const stored = localStorage.getItem(getStorageKey(userId));
      if (stored && locations.some(l => l.id === stored)) {
        setSelectedHubId(stored);
        setResolutionSource('localStorage');
        setResolved(true);
        return;
      }
    }

    // Precedence 3: first location as default
    setSelectedHubId(locations[0].id);
    setResolutionSource('default');
    setResolved(true);
  }, [locationsLoading, staffProfileLoaded, resolved, locations, staffProfileHubId, user?.id]);

  // Audit + persist hub change
  const setHub = useCallback((hubId: string) => {
    const oldHubId = selectedHubId;
    setSelectedHubId(hubId);
    setResolutionSource('manual');

    // Persist per-user
    if (user?.id) {
      localStorage.setItem(getStorageKey(user.id), hubId);
    }

    // Audit trail (fire-and-forget)
    if (user?.id && oldHubId && oldHubId !== hubId) {
      supabase
        .from('hub_context_audit')
        .insert({
          user_id: user.id,
          old_hub_id: oldHubId || null,
          new_hub_id: hubId,
          source: 'manual',
        })
        .then(({ error }) => {
          if (error) console.error('[HubContext] Audit insert failed:', error);
        });
    }
  }, [selectedHubId, user?.id]);

  const selectedHub = useMemo(() => getLocationById(selectedHubId), [selectedHubId, locations]);
  const requiresSelection = resolved && !selectedHubId;

  const value = useMemo<HubContextType>(() => ({
    selectedHubId,
    selectedHub,
    locations,
    isLoading: locationsLoading || !resolved,
    resolutionSource,
    setHub,
    requiresSelection,
    allowAll,
    setAllowAll,
  }), [selectedHubId, selectedHub, locations, locationsLoading, resolved, resolutionSource, setHub, requiresSelection, allowAll]);

  return <HubContext.Provider value={value}>{children}</HubContext.Provider>;
};
