import React from "react";
import { Link } from "react-router-dom";
import { JourneyContext } from "@/lib/journeys/serviceJourneyRegistry";
import { resolveCtaHref } from "@/lib/journeys/resolveServiceJourney";

type Props = JourneyContext & {
  children: React.ReactNode;
  className?: string;
  /** Optional callback for analytics / dev warnings when resolution fails */
  onResolveWarning?: (reason: string) => void;
};

export function JourneyCtaLink({
  children,
  className,
  onResolveWarning,
  ...ctx
}: Props) {
  const res = resolveCtaHref(ctx);

  if (!res.ok && onResolveWarning && 'reason' in res) {
    onResolveWarning(res.reason);
  }

  return (
    <Link
      to={res.href}
      className={className}
      aria-label={`CTA for ${ctx.serviceKey}`}
    >
      {children}
    </Link>
  );
}
