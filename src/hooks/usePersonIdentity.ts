/**
 * usePersonIdentity — Canonical identity resolution hook.
 * 
 * Wraps resolve_person_identity RPC for React components.
 * Used by kiosk, reception, HR, and attendance.
 */
import { useState, useCallback } from 'react';
import { resolvePersonIdentity, ResolvePersonParams, ResolvePersonResult } from '@/lib/identity/resolvePersonIdentity';

export function usePersonIdentity() {
  const [isResolving, setIsResolving] = useState(false);
  const [result, setResult] = useState<ResolvePersonResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resolve = useCallback(async (params: ResolvePersonParams): Promise<ResolvePersonResult> => {
    setIsResolving(true);
    setError(null);
    try {
      const res = await resolvePersonIdentity(params);
      setResult(res);
      if (res.action === 'failed') {
        setError(res.reason);
      }
      return res;
    } catch (err: any) {
      const msg = err?.message || 'Identity resolution failed';
      setError(msg);
      const failResult: ResolvePersonResult = { personIdentityId: null, action: 'failed', reason: msg };
      setResult(failResult);
      return failResult;
    } finally {
      setIsResolving(false);
    }
  }, []);

  return { resolve, isResolving, result, error };
}
