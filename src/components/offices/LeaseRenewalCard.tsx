import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { AlertCircle, Calendar, Check, Clock, RefreshCw, X } from 'lucide-react';
import { format, differenceInDays, isPast } from 'date-fns';
import { OfficeSuiteLease, useOfficeSuiteLeases } from '@/hooks/useOfficeSuiteLeases';
import { cn } from '@/lib/utils';

interface LeaseRenewalCardProps {
  lease: OfficeSuiteLease;
  onRenewalSubmitted?: () => void;
}

const TERM_OPTIONS = [
  { value: '1-month', label: '1 Month', unit: 'month', count: 1 },
  { value: '3-quarter', label: '3 Months', unit: 'quarter', count: 1 },
  { value: '6-month', label: '6 Months', unit: 'month', count: 6 },
  { value: '12-year', label: '12 Months', unit: 'year', count: 1 },
];

export const LeaseRenewalCard: React.FC<LeaseRenewalCardProps> = ({ lease, onRenewalSubmitted }) => {
  const { submitRenewalIntent } = useOfficeSuiteLeases();
  const [showRenewDialog, setShowRenewDialog] = useState(false);
  const [showNotRenewDialog, setShowNotRenewDialog] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState('12-year');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const renewalDeadline = new Date(lease.renewal_deadline);
  const endDate = new Date(lease.end_date);
  const daysUntilDeadline = differenceInDays(renewalDeadline, new Date());
  const isDeadlinePast = isPast(renewalDeadline);
  const isLeaseEnding = differenceInDays(endDate, new Date()) <= 30;

  const getDeadlineStatus = () => {
    if (lease.status === 'NOTICE_GIVEN') {
      return { color: 'text-amber-600', bg: 'bg-amber-50', message: 'Lease ending - not renewing' };
    }
    if (lease.status === 'RENEWAL_PENDING') {
      return { color: 'text-blue-600', bg: 'bg-blue-50', message: 'Renewal pending' };
    }
    if (isDeadlinePast) {
      return { color: 'text-red-600', bg: 'bg-red-50', message: 'Renewal deadline passed' };
    }
    if (daysUntilDeadline <= 7) {
      return { color: 'text-amber-600', bg: 'bg-amber-50', message: `${daysUntilDeadline} days until deadline` };
    }
    return { color: 'text-muted-foreground', bg: 'bg-muted/50', message: `${daysUntilDeadline} days until deadline` };
  };

  const status = getDeadlineStatus();

  const handleRenew = async () => {
    setIsSubmitting(true);
    try {
      const [count, unit] = selectedTerm.split('-');
      const termOption = TERM_OPTIONS.find(t => t.value === selectedTerm);
      
      await submitRenewalIntent(
        lease.id,
        'renew',
        termOption?.unit,
        termOption?.count,
        note || undefined
      );
      
      setShowRenewDialog(false);
      onRenewalSubmitted?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNotRenew = async () => {
    setIsSubmitting(true);
    try {
      await submitRenewalIntent(
        lease.id,
        'not_renew',
        undefined,
        undefined,
        note || undefined
      );
      
      setShowNotRenewDialog(false);
      onRenewalSubmitted?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Don't show renewal card if lease is already ended/cancelled
  if (['ENDED', 'TERMINATED', 'CANCELLED'].includes(lease.status)) {
    return null;
  }

  return (
    <>
      <Card className={cn("border-l-4", status.bg, 
        lease.status === 'NOTICE_GIVEN' && "border-l-amber-500",
        lease.status === 'RENEWAL_PENDING' && "border-l-blue-500",
        isDeadlinePast && lease.status === 'ACTIVE' && "border-l-red-500"
      )}>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <RefreshCw className="h-5 w-5" />
                Lease Renewal
              </CardTitle>
              <CardDescription className="mt-1">
                {lease.suite?.name || 'Office Suite'}
              </CardDescription>
            </div>
            <Badge variant={lease.status === 'ACTIVE' ? 'default' : 'secondary'}>
              {lease.status.replace('_', ' ')}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Current Lease Ends</p>
              <p className="font-medium flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {format(endDate, 'MMM d, yyyy')}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Renewal Deadline</p>
              <p className={cn("font-medium flex items-center gap-1", status.color)}>
                <Clock className="h-4 w-4" />
                {format(renewalDeadline, 'MMM d, yyyy')}
              </p>
            </div>
          </div>

          <div className={cn("p-3 rounded-lg flex items-center gap-2", status.bg)}>
            <AlertCircle className={cn("h-4 w-4", status.color)} />
            <span className={cn("text-sm", status.color)}>{status.message}</span>
          </div>

          {lease.status === 'ACTIVE' && !isDeadlinePast && (
            <div className="flex gap-2">
              <Button onClick={() => setShowRenewDialog(true)} className="flex-1">
                <Check className="h-4 w-4 mr-2" />
                Renew Lease
              </Button>
              <Button variant="outline" onClick={() => setShowNotRenewDialog(true)} className="flex-1">
                <X className="h-4 w-4 mr-2" />
                I'm Not Renewing
              </Button>
            </div>
          )}

          {lease.status === 'NOTICE_GIVEN' && (
            <div className="p-3 bg-amber-50 rounded-lg">
              <p className="text-sm text-amber-800">
                You've indicated you won't be renewing. Your lease will end on {format(endDate, 'MMMM d, yyyy')}.
              </p>
            </div>
          )}

          {lease.status === 'RENEWAL_PENDING' && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                Your renewal request is being processed. You'll receive an invoice shortly.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Renew Dialog */}
      <Dialog open={showRenewDialog} onOpenChange={setShowRenewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renew Your Lease</DialogTitle>
            <DialogDescription>
              Choose your new term and we'll send you a renewal invoice.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>New Term</Label>
              <Select value={selectedTerm} onValueChange={setSelectedTerm}>
                <SelectTrigger>
                  <SelectValue placeholder="Select term" />
                </SelectTrigger>
                <SelectContent>
                  {TERM_OPTIONS.map(term => (
                    <SelectItem key={term.value} value={term.value}>
                      {term.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Notes (Optional)</Label>
              <Textarea
                placeholder="Any special requests or comments..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRenewDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleRenew} disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Confirm Renewal'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Not Renewing Dialog */}
      <Dialog open={showNotRenewDialog} onOpenChange={setShowNotRenewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Not Renewing Your Lease</DialogTitle>
            <DialogDescription>
              Please confirm that you won't be renewing your lease. Your office will become available for other tenants after your lease ends.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-amber-50 rounded-lg">
              <p className="text-sm text-amber-800">
                <strong>Important:</strong> Your lease will end on {format(endDate, 'MMMM d, yyyy')}. 
                Please ensure you've removed all belongings by this date.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Reason (Optional)</Label>
              <Textarea
                placeholder="Help us improve - why are you not renewing?"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNotRenewDialog(false)}>
              Go Back
            </Button>
            <Button variant="destructive" onClick={handleNotRenew} disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Confirm Non-Renewal'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default LeaseRenewalCard;
