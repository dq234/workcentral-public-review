/**
 * Membership Renewal Card - for customer portal
 * Allows members to submit renewal intents for their coworking membership
 */
import React, { useState } from 'react';
import { format, parseISO, differenceInDays } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, RefreshCw, XCircle, ArrowUpCircle, ArrowDownCircle, HelpCircle, CheckCircle2 } from 'lucide-react';
import { useMembershipAvailability, RenewalIntentResponse } from '@/hooks/coworking/useDeskAvailability';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface MembershipRenewalCardProps {
  membershipId: string;
  onIntentSubmitted?: () => void;
}

type IntentType = 'renewing' | 'not_renewing' | 'upgrading' | 'downgrading' | 'undecided';

const intentOptions: { value: IntentType; label: string; icon: React.ReactNode; description: string }[] = [
  { value: 'renewing', label: 'Renew', icon: <RefreshCw className="h-4 w-4" />, description: 'Continue with current plan' },
  { value: 'upgrading', label: 'Upgrade', icon: <ArrowUpCircle className="h-4 w-4" />, description: 'Move to a higher tier' },
  { value: 'downgrading', label: 'Downgrade', icon: <ArrowDownCircle className="h-4 w-4" />, description: 'Move to a lower tier' },
  { value: 'not_renewing', label: 'Cancel', icon: <XCircle className="h-4 w-4" />, description: 'End membership' },
  { value: 'undecided', label: 'Undecided', icon: <HelpCircle className="h-4 w-4" />, description: 'Need more time' },
];

export const MembershipRenewalCard: React.FC<MembershipRenewalCardProps> = ({
  membershipId,
  onIntentSubmitted
}) => {
  const { data: availability, isLoading, refetch } = useMembershipAvailability(membershipId);
  const [selectedIntent, setSelectedIntent] = useState<IntentType | null>(null);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return <Card className="animate-pulse"><CardContent className="h-48" /></Card>;
  }

  if (!availability || availability.error) {
    return null;
  }

  const periodEnd = availability.current_period_end ? parseISO(availability.current_period_end) : null;
  const renewalDeadline = availability.renewal_deadline ? parseISO(availability.renewal_deadline) : null;
  const daysUntilEnd = periodEnd ? differenceInDays(periodEnd, new Date()) : null;
  const isExpiringSoon = availability.is_expiring_soon;
  const hasSubmittedIntent = !!availability.latest_intent;

  const handleSubmitIntent = async () => {
    if (!selectedIntent) return;

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.rpc('submit_coworking_renewal_intent', {
        p_membership_id: membershipId,
        p_intent_type: selectedIntent,
        p_reason: reason || null
      });

      if (error) throw error;

      const result = data as unknown as RenewalIntentResponse;
      if (result?.success) {
        toast.success('Renewal intent submitted successfully');
        refetch();
        onIntentSubmitted?.();
      } else {
        throw new Error(result?.error || 'Failed to submit intent');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit renewal intent');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className={isExpiringSoon ? 'border-amber-500' : ''}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Membership Renewal
            </CardTitle>
            <CardDescription>
              {availability.tier_name || 'Coworking'} Membership
            </CardDescription>
          </div>
          <Badge variant={availability.status === 'active' ? 'default' : 'secondary'}>
            {availability.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Period info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Current period ends</span>
            <p className="font-medium">
              {periodEnd ? format(periodEnd, 'MMMM d, yyyy') : 'N/A'}
              {daysUntilEnd !== null && (
                <span className="text-muted-foreground ml-1">({daysUntilEnd} days)</span>
              )}
            </p>
          </div>
          {renewalDeadline && (
            <div>
              <span className="text-muted-foreground">Renewal deadline</span>
              <p className="font-medium">{format(renewalDeadline, 'MMMM d, yyyy')}</p>
            </div>
          )}
        </div>

        {/* Already submitted intent */}
        {hasSubmittedIntent && (
          <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <CheckCircle2 className="h-4 w-4" />
              <span className="font-medium">Intent submitted</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              You selected: <strong>{availability.latest_intent.intent_type}</strong>
              {availability.latest_intent.submitted_at && (
                <> on {format(parseISO(availability.latest_intent.submitted_at), 'MMM d, yyyy')}</>
              )}
            </p>
          </div>
        )}

        {/* Intent selection */}
        {!hasSubmittedIntent && (
          <>
            <div className="space-y-3">
              <Label>What would you like to do?</Label>
              <RadioGroup
                value={selectedIntent || ''}
                onValueChange={(v) => setSelectedIntent(v as IntentType)}
                className="grid grid-cols-2 gap-2 sm:grid-cols-3"
              >
                {intentOptions.map((option) => (
                  <div key={option.value}>
                    <RadioGroupItem
                      value={option.value}
                      id={option.value}
                      className="peer sr-only"
                    />
                    <Label
                      htmlFor={option.value}
                      className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer text-center"
                    >
                      {option.icon}
                      <span className="text-sm font-medium mt-1">{option.label}</span>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {selectedIntent && (
              <div className="space-y-2">
                <Label htmlFor="reason">Additional notes (optional)</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Any feedback or requests..."
                  rows={2}
                />
              </div>
            )}

            <Button
              onClick={handleSubmitIntent}
              disabled={!selectedIntent || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Intent'}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default MembershipRenewalCard;
