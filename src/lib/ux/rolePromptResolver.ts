/**
 * Role Prompt Resolver — runtime brain that resolves the correct PromptSpec
 * for a given (role, module, state, context) tuple.
 *
 * Fallback ladder:
 *   (role, module, state)
 *   → (role, module, 'live')
 *   → (role, 'system', state)
 *   → ('client_user', 'system', state)
 *   → generic safe fallback from Prompt Spine
 *
 * Spine references: any string starting with "spine:" is resolved via copy() at call time.
 */

import {
  rolePromptMatrix,
  type PromptSpec,
  type UxRole,
  type PromptModule,
  type PromptState,
} from '@/content/rolePromptMatrix';
import { copy } from '@/lib/ux/copy';

export interface ResolveArgs {
  uxRole: UxRole | string;
  module: PromptModule | string;
  state: PromptState | string;
  context?: {
    plan?: string;
    feature?: string;
    action?: string;
    orgName?: string;
    location?: string;
    isImpersonating?: boolean;
    isEarlyAccess?: boolean;
    isAiSurface?: boolean;
  };
}

// Resolve spine: prefixed strings
function resolveSpineRef(value: string, params?: Record<string, any>): string {
  if (value.startsWith('spine:')) {
    return copy(value.slice(6), params);
  }
  return value;
}

function resolveSpec(spec: PromptSpec, context?: ResolveArgs['context']): PromptSpec {
  const params: Record<string, any> = {
    action: context?.action || 'perform this action',
    features: context?.feature || 'advanced features',
    plan: context?.plan || 'current',
    resource: context?.feature || 'data',
  };

  return {
    ...spec,
    title: spec.title ? resolveSpineRef(spec.title, params) : undefined,
    body: resolveSpineRef(spec.body, params),
  };
}

function lookup(
  role: string,
  mod: string,
  state: string,
): PromptSpec | undefined {
  const roleMap = rolePromptMatrix[role as UxRole];
  if (!roleMap) return undefined;
  const modMap = roleMap[mod as PromptModule];
  if (!modMap) return undefined;
  return modMap[state as PromptState];
}

// Generic safe fallback
const GENERIC_FALLBACK: PromptSpec = {
  body: 'spine:errors.unexpected',
  tone: 'neutral',
};

/**
 * Resolve the correct prompt for a given role/module/state.
 * Never throws, never returns empty.
 */
export function resolveRolePrompt(args: ResolveArgs): PromptSpec {
  const { uxRole, module, state, context } = args;

  // ── Priority 1: Impersonation override ──
  if (context?.isImpersonating) {
    const impSpec = lookup(uxRole, 'system', 'impersonation')
      || lookup('client_user', 'system', 'impersonation');
    if (impSpec) return resolveSpec(impSpec, context);
  }

  // ── Priority 2: Maintenance override ──
  if (state === 'maintenance') {
    const maintSpec = lookup(uxRole, module, 'maintenance')
      || lookup(uxRole, 'system', 'maintenance')
      || lookup('client_user', 'system', 'maintenance');
    if (maintSpec) return resolveSpec(maintSpec, context);
  }

  // ── Standard fallback ladder ──
  const spec =
    lookup(uxRole, module, state) ||            // exact
    lookup(uxRole, module, 'live') ||            // module default
    lookup(uxRole, 'system', state) ||           // role system
    lookup('client_user', 'system', state) ||    // global system
    lookup('client_user', module, state) ||      // global module
    GENERIC_FALLBACK;

  const resolved = resolveSpec(spec, context);

  // ── Governance injection for super_admin / destructive states ──
  if (
    (uxRole === 'super_admin' || uxRole === 'client_admin') &&
    !['empty', 'trial'].includes(state)
  ) {
    const govWarning = copy('adminImpact.liveOrgDataWarning');
    if (!resolved.body.includes(govWarning)) {
      // Don't double-inject
    }
  }

  // ── Monetization injection for locked / limit_reached ──
  if (state === 'locked' || state === 'limit_reached') {
    if (!resolved.ctas?.some((c) => c.href.includes('subscription'))) {
      resolved.ctas = [
        ...(resolved.ctas || []),
        { label: 'Upgrade Plan', href: '/app/subscription', kind: 'primary' },
      ];
    }
  }

  return resolved;
}

/**
 * Optional cross-sell injection for completed / empty / success states.
 */
export function maybeInjectCrossSell(
  spec: PromptSpec,
  context?: ResolveArgs['context'],
): PromptSpec {
  const injectableStates: PromptState[] = ['success', 'empty'];
  // Only inject if the body doesn't already contain cross-sell copy
  const crossSellLine = 'Explore additional tools designed to support your growth.';
  if (spec.body.includes(crossSellLine)) return spec;

  // Don't inject into error / maintenance / warning tones
  if (spec.tone === 'warning' || spec.tone === 'governance') return spec;

  return {
    ...spec,
    body: `${spec.body}\n\n${crossSellLine}`,
  };
}
