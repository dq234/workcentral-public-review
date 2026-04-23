/**
 * useRolePrompt — convenience hook for resolving role-aware prompts in components.
 */

import { useMemo } from 'react';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';
import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';
import { getUxRole } from '@/lib/ux/getUxRole';
import { resolveRolePrompt, maybeInjectCrossSell, type ResolveArgs } from '@/lib/ux/rolePromptResolver';
import type { PromptSpec, PromptModule, PromptState } from '@/content/rolePromptMatrix';

interface UseRolePromptArgs {
  module: PromptModule | string;
  state: PromptState | string;
  context?: ResolveArgs['context'];
  crossSell?: boolean;
}

export function useRolePrompt({ module, state, context, crossSell = false }: UseRolePromptArgs): PromptSpec {
  const { user } = useOptimizedAuth();
  const { appRole, internalTeamRole } = useStaffEntitlements();

  return useMemo(() => {
    const uxRole = getUxRole({
      appRole,
      internalTeamRole,
      isAuthenticated: !!user,
    });

    let spec = resolveRolePrompt({ uxRole, module, state, context });

    if (crossSell) {
      spec = maybeInjectCrossSell(spec, context);
    }

    return spec;
  }, [appRole, internalTeamRole, user, module, state, context, crossSell]);
}
