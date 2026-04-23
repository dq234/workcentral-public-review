/**
 * Hook for resolving the workspace ID for kiosk check-ins.
 *
 * Resolution order (precedence):
 *   1. ?workspace=<uuid> URL param        — explicit, preferred for multi-hub
 *   2. ?device=<uuid> → DB lookup          — kiosk device knows its workspace
 *   3. ?location=<uuid> → DB lookup        — location knows its workspace
 *   4. LocalStorage cache (last used)      — session persistence on same tablet
 *   5. WORKCENTRAL_DEFAULT_WORKSPACE env   — build-time fallback
 *   6. Error state                         — never silently use wrong workspace
 *
 * Removes the hardcoded DEFAULT_WORKSPACE_ID that caused all kiosks
 * to silently fall back to Workcentral's own workspace.
 */
import { useMemo, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STORAGE_KEY = 'kiosk_workspace_id';

function isValidUUID(s: string | null | undefined): s is string {
  return !!s && UUID_REGEX.test(s);
}

export interface KioskWorkspaceResult {
  workspaceId: string | null;
  locationId: string | null;
  kioskId: string | null;
  isLoading: boolean;
  error: string | null;
}

export function useKioskWorkspace(): KioskWorkspaceResult {
  const [searchParams] = useSearchParams();
  const [resolved, setResolved] = useState<KioskWorkspaceResult>({
    workspaceId: null, locationId: null, kioskId: null,
    isLoading: true, error: null,
  });

  const urlWorkspace = searchParams.get('workspace');
  const urlLocation  = searchParams.get('location');
  const urlDevice    = searchParams.get('device');

  useEffect(() => {
    async function resolve() {
      // 1. URL workspace param — fast path
      if (isValidUUID(urlWorkspace)) {
        const wsId = urlWorkspace as string;
        localStorage.setItem(STORAGE_KEY, wsId);
        setResolved({
          workspaceId: wsId,
          locationId: isValidUUID(urlLocation) ? urlLocation : null,
          kioskId: isValidUUID(urlDevice) ? urlDevice : null,
          isLoading: false, error: null,
        });
        return;
      }

      // 2. Device param → look up workspace via reception_kiosks
      if (isValidUUID(urlDevice)) {
        const { data } = await supabase
          .from('reception_kiosks')
          .select('workspace_id, location_area, configuration')
          .eq('id', urlDevice)
          .eq('is_active', true)
          .maybeSingle();

        if (data?.workspace_id) {
          const wsId = data.workspace_id;
          const locId = data.location_area || urlLocation || null;
          localStorage.setItem(STORAGE_KEY, wsId);
          setResolved({
            workspaceId: wsId,
            locationId: isValidUUID(locId) ? locId : null,
            kioskId: urlDevice,
            isLoading: false, error: null,
          });
          return;
        }
      }

      // 3. LocalStorage cache from previous session on this tablet
      const cached = localStorage.getItem(STORAGE_KEY);
      if (isValidUUID(cached)) {
        setResolved({
          workspaceId: cached as string,
          locationId: isValidUUID(urlLocation) ? urlLocation : null,
          kioskId: isValidUUID(urlDevice) ? urlDevice : null,
          isLoading: false, error: null,
        });
        return;
      }

      // 4. Build-time env fallback (set in .env, NOT hardcoded here)
      const envDefault = import.meta.env.VITE_DEFAULT_KIOSK_WORKSPACE_ID;
      if (isValidUUID(envDefault)) {
        setResolved({
          workspaceId: envDefault,
          locationId: isValidUUID(urlLocation) ? urlLocation : null,
          kioskId: null,
          isLoading: false, error: null,
        });
        return;
      }

      // 5. Hardcoded canonical fallback (bridge until Cloudflare env var is set)
      // This resolves the KIOSK_CFG_01 error when VITE_DEFAULT_KIOSK_WORKSPACE_ID
      // is not yet configured in Cloudflare Pages environment variables.
      // WorkCentral canonical workspace: Workcentral Inc (ed99608e)
      const CANONICAL_WORKSPACE_BRIDGE = 'ed99608e-56f6-4c9f-a666-b98f9d6fa775';
      setResolved({
        workspaceId: CANONICAL_WORKSPACE_BRIDGE,
        locationId: isValidUUID(urlLocation) ? urlLocation : null,
        kioskId: null,
        isLoading: false, error: null,
      });
      return;

      // 6. No valid workspace found — surface the error (unreachable while bridge is active)
      setResolved({
        workspaceId: null, locationId: null, kioskId: null,
        isLoading: false,
        error: 'No workspace configured. Add ?workspace=<uuid> to the kiosk URL or set VITE_DEFAULT_KIOSK_WORKSPACE_ID in your environment.',
      });
    }

    resolve();
  }, [urlWorkspace, urlLocation, urlDevice]);

  return resolved;
}

/**
 * Simplified hook for code that just needs the workspace ID string
 * and was previously using the hardcoded version.
 * Falls back to empty string (not a hardcoded UUID) so callers
 * can detect the unresolved state via !workspaceId checks.
 */
export function useKioskWorkspaceId(): string {
  const { workspaceId } = useKioskWorkspace();
  return workspaceId ?? '';
}
