/**
 * WC_GLOBAL_SERVICE_ROUTING_MATRIX_V2
 *
 * Single-source-of-truth registry that maps every bookable service
 * to its journey type, allowed CTA intents, route builder, and
 * optional context validation.
 *
 * To add a new service: insert one entry here. Every CTA that uses
 * `resolveCtaHref` or `<JourneyCtaLink>` will pick it up automatically.
 */

export type JourneyType = "BOOKING" | "LEASE" | "SUBSCRIPTION" | "DISCOVERY" | "QUOTE";

export type ServiceKey =
  | "meeting-rooms"
  | "training-rooms"
  | "coworking"
  | "event-space"
  | "private-office"
  | "dedicated-desk"
  | "virtual-office"
  | "digital-tools"
  | "recruitment"
  | "business-setup";

export type CtaIntent =
  | "check_availability"
  | "book_now"
  | "view_suites"
  | "see_plans"
  | "explore"
  | "request_quote";

export type JourneyContext = {
  serviceKey: ServiceKey;
  intent?: CtaIntent;
  resourceId?: string;
  locationId?: string;
  toolId?: string;
  query?: Record<string, string | number | boolean | undefined>;
};

export type JourneySpec = {
  journey: JourneyType;
  allowedIntents: CtaIntent[];
  buildHref: (ctx: JourneyContext) => string;
  validate?: (ctx: JourneyContext) => { ok: true } | { ok: false; reason: string };
};

/* ── helpers ─────────────────────────────────────────── */

const withQuery = (path: string, query?: JourneyContext["query"]) => {
  if (!query) return path;
  const params = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => {
    if (v === undefined) return;
    params.set(k, String(v));
  });
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
};

/* ── registry ────────────────────────────────────────── */

export const serviceJourneyRegistry: Record<ServiceKey, JourneySpec> = {
  /* ─── BOOKING (time-slot / hourly / daily) ─── */
  "meeting-rooms": {
    journey: "BOOKING",
    allowedIntents: ["check_availability", "book_now"],
    validate: (ctx) =>
      ctx.resourceId
        ? { ok: true }
        : { ok: false, reason: "Missing resourceId for meeting room booking CTA" },
    buildHref: (ctx) =>
      withQuery("/book", { resource: ctx.resourceId!, ...ctx.query }),
  },

  "training-rooms": {
    journey: "BOOKING",
    allowedIntents: ["check_availability", "book_now"],
    validate: (ctx) =>
      ctx.resourceId
        ? { ok: true }
        : { ok: false, reason: "Missing resourceId for training room booking CTA" },
    buildHref: (ctx) =>
      withQuery("/book", { resource: ctx.resourceId!, ...ctx.query }),
  },

  coworking: {
    journey: "BOOKING",
    allowedIntents: ["check_availability", "book_now"],
    buildHref: (ctx) =>
      withQuery("/book", { service: "coworking", ...ctx.query }),
  },

  "event-space": {
    journey: "BOOKING",
    allowedIntents: ["check_availability", "book_now"],
    validate: (ctx) =>
      ctx.resourceId
        ? { ok: true }
        : { ok: false, reason: "Missing resourceId for event-space booking CTA" },
    buildHref: (ctx) =>
      withQuery("/book", { resource: ctx.resourceId!, ...ctx.query }),
  },

  /* ─── LEASE (inventory / monthly) ─── */
  "private-office": {
    journey: "LEASE",
    allowedIntents: ["view_suites", "request_quote"],
    validate: (ctx) =>
      ctx.locationId
        ? { ok: true }
        : { ok: false, reason: "Missing locationId for private office CTA" },
    buildHref: (ctx) =>
      withQuery("/book", {
        service: "private-office",
        location: ctx.locationId!,
        ...ctx.query,
      }),
  },

  "dedicated-desk": {
    journey: "LEASE",
    allowedIntents: ["view_suites", "request_quote"],
    validate: (ctx) =>
      ctx.locationId
        ? { ok: true }
        : { ok: false, reason: "Missing locationId for dedicated desk CTA" },
    buildHref: (ctx) =>
      withQuery("/book", {
        service: "dedicated-desk",
        location: ctx.locationId!,
        ...ctx.query,
      }),
  },

  /* ─── SUBSCRIPTION (ongoing service) ─── */
  "virtual-office": {
    journey: "SUBSCRIPTION",
    allowedIntents: ["see_plans", "book_now"],
    buildHref: (ctx) =>
      withQuery("/services/virtual-office/subscribe", { ...ctx.query }),
  },

  "digital-tools": {
    journey: "SUBSCRIPTION",
    allowedIntents: ["see_plans", "explore"],
    buildHref: (ctx) =>
      withQuery("/solutions/business-management-software", { ...ctx.query }),
  },

  /* ─── DISCOVERY (guided selection) ─── */
  recruitment: {
    journey: "DISCOVERY",
    allowedIntents: ["explore", "request_quote"],
    buildHref: (ctx) => withQuery("/recraft", { ...ctx.query }),
  },

  /* ─── QUOTE (human confirmation required) ─── */
  "business-setup": {
    journey: "QUOTE",
    allowedIntents: ["request_quote", "explore"],
    buildHref: (ctx) =>
      withQuery("/contact", { service: "business-setup", ...ctx.query }),
  },
};
