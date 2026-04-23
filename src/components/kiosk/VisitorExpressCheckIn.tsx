// VisitorExpressCheckIn.tsx
// Drop into: src/components/kiosk/VisitorExpressCheckIn.tsx
//
// Step 0 phone-lookup UI for the express lane.
// Visitor enters their phone → lookup → if found: "Welcome back, Name!"
// with pre-fill data returned to parent. If not found: starts normal flow.

import React, { useState, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Phone, Zap, ArrowRight, Loader2,
  Star, Clock, UserCheck, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

// ── Types ─────────────────────────────────────────────────────────────────────
export interface ExpressProfile {
  profile_id: string;
  first_name: string;
  last_name: string | null;
  email_masked: string | null;
  company: string | null;
  visit_count: number;
  last_visit_at: string;
  last_host_name: string | null;
  last_purpose: string | null;
  express_eligible: boolean;
}

interface VisitorExpressCheckInProps {
  workspaceId: string;
  /** Called when a returning visitor is confirmed — parent pre-fills form */
  onExpressFound: (profile: ExpressProfile, phone: string) => void;
  /** Called when user chooses / falls through to the normal flow */
  onNewVisitor: () => void;
  className?: string;
}

// ── Edge function URL builder ─────────────────────────────────────────────────
const getSupabaseUrl = () =>
  (supabase as any).supabaseUrl as string;

// ── Component ─────────────────────────────────────────────────────────────────
export const VisitorExpressCheckIn: React.FC<VisitorExpressCheckInProps> = ({
  workspaceId,
  onExpressFound,
  onNewVisitor,
  className,
}) => {
  const [phone, setPhone]         = useState('');
  const [loading, setLoading]     = useState(false);
  const [profile, setProfile]     = useState<ExpressProfile | null>(null);
  const [notFound, setNotFound]   = useState(false);
  const [error, setError]         = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleLookup = useCallback(async () => {
    const clean = phone.replace(/[^0-9+]/g, '');
    if (clean.length < 7) { setError('Please enter a valid phone number.'); return; }

    setLoading(true);
    setError('');
    setNotFound(false);
    setProfile(null);

    try {
      const baseUrl = getSupabaseUrl();
      const { data: { session } } = await supabase.auth.getSession();

      const res = await fetch(`${baseUrl}/functions/v1/kiosk-visitor-lookup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // No auth header — this is a public kiosk endpoint
        },
        body: JSON.stringify({ phone: clean, workspace_id: workspaceId }),
      });

      const json = await res.json();

      if (!json.ok) { setError('Lookup unavailable. Please use the standard check-in.'); return; }

      if (json.found && json.profile) {
        setProfile(json.profile);
      } else {
        setNotFound(true);
      }
    } catch (e) {
      console.error('Express lookup error:', e);
      setError('Could not connect. Please use the standard check-in.');
    } finally {
      setLoading(false);
    }
  }, [phone, workspaceId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLookup();
  };

  // ── Returning visitor confirmed ────────────────────────────────────────────
  if (profile) {
    const visitText = profile.visit_count === 1
      ? '1st visit'
      : `${profile.visit_count} visits`;
    const lastVisit = formatDistanceToNow(new Date(profile.last_visit_at), { addSuffix: true });

    return (
      <div className={cn(
        'rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-blue-50 p-6',
        'animate-in fade-in slide-in-from-bottom-2 shadow-lg',
        className
      )}>
        {/* Welcome header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="rounded-full bg-primary p-3">
            <UserCheck className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-foreground">
                Welcome back, {profile.first_name}!
              </h2>
              {profile.express_eligible && (
                <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                  <Zap className="h-3 w-3" /> Express
                </span>
              )}
            </div>
            {profile.company && (
              <p className="text-sm text-muted-foreground">{profile.company}</p>
            )}
          </div>
        </div>

        {/* Visit stats */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="rounded-xl bg-background border border-border px-4 py-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
              <Star className="h-3 w-3" /> Total visits
            </div>
            <p className="text-lg font-bold text-foreground">{visitText}</p>
          </div>
          <div className="rounded-xl bg-background border border-border px-4 py-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
              <Clock className="h-3 w-3" /> Last seen
            </div>
            <p className="text-sm font-semibold text-foreground">{lastVisit}</p>
          </div>
        </div>

        {/* Last visit context */}
        {(profile.last_host_name || profile.last_purpose) && (
          <div className="rounded-xl bg-background border border-border px-4 py-3 mb-5 text-sm">
            {profile.last_host_name && (
              <p className="text-muted-foreground">
                Last host: <span className="font-medium text-foreground">{profile.last_host_name}</span>
              </p>
            )}
            {profile.last_purpose && (
              <p className="text-muted-foreground mt-0.5">
                Purpose: <span className="font-medium text-foreground">{profile.last_purpose}</span>
              </p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            onClick={() => onExpressFound(profile, phone)}
            className="flex-1 gap-2 h-12 text-base"
          >
            {profile.express_eligible ? (
              <><Zap className="h-4 w-4" /> Quick Check-In</>
            ) : (
              <><ChevronRight className="h-4 w-4" /> Continue Check-In</>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setProfile(null);
              setPhone('');
              setNotFound(false);
            }}
          >
            Not me
          </Button>
        </div>
      </div>
    );
  }

  // ── Phone input ────────────────────────────────────────────────────────────
  return (
    <div className={cn('space-y-6', className)}>
      {/* Express lane entry */}
      <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 to-blue-50 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="h-5 w-5 text-primary" />
          <p className="font-semibold text-foreground">Returning visitor? Save time.</p>
        </div>

        <div className="space-y-3">
          <Label htmlFor="express-phone" className="text-sm">
            Enter your phone number to check in faster
          </Label>
          <div className="flex gap-2">
            <Input
              id="express-phone"
              ref={inputRef}
              type="tel"
              placeholder="+234 800 000 0000"
              value={phone}
              onChange={e => { setPhone(e.target.value); setError(''); setNotFound(false); }}
              onKeyDown={handleKeyDown}
              className="text-base h-12 flex-1"
              autoComplete="tel"
              inputMode="tel"
            />
            <Button
              onClick={handleLookup}
              disabled={loading || phone.replace(/[^0-9+]/g,'').length < 7}
              className="h-12 px-4 shrink-0"
            >
              {loading
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <ArrowRight className="h-4 w-4" />
              }
            </Button>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          {notFound && (
            <p className="text-sm text-muted-foreground">
              No profile found for that number — please continue with standard check-in below.
            </p>
          )}
        </div>
      </div>

      {/* Divider + skip to full flow */}
      <div className="flex items-center gap-3">
        <div className="flex-1 border-t border-border" />
        <span className="text-xs text-muted-foreground px-2">or</span>
        <div className="flex-1 border-t border-border" />
      </div>

      <Button
        variant="outline"
        onClick={onNewVisitor}
        className="w-full h-12 gap-2 text-base"
      >
        <Phone className="h-4 w-4" />
        New visitor — start check-in
      </Button>
    </div>
  );
};

export default VisitorExpressCheckIn;
