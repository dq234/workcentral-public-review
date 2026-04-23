import { describe, it, expect } from "vitest";
import { resolveCtaHref, getJourneyType } from "../resolveServiceJourney";
import { serviceJourneyRegistry, ServiceKey } from "../serviceJourneyRegistry";

describe("serviceJourneyRegistry", () => {
  it("has entries for all declared ServiceKey values", () => {
    const expectedKeys: ServiceKey[] = [
      "meeting-rooms",
      "training-rooms",
      "coworking",
      "event-space",
      "private-office",
      "dedicated-desk",
      "virtual-office",
      "digital-tools",
      "recruitment",
      "business-setup",
    ];
    expectedKeys.forEach((key) => {
      expect(serviceJourneyRegistry[key]).toBeDefined();
      expect(serviceJourneyRegistry[key].journey).toBeTruthy();
      expect(serviceJourneyRegistry[key].buildHref).toBeInstanceOf(Function);
      expect(serviceJourneyRegistry[key].allowedIntents.length).toBeGreaterThan(0);
    });
  });
});

describe("resolveCtaHref", () => {
  /* ── BOOKING (resource-aware) ─────────────────────── */

  it("BOOKING: training-rooms returns resource-aware href", () => {
    const res = resolveCtaHref({ serviceKey: "training-rooms", resourceId: "startup-room-alaka" });
    expect(res.ok).toBe(true);
    expect(res.href).toContain("/book");
    expect(res.href).toContain("resource=startup-room-alaka");
  });

  it("BOOKING: training-rooms without resourceId returns fallback", () => {
    const res = resolveCtaHref({ serviceKey: "training-rooms" });
    expect(res.ok).toBe(false);
    if (!res.ok && 'reason' in res) expect(res.reason).toContain("resourceId");
  });

  it("BOOKING: meeting-rooms without resourceId returns fallback", () => {
    const res = resolveCtaHref({ serviceKey: "meeting-rooms" });
    expect(res.ok).toBe(false);
    if (!res.ok && 'reason' in res) expect(res.reason).toContain("resourceId");
  });

  it("BOOKING: event-space without resourceId returns fallback", () => {
    const res = resolveCtaHref({ serviceKey: "event-space" });
    expect(res.ok).toBe(false);
  });

  it("BOOKING: coworking does NOT require resourceId", () => {
    const res = resolveCtaHref({ serviceKey: "coworking" });
    expect(res.ok).toBe(true);
    expect(res.href).toContain("service=coworking");
  });

  /* ── LEASE (location-aware) ───────────────────────── */

  it("LEASE: private-office returns location-aware href", () => {
    const res = resolveCtaHref({ serviceKey: "private-office", locationId: "alaka" });
    expect(res.ok).toBe(true);
    expect(res.href).toContain("service=private-office");
    expect(res.href).toContain("location=alaka");
  });

  it("LEASE: private-office without locationId returns fallback", () => {
    const res = resolveCtaHref({ serviceKey: "private-office" });
    expect(res.ok).toBe(false);
    if (!res.ok && 'reason' in res) expect(res.reason).toContain("locationId");
  });

  it("LEASE: dedicated-desk without locationId returns fallback", () => {
    const res = resolveCtaHref({ serviceKey: "dedicated-desk" });
    expect(res.ok).toBe(false);
    if (!res.ok && 'reason' in res) expect(res.reason).toContain("locationId");
  });

  /* ── SUBSCRIPTION (never routes to /book) ─────────── */

  it("SUBSCRIPTION: virtual-office does NOT route to /book", () => {
    const res = resolveCtaHref({ serviceKey: "virtual-office" });
    expect(res.ok).toBe(true);
    expect(res.href).not.toBe("/book");
    expect(res.href).toContain("/subscribe");
  });

  it("SUBSCRIPTION: digital-tools does NOT route to /book", () => {
    const res = resolveCtaHref({ serviceKey: "digital-tools" });
    expect(res.ok).toBe(true);
    expect(res.href).not.toBe("/book");
  });

  /* ── DISCOVERY / QUOTE ────────────────────────────── */

  it("DISCOVERY: recruitment routes to /recraft", () => {
    const res = resolveCtaHref({ serviceKey: "recruitment" });
    expect(res.ok).toBe(true);
    expect(res.href).toContain("/recraft");
  });

  it("QUOTE: business-setup routes to /contact", () => {
    const res = resolveCtaHref({ serviceKey: "business-setup" });
    expect(res.ok).toBe(true);
    expect(res.href).toContain("/contact");
    expect(res.href).toContain("service=business-setup");
  });

  /* ── Unknown service key ──────────────────────────── */

  it("unknown serviceKey returns fallback /book", () => {
    const res = resolveCtaHref({ serviceKey: "nonexistent" as any });
    expect(res.ok).toBe(false);
    expect(res.href).toBe("/book");
  });

  /* ── Intent validation ────────────────────────────── */

  it("rejects invalid intent for service", () => {
    const res = resolveCtaHref({
      serviceKey: "meeting-rooms",
      intent: "see_plans" as any,
      resourceId: "room-1",
    });
    expect(res.ok).toBe(false);
    if (!res.ok && 'reason' in res) expect(res.reason).toContain("Intent");
  });

  /* ── Query param pass-through ─────────────────────── */

  it("preserves query params (UTM/source)", () => {
    const res = resolveCtaHref({
      serviceKey: "training-rooms",
      resourceId: "room-1",
      query: { source: "services", utm_campaign: "launch" },
    });
    expect(res.ok).toBe(true);
    expect(res.href).toContain("source=services");
    expect(res.href).toContain("utm_campaign=launch");
  });
});

describe("getJourneyType", () => {
  it("returns correct journey type", () => {
    expect(getJourneyType("training-rooms")).toBe("BOOKING");
    expect(getJourneyType("private-office")).toBe("LEASE");
    expect(getJourneyType("virtual-office")).toBe("SUBSCRIPTION");
    expect(getJourneyType("recruitment")).toBe("DISCOVERY");
    expect(getJourneyType("business-setup")).toBe("QUOTE");
  });

  it("returns undefined for unknown key", () => {
    expect(getJourneyType("fake")).toBeUndefined();
  });
});
