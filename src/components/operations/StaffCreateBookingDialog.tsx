import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Card, CardContent } from '@/components/ui/card';
import {
  MapPin, User, Mail, Phone, Building2, Clock, CalendarIcon,
  ArrowLeft, ArrowRight, CheckCircle, CreditCard, Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, addDays } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { createBookingAtomic } from '@/services/workspace/booking/atomicBookingService';
import { toast } from 'sonner';
import { useWorkspaceResources, WorkspaceResource, SERVICE_CATEGORY_LABELS, ServiceCategory } from '@/hooks/useWorkspaceResources';
import { useWorkspaceLocations } from '@/hooks/useWorkspaceLocations';
import { TimeSlotPicker } from '@/components/booking/TimeSlotPicker';

type PaymentOption = 'paid_at_counter' | 'invoice_later' | 'online_pending';

interface StaffCreateBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

type Step = 'resource' | 'datetime' | 'guest' | 'review';

const STEPS: Step[] = ['resource', 'datetime', 'guest', 'review'];
const STEP_LABELS: Record<Step, string> = {
  resource: 'Select Resource',
  datetime: 'Date & Time',
  guest: 'Guest Details',
  review: 'Review & Submit',
};

const DURATION_OPTIONS = [
  { value: 1, label: '1 Hour' },
  { value: 2, label: '2 Hours' },
  { value: 3, label: '3 Hours' },
  { value: 4, label: '4 Hours (Half Day)' },
  { value: 5, label: '5 Hours' },
  { value: 6, label: '6 Hours' },
  { value: 7, label: '7 Hours' },
  { value: 8, label: '8 Hours (Full Day)' },
  { value: 9, label: '9 Hours' },
  { value: 10, label: '10 Hours' },
];

export const StaffCreateBookingDialog: React.FC<StaffCreateBookingDialogProps> = ({
  open, onOpenChange, onSuccess
}) => {
  const { resources, loading: resourcesLoading } = useWorkspaceResources();
  const { locations } = useWorkspaceLocations();

  const [step, setStep] = useState<Step>('resource');
  const [submitting, setSubmitting] = useState(false);

  // Resource selection
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [selectedResourceId, setSelectedResourceId] = useState<string>('');

  // Date & time
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(new Date(), 1));
  const [selectedStartTime, setSelectedStartTime] = useState<string | null>(null);
  const [selectedEndTime, setSelectedEndTime] = useState<string | null>(null);
  const [durationHours, setDurationHours] = useState(1);

  // Guest info
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestCompany, setGuestCompany] = useState('');
  const [notes, setNotes] = useState('');

  // Payment
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('paid_at_counter');

  // Derived
  const selectedResource = useMemo(
    () => resources.find(r => r.id === selectedResourceId),
    [resources, selectedResourceId]
  );

  const locationResources = useMemo(
    () => selectedLocationId ? resources.filter(r => r.location_id === selectedLocationId) : resources,
    [resources, selectedLocationId]
  );

  const selectedLocation = useMemo(
    () => locations.find(l => l.id === selectedLocationId),
    [locations, selectedLocationId]
  );

  const totalAmount = useMemo(() => {
    if (!selectedResource) return 0;
    const hourlyRate = selectedResource.hourly_rate || 0;
    return hourlyRate * durationHours;
  }, [selectedResource, durationHours]);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setStep('resource');
      setSelectedLocationId('');
      setSelectedResourceId('');
      setSelectedDate(addDays(new Date(), 1));
      setSelectedStartTime(null);
      setSelectedEndTime(null);
      setDurationHours(1);
      setGuestName('');
      setGuestEmail('');
      setGuestPhone('');
      setGuestCompany('');
      setNotes('');
      setPaymentOption('paid_at_counter');
    }
  }, [open]);

  const canProceed = (): boolean => {
    switch (step) {
      case 'resource': return !!selectedResourceId;
      case 'datetime': return !!selectedStartTime && !!selectedEndTime;
      case 'guest': return !!guestName.trim() && !!guestPhone.trim();
      case 'review': return true;
      default: return false;
    }
  };

  const goNext = () => {
    const idx = STEPS.indexOf(step);
    if (idx < STEPS.length - 1) setStep(STEPS[idx + 1]);
  };

  const goBack = () => {
    const idx = STEPS.indexOf(step);
    if (idx > 0) setStep(STEPS[idx - 1]);
  };

  const handleSubmit = async () => {
    if (!selectedResource || !selectedStartTime || !selectedEndTime) return;
    setSubmitting(true);

    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const bookingStatus = paymentOption === 'paid_at_counter' ? 'confirmed' : 'pending';
      const paymentStatus = paymentOption === 'paid_at_counter' ? 'paid' : 'unpaid';

      const result = await createBookingAtomic({
        resource_id: selectedResourceId,
        start_date: dateStr,
        end_date: dateStr,
        start_time: selectedStartTime,
        end_time: selectedEndTime,
        duration_type: 'hourly',
        duration_value: durationHours,
        status: bookingStatus,
        guest_name: guestName.trim(),
        guest_email: guestEmail.trim() || null,
        guest_phone: guestPhone.trim(),
        total_amount: totalAmount,
        notes: notes.trim() || null,
      });

      if (!result.success) {
        toast.error(result.message || 'Failed to create booking');
        setSubmitting(false);
        return;
      }

      const bookingId = result.booking_id;

      // Update payment status if paid at counter
      if (bookingId && paymentStatus === 'paid') {
        await supabase
          .from('resource_bookings')
          .update({ payment_status: 'paid' })
          .eq('id', bookingId);
      }

      // Audit log
      const { data: { user } } = await supabase.auth.getUser();
      if (bookingId) {
        await supabase.from('booking_audit_log').insert({
          booking_id: bookingId,
          event_type: 'staff_created',
          actor_id: user?.id || null,
          actor_type: 'staff',
          old_values: {},
          new_values: {
            status: bookingStatus,
            payment_status: paymentStatus,
            guest_name: guestName,
            resource: selectedResource?.name,
            payment_option: paymentOption,
          },
          metadata: { source: 'hub_operations', company: guestCompany || null },
        });
      }

      // Send confirmation email if guest has email
      if (bookingId && guestEmail.trim()) {
        try {
          await supabase.functions.invoke('send-booking-confirmation', {
            body: {
              emailData: {
                customerName: guestName,
                customerEmail: guestEmail.trim(),
                bookingReference: bookingId.substring(0, 8).toUpperCase(),
                serviceName: selectedResource?.name || 'Workspace',
                serviceType: selectedResource?.service_category || 'meeting-room',
                location: selectedLocation?.name || 'WorkCentral',
                bookingDate: format(selectedDate, 'MMMM d, yyyy'),
                startTime: selectedStartTime,
                endTime: selectedEndTime,
                attendees: 1,
                totalAmount,
                status: bookingStatus,
                specialRequests: notes || undefined,
              },
              templateType: 'booking_confirmation',
              notifyStaff: true,
              bookingId,
            },
          });
        } catch (emailErr) {
          console.error('Email notification failed (non-blocking):', emailErr);
        }
      }

      toast.success(`Booking created successfully`, {
        description: `${selectedResource?.name} — ${format(selectedDate, 'MMM d')} at ${selectedStartTime}`,
      });
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      console.error('Staff booking creation error:', err);
      toast.error('An unexpected error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const stepIndex = STEPS.indexOf(step);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Booking (Staff)</DialogTitle>
          <DialogDescription>Create a booking on behalf of a client or prospect</DialogDescription>
        </DialogHeader>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-4">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <button
                onClick={() => i < stepIndex && setStep(s)}
                className={cn(
                  'flex items-center gap-1.5 text-xs font-medium rounded-full px-3 py-1 transition-colors',
                  i === stepIndex && 'bg-primary text-primary-foreground',
                  i < stepIndex && 'bg-primary/20 text-primary cursor-pointer hover:bg-primary/30',
                  i > stepIndex && 'bg-muted text-muted-foreground'
                )}
              >
                <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold border border-current">
                  {i < stepIndex ? '✓' : i + 1}
                </span>
                <span className="hidden sm:inline">{STEP_LABELS[s]}</span>
              </button>
              {i < STEPS.length - 1 && <div className="flex-1 h-px bg-border" />}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Resource */}
        {step === 'resource' && (
          <div className="space-y-4">
            <div>
              <Label>Location (optional filter)</Label>
              <Select value={selectedLocationId} onValueChange={(v) => { setSelectedLocationId(v); setSelectedResourceId(''); }}>
                <SelectTrigger>
                  <SelectValue placeholder="All locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {locations.map(loc => (
                    <SelectItem key={loc.id} value={loc.id}>
                      <span className="flex items-center gap-2"><MapPin className="h-3 w-3" />{loc.name}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Resource *</Label>
              {resourcesLoading ? (
                <div className="flex items-center gap-2 py-4 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading resources…</div>
              ) : (
                <div className="grid grid-cols-1 gap-2 mt-2 max-h-[300px] overflow-y-auto">
                  {locationResources.filter(r => selectedLocationId === 'all' || !selectedLocationId || r.location_id === selectedLocationId).map(resource => (
                    <button
                      key={resource.id}
                      onClick={() => setSelectedResourceId(resource.id)}
                      className={cn(
                        'flex items-center justify-between p-3 rounded-lg border-2 text-left transition-all',
                        selectedResourceId === resource.id
                          ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                          : 'border-border hover:border-primary/30'
                      )}
                    >
                      <div>
                        <p className="font-medium">{resource.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {SERVICE_CATEGORY_LABELS[resource.service_category]} · Capacity: {resource.capacity_min}–{resource.capacity_max}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">₦{(resource.hourly_rate || 0).toLocaleString()}/hr</p>
                        <Badge variant={resource.status === 'available' ? 'default' : 'secondary'} className="text-xs">
                          {resource.status}
                        </Badge>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Date & Time */}
        {step === 'datetime' && selectedResource && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div>
                <Label>Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start mt-1">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(selectedDate, 'PPP')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(d) => { if (d) { setSelectedDate(d); setSelectedStartTime(null); setSelectedEndTime(null); } }}
                      disabled={(date) => date < new Date()}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="flex-1">
                <Label>Duration</Label>
                <Select value={String(durationHours)} onValueChange={(v) => { setDurationHours(Number(v)); setSelectedStartTime(null); setSelectedEndTime(null); }}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DURATION_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={String(opt.value)}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Rate: ₦{(selectedResource.hourly_rate || 0).toLocaleString()}/hr × {durationHours}h = <span className="font-semibold">₦{totalAmount.toLocaleString()}</span>
                </p>
              </div>
            </div>

            <TimeSlotPicker
              resourceId={selectedResourceId}
              selectedDate={selectedDate}
              selectedStartTime={selectedStartTime}
              selectedEndTime={selectedEndTime}
              onTimeSelect={(start, end) => { setSelectedStartTime(start); setSelectedEndTime(end); }}
              onDateJump={(d) => { setSelectedDate(d); setSelectedStartTime(null); setSelectedEndTime(null); }}
              durationMinutes={durationHours * 60}
            />
          </div>
        )}

        {/* Step 3: Guest Details */}
        {step === 'guest' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="guest-name"><User className="h-3 w-3 inline mr-1" />Full Name *</Label>
                <Input id="guest-name" value={guestName} onChange={e => setGuestName(e.target.value)} placeholder="John Doe" />
              </div>
              <div>
                <Label htmlFor="guest-phone"><Phone className="h-3 w-3 inline mr-1" />Phone *</Label>
                <Input id="guest-phone" value={guestPhone} onChange={e => setGuestPhone(e.target.value)} placeholder="+234 800 000 0000" />
              </div>
              <div>
                <Label htmlFor="guest-email"><Mail className="h-3 w-3 inline mr-1" />Email</Label>
                <Input id="guest-email" type="email" value={guestEmail} onChange={e => setGuestEmail(e.target.value)} placeholder="john@example.com" />
              </div>
              <div>
                <Label htmlFor="guest-company"><Building2 className="h-3 w-3 inline mr-1" />Company</Label>
                <Input id="guest-company" value={guestCompany} onChange={e => setGuestCompany(e.target.value)} placeholder="Acme Inc." />
              </div>
            </div>
            <div>
              <Label htmlFor="booking-notes">Notes</Label>
              <Textarea id="booking-notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Special requests, setup requirements…" rows={3} />
            </div>
            <div>
              <Label>Payment Status</Label>
              <Select value={paymentOption} onValueChange={v => setPaymentOption(v as PaymentOption)}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="paid_at_counter">
                    <span className="flex items-center gap-2"><CreditCard className="h-3 w-3" />Paid at Counter</span>
                  </SelectItem>
                  <SelectItem value="invoice_later">
                    <span className="flex items-center gap-2"><CreditCard className="h-3 w-3" />Invoice Later</span>
                  </SelectItem>
                  <SelectItem value="online_pending">
                    <span className="flex items-center gap-2"><Clock className="h-3 w-3" />Online Payment Pending</span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {step === 'review' && selectedResource && (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">{selectedResource.name}</h3>
                  <Badge>{SERVICE_CATEGORY_LABELS[selectedResource.service_category]}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <CalendarIcon className="h-4 w-4" />
                    {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {selectedStartTime} – {selectedEndTime} ({durationHours}h)
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="h-4 w-4" />
                    {guestName}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    {guestPhone}
                  </div>
                  {guestEmail && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      {guestEmail}
                    </div>
                  )}
                  {guestCompany && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      {guestCompany}
                    </div>
                  )}
                </div>
                {notes && <p className="text-sm text-muted-foreground border-t pt-2">{notes}</p>}
                <div className="flex items-center justify-between border-t pt-3">
                  <span className="text-muted-foreground">Total Amount</span>
                  <span className="text-xl font-bold">₦{totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Payment</span>
                  <Badge variant={paymentOption === 'paid_at_counter' ? 'default' : 'secondary'}>
                    {paymentOption === 'paid_at_counter' ? 'Paid at Counter' : paymentOption === 'invoice_later' ? 'Invoice Later' : 'Online Pending'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Booking Status</span>
                  <Badge variant={paymentOption === 'paid_at_counter' ? 'default' : 'secondary'}>
                    {paymentOption === 'paid_at_counter' ? 'Confirmed' : 'Pending'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <DialogFooter className="flex justify-between gap-2 pt-4">
          <div>
            {stepIndex > 0 && (
              <Button variant="outline" onClick={goBack} disabled={submitting}>
                <ArrowLeft className="h-4 w-4 mr-1" /> Back
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>Cancel</Button>
            {step === 'review' ? (
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-1" />}
                {submitting ? 'Creating…' : 'Create Booking'}
              </Button>
            ) : (
              <Button onClick={goNext} disabled={!canProceed()}>
                Next <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
