// KioskConsentStep.tsx
// Drop into: src/components/kiosk/KioskConsentStep.tsx
//
// A self-contained NDA / visitor-policy consent step for the kiosk flow.
// Features:
//  • Fetches custom NDA text from visitor_management_settings (falls back to default)
//  • Forces visitor to scroll to bottom before enabling acceptance
//  • Checkbox acknowledgment + optional typed-name confirmation
//  • Returns { accepted, documentHash, documentName } to parent

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Shield, ChevronDown, CheckCircle2, FileText, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// ── Default visitor policy (shown if workspace has no custom NDA) ──────────────
const DEFAULT_POLICY = `VISITOR POLICY & CONSENT

By checking in at this facility, you agree to the following terms:

1. CONDUCT
You will conduct yourself in a professional and respectful manner at all times during your visit.

2. CONFIDENTIALITY
You may be exposed to confidential business information during your visit. You agree to maintain strict confidentiality and not disclose any information you observe or hear on these premises.

3. PHOTOGRAPHY & RECORDING
Photography, video, or audio recording of any kind is strictly prohibited without prior written consent from facility management.

4. SAFETY & SECURITY
You will comply with all health, safety, and security regulations. You will follow emergency procedures and instructions given by facility staff at all times.

5. PERSONAL PROPERTY
The facility accepts no responsibility for the loss of, or damage to, any personal property brought onto the premises.

6. DATA PRIVACY
Your personal information (name, contact details, and visit records) will be collected and processed for the purposes of facility access, security management, and operational compliance. Data will be retained for a maximum of 12 months in accordance with applicable data protection legislation. You have the right to request access to, or deletion of, your personal data by contacting reception.

7. COMPLIANCE
By proceeding, you confirm that you have read, understood, and agree to abide by all facility rules, policies, and procedures.

This consent will be time-stamped and associated with your visit record.`;

// ── SHA-256 of document text (browser native) ─────────────────────────────────
const hashText = async (text: string): Promise<string> => {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(text)
  );
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

// ── Props ─────────────────────────────────────────────────────────────────────
export interface ConsentResult {
  accepted: boolean;
  documentHash: string;
  documentName: string;
}

interface KioskConsentStepProps {
  workspaceId: string;
  visitorName: string;       // Pre-fill the typed-name field
  onAccept: (result: ConsentResult) => void;
  onBack: () => void;
  className?: string;
}

// ── Component ─────────────────────────────────────────────────────────────────
export const KioskConsentStep: React.FC<KioskConsentStepProps> = ({
  workspaceId,
  visitorName,
  onAccept,
  onBack,
  className,
}) => {
  const [policyText, setPolicyText]       = useState<string>(DEFAULT_POLICY);
  const [documentName, setDocumentName]   = useState('WorkCentral Visitor Policy');
  const [ndaEnabled, setNdaEnabled]       = useState(false);
  const [loadingPolicy, setLoadingPolicy] = useState(true);

  const [hasScrolled, setHasScrolled]   = useState(false);
  const [accepted, setAccepted]         = useState(false);
  const [typedName, setTypedName]       = useState('');
  const [submitting, setSubmitting]     = useState(false);
  const [docHash, setDocHash]           = useState('');

  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch workspace NDA settings
  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await supabase
          .from('visitor_management_settings')
          .select('features')
          .eq('workspace_id', workspaceId)
          .maybeSingle();

        if (data?.features) {
          const f = data.features as Record<string, unknown>;
          if (f.nda_enabled && f.nda_text) {
            setPolicyText(f.nda_text as string);
            setNdaEnabled(true);
          }
          if (f.nda_document_name) setDocumentName(f.nda_document_name as string);
        }
      } catch (e) {
        console.warn('Could not load NDA settings, using default.', e);
      } finally {
        setLoadingPolicy(false);
      }
    };
    load();
  }, [workspaceId]);

  // Pre-compute hash whenever policy text resolves
  useEffect(() => {
    hashText(policyText).then(setDocHash);
  }, [policyText]);

  // Detect scroll-to-bottom
  const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const atBottom = el.scrollHeight - el.scrollTop <= el.clientHeight + 40;
    if (atBottom) setHasScrolled(true);
  }, []);

  const canSubmit =
    accepted &&
    hasScrolled &&
    typedName.trim().length >= 2;

  const handleAccept = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    onAccept({ accepted: true, documentHash: docHash, documentName });
  };

  if (loadingPolicy) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-20', className)}>
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
        <p className="text-muted-foreground text-sm">Loading visitor policy…</p>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="rounded-full bg-primary/10 p-3 shrink-0">
          <Shield className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-foreground">Visitor Policy</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Please read the full policy and confirm your agreement before checking in.
          </p>
        </div>
      </div>

      {/* Document name badge */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <FileText className="h-4 w-4" />
        <span className="font-medium">{documentName}</span>
        {ndaEnabled && (
          <span className="ml-2 rounded-full bg-amber-100 text-amber-700 text-xs px-2 py-0.5">
            Custom NDA
          </span>
        )}
      </div>

      {/* Scrollable policy text */}
      <div className="relative">
        <div
          className="h-64 overflow-y-auto border border-border rounded-lg bg-muted/30 p-4 text-sm text-foreground leading-relaxed whitespace-pre-wrap font-mono"
          onScroll={onScroll}
          ref={scrollRef as any}
        >
          {policyText}
        </div>

        {/* Scroll-to-read indicator */}
        {!hasScrolled && (
          <div className="absolute bottom-0 left-0 right-0 flex justify-center pb-2 pointer-events-none">
            <div className="flex items-center gap-1 bg-primary/90 text-primary-foreground text-xs rounded-full px-3 py-1 shadow-md animate-bounce">
              <ChevronDown className="h-3 w-3" />
              Scroll to read full policy
            </div>
          </div>
        )}
      </div>

      {/* Scroll-complete confirmation */}
      {hasScrolled && (
        <div className="flex items-center gap-2 text-sm text-emerald-600 animate-in fade-in">
          <CheckCircle2 className="h-4 w-4" />
          <span>You've read the full policy</span>
        </div>
      )}

      {/* Checkbox */}
      <div className={cn(
        'flex items-start gap-3 rounded-lg border p-4 transition-colors',
        hasScrolled ? 'border-border bg-background' : 'border-border/40 bg-muted/20 opacity-60'
      )}>
        <Checkbox
          id="consent"
          checked={accepted}
          disabled={!hasScrolled}
          onCheckedChange={v => setAccepted(v === true)}
          className="mt-0.5"
        />
        <Label htmlFor="consent" className="text-sm leading-relaxed cursor-pointer">
          I have read and understood the {documentName}. I agree to abide by all terms
          and conditions during my visit to this facility.
        </Label>
      </div>

      {/* Typed name confirmation */}
      {accepted && (
        <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2">
          <Label htmlFor="typed-name" className="text-sm font-medium">
            Type your full name to confirm
          </Label>
          <Input
            id="typed-name"
            placeholder={visitorName || 'Your full name'}
            value={typedName}
            onChange={e => setTypedName(e.target.value)}
            className="text-base"
            autoComplete="off"
          />
          <p className="text-xs text-muted-foreground">
            This serves as your digital acknowledgment of the policy above.
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={submitting}
          className="flex-1"
        >
          Back
        </Button>
        <Button
          onClick={handleAccept}
          disabled={!canSubmit || submitting}
          className="flex-2 min-w-[160px]"
        >
          {submitting ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing…</>
          ) : (
            <><CheckCircle2 className="h-4 w-4 mr-2" />Agree & Check In</>
          )}
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        Your consent will be recorded with a time-stamp and linked to your visit.
      </p>
    </div>
  );
};

export default KioskConsentStep;
