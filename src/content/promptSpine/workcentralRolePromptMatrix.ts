/**
 * Workcentral Role Prompt Matrix — SSOT re-export + extended module aliases.
 *
 * This file re-exports the canonical rolePromptMatrix from
 * src/content/rolePromptMatrix.ts and adds module alias mappings
 * so LSMP-specified module names (e.g. "support_tickets", "ai_experience")
 * resolve through the same runtime engine.
 *
 * HARD INVARIANT: no new copy lives here — only structural re-exports.
 */

export {
  rolePromptMatrix,
  UX_ROLES,
  PROMPT_STATES,
  PROMPT_MODULES,
  type UxRole,
  type PromptState,
  type PromptModule,
  type PromptSpec,
  type PromptTone,
  type PromptCta,
} from '@/content/rolePromptMatrix';

/**
 * Module alias map — maps LSMP-specified module names to canonical modules.
 * Used by the resolver when callers pass LSMP module names.
 */
export const MODULE_ALIASES: Record<string, string> = {
  // LSMP name → canonical module
  onboarding: 'dashboard',
  service_discovery: 'bookings',
  support_tickets: 'tickets',
  system_status: 'system',
  ai_experience: 'ai_widgets',
  // Canonical names map to themselves
  system: 'system',
  dashboard: 'dashboard',
  bookings: 'bookings',
  billing: 'billing',
  reports: 'reports',
  admin_users: 'admin_users',
  tickets: 'tickets',
  ai_widgets: 'ai_widgets',
};

/**
 * Extended module list — all LSMP-specified modules including aliases.
 */
export const EXTENDED_MODULES = [
  'onboarding',
  'dashboard',
  'bookings',
  'reports',
  'billing',
  'service_discovery',
  'admin_users',
  'support_tickets',
  'system_status',
  'ai_experience',
] as const;

export type ExtendedModule = (typeof EXTENDED_MODULES)[number];
