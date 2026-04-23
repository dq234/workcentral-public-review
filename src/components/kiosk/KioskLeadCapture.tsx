// KioskLeadCapture.tsx
// Drop into: src/components/kiosk/KioskLeadCapture.tsx
//
// Renders as an opt-in card on the kiosk SUCCESS screen.
// Shown below the badge after check-in is complete.
// A "Yes" triggers tour_interest=true via a follow-up PATCH to the visit.

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Building2, Calendar, CheckCircle2, X, ChevronRight, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export type InterestType =
  | 'workspace_tour'
  | 'day_pass'
  | 'monthly_office'
  | 'virtual_office'
  | 'event_space';

interface KioskLeadCaptureProps {
  visitorName: string;
  onOptIn: (interestType: InterestType) => void;
  onDecline: () => void;
  /** Auto-dismiss after N seconds if no interaction. Default: 20 */
  autoDismissSeconds?: number;
  className?: string;
}

const INTEREST_OPTIONS: { type: InterestType; label: string; emoji: string }[] = [
  { type: 'workspace_tour',   label: 'Private Office Tour',    emoji: '🏢' },
  { type: 'day_pass',         label: 'Day Pass',               emoji: '☀️' },
  { type: 'monthly_office',   label: 'Monthly Membership',     emoji: '📅' },
  { type: 'virtual_office',   label: 'Virtual Office Address', emoji: '🌐' },
  { type: 'event_space',      label: 'Event / Meeting Room',   emoji: '🎯' },
];

export const KioskLeadCapture: React.FC<KioskLeadCaptureProps> = ({
  visitorName,
  onOptIn,
  onDecline,
  autoDismissSeconds = 20,
  className,
}) => {
  const [selected, setSelected]   = useState<InterestType | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [countdown, setCountdown] = useState(autoDismissSeconds);

  // Auto-dismiss countdown
  React.useEffect(() => {
    if (confirmed) return;
    if (countdown <= 0) { onDecline(); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, confirmed, onDecline]);

  const handleConfirm = () => {
    if (!selected) return;
    setConfirmed(true);
    onOptIn(selected);
  };

  if (confirmed) {
    return (
      <div className={cn(
        'rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center animate-in fade-in',
        className
      )}>
        <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto mb-3" />
        <p className="text-lg font-semibold text-emerald-800">Brilliant! We'll be in touch.</p>
        <p className="text-sm text-emerald-600 mt-1">
          Expect a WhatsApp message from our team shortly.
        </p>
      </div>
    );
  }

  return (
    <div className={cn(
      'rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 to-blue-50',
      'p-6 shadow-lg animate-in fade-in slide-in-from-bottom-4',
      className
    )}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-primary/10 p-2.5">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-foreground">Interested in your own space?</p>
              <Sparkles className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-sm text-muted-foreground">
              Get a free tour — no commitment needed.
            </p>
          </div>
        </div>
        <button
          onClick={onDecline}
          className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-full hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Interest options */}
      <div className="grid grid-cols-2 gap-2 mb-4 sm:grid-cols-3">
        {INTEREST_OPTIONS.map(opt => (
          <button
            key={opt.type}
            onClick={() => setSelected(opt.type)}
            className={cn(
              'rounded-xl border px-3 py-2.5 text-left text-sm transition-all',
              'hover:border-primary/40 hover:bg-primary/5',
              selected === opt.type
                ? 'border-primary bg-primary/10 font-medium text-primary shadow-sm'
                : 'border-border bg-background text-foreground'
            )}
          >
            <span className="mr-1.5">{opt.emoji}</span>
            {opt.label}
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button
          onClick={handleConfirm}
          disabled={!selected}
          className="flex-1 gap-2"
        >
          Yes, I'm Interested
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" onClick={onDecline} className="text-muted-foreground">
          No thanks
        </Button>
      </div>

      {/* Countdown */}
      <p className="text-xs text-center text-muted-foreground mt-3">
        This card closes in {countdown}s
      </p>
    </div>
  );
};

export default KioskLeadCapture;
