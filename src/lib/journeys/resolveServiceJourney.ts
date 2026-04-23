/**
 * Single resolver function that every CTA should call.
 *
 * Usage:
 *   const result = resolveCtaHref({ serviceKey: "training-rooms", resourceId: "startup-room-alaka" });
 *   // result.href → "/book?resource=startup-room-alaka"
 */

import {
  JourneyContext,
  JourneyType,
  serviceJourneyRegistry,
  ServiceKey,
} from "./serviceJourneyRegistry";

export type ResolveResult =
  | { ok: true; href: string; journey: JourneyType }
  | { ok: false; href: string; reason: string; journey: JourneyType | "UNKNOWN" };

const FALLBACK = "/book";

export function resolveCtaHref(ctx: JourneyContext): ResolveResult {
  const spec = serviceJourneyRegistry[ctx.serviceKey];

  if (!spec) {
    return {
      ok: false,
      href: FALLBACK,
      reason: `Unknown serviceKey: ${ctx.serviceKey}`,
      journey: "UNKNOWN",
    };
  }

  // Validate intent if provided
  if (ctx.intent && !spec.allowedIntents.includes(ctx.intent)) {
    return {
      ok: false,
      href: spec.buildHref(ctx),
      reason: `Intent "${ctx.intent}" not allowed for service "${ctx.serviceKey}"`,
      journey: spec.journey,
    };
  }

  // Validate required context
  if (spec.validate) {
    const v = spec.validate(ctx);
    if (!v.ok && 'reason' in v) {
      return { ok: false, href: FALLBACK, reason: v.reason, journey: spec.journey };
    }
  }

  return { ok: true, href: spec.buildHref(ctx), journey: spec.journey };
}

/**
 * Quick helper to just get the journey type for a service key.
 */
export function getJourneyType(serviceKey: string): JourneyType | undefined {
  return serviceJourneyRegistry[serviceKey as ServiceKey]?.journey;
}
