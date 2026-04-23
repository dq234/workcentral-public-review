import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate, Navigate } from 'react-router-dom';
import { ResourceBookingWizard, SelectedAddon, DurationInfo, SelectedDateTime } from './ResourceBookingWizard';
import { ResourceBookingCustomerForm, CustomerInfo } from './ResourceBookingCustomerForm';
import { BookingConfirmation } from './BookingConfirmation';
import { PaymentIntegration } from './PaymentIntegration';
import { useWorkspaceLocations } from '@/hooks/useWorkspaceLocations';
import { useWorkspaceResources, WorkspaceResource, ServiceCategory } from '@/hooks/useWorkspaceResources';
import { WorkspaceLocation } from '@/types/location';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { computeBookingPricingBreakdown, calculateBookingTotal } from '@/utils/bookingPricing';
import { createBookingInvoice, linkBookingToInvoice } from '@/services/workspace/booking/invoiceService';
import { CouponCodeInput, CouponValidationResult } from './CouponCodeInput';
import { createBookingAtomic } from '@/services/workspace/booking/atomicBookingService';
import { createBookingHold, confirmBookingFromHold, cancelBookingHold } from '@/services/workspace/booking/holdService';
import { checkCoverage, deductCoverage, CoverageCheckResult } from '@/services/workspace/booking/voCredits';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';


type BookingStep = 'selection' | 'customer' | 'payment' | 'confirmation';

interface SelectedBooking {
  location: WorkspaceLocation;
  resource: WorkspaceResource;
  addons: SelectedAddon[];
  attendees: number;
  durationInfo: DurationInfo;
  selectedDateTime?: SelectedDateTime;
}

export const UnifiedBookingFlow: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<BookingStep>('selection');
  const [selectedBooking, setSelectedBooking] = useState<SelectedBooking | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    notes: ''
  });
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [coverageResult, setCoverageResult] = useState<CoverageCheckResult | null>(null);
  const [holdId, setHoldId] = useState<string | null>(null);
  const [holdExpiresAt, setHoldExpiresAt] = useState<string | null>(null);
  const [holdCountdown, setHoldCountdown] = useState<number | null>(null);
  const { getLocationById } = useWorkspaceLocations();
  const { createResourceBooking } = useWorkspaceResources();

  // Hold countdown timer
  useEffect(() => {
    if (!holdExpiresAt) {
      setHoldCountdown(null);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.floor((new Date(holdExpiresAt).getTime() - Date.now()) / 1000));
      setHoldCountdown(remaining);
      if (remaining <= 0) {
        // Hold expired
        setHoldId(null);
        setHoldExpiresAt(null);
        toast.error('Your hold has expired. Please select the time slot again.');
        if (currentStep === 'customer' || currentStep === 'payment') {
          setCurrentStep('selection');
        }
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [holdExpiresAt, currentStep]);

  // Get pre-selected room from URL params - support multiple aliases
  const initialResourceId = searchParams.get('room') || 
                           searchParams.get('resourceId') || 
                           searchParams.get('serviceId') || 
                           undefined;

  // Map service param to initial category for wizard pre-selection
  const initialCategory = (() => {
    const s = searchParams.get('service');
    if (s === 'meeting-room') return 'meeting-room' as ServiceCategory;
    if (s === 'training-room') return 'training-room' as ServiceCategory;
    if (s === 'private-office' || s === 'office-suite') return 'private-office' as ServiceCategory;
    return undefined;
  })();

  // Read location param for pre-filtering (e.g. private office lease flow)
  const initialLocationId = searchParams.get('location') || undefined;

  const handleBookingSelect = (
    locationId: string, 
    resource: WorkspaceResource, 
    addons: SelectedAddon[], 
    attendees: number,
    durationInfo: DurationInfo,
    selectedDateTime?: SelectedDateTime
  ) => {
    const location = getLocationById(locationId);
    if (!location) {
      toast.error('Location not found');
      return;
    }

    setSelectedBooking({ location, resource, addons, attendees, durationInfo, selectedDateTime });
    setCurrentStep('customer');
  };

  /**
   * Compute booking duration in hours (rounded up)
   */
  const computeHoursNeeded = (durationInfo: DurationInfo): number => {
    switch (durationInfo.type) {
      case 'hourly':
        return durationInfo.value;
      case 'daily':
        return durationInfo.value * 8; // 8-hour business day
      case 'monthly':
        return durationInfo.value * 160;
      default:
        return durationInfo.value;
    }
  };

  const handleProceedToPayment = async () => {
    if (!selectedBooking) return;
    
    setIsProcessing(true);
    
    try {
      // ─── HOLD GATE: For meeting/training rooms, create hold first ───
      const isHourlyService = selectedBooking.resource.service_category === 'meeting-room' || 
                              selectedBooking.resource.service_category === 'training-room';
      
      if (isHourlyService && selectedBooking.selectedDateTime && !holdId) {
        const { date, startTime, endTime } = selectedBooking.selectedDateTime;
        const dateStr = date.toISOString().split('T')[0];
        
        const holdResult = await createBookingHold({
          resource_id: selectedBooking.resource.id,
          location_id: selectedBooking.location.id,
          service_category: selectedBooking.resource.service_category,
          start_date: dateStr,
          start_time: startTime,
          end_time: endTime,
        });

        if (!holdResult.ok) {
          const msg = holdResult.reason === 'conflict' 
            ? 'This slot was just taken by another user. Please choose a different time.'
            : holdResult.detail || 'Unable to reserve this slot.';
          toast.error(msg);
          setIsProcessing(false);
          if (holdResult.reason === 'conflict') {
            setCurrentStep('selection');
          }
          return;
        }

        setHoldId(holdResult.hold_id!);
        setHoldExpiresAt(holdResult.hold_expires_at!);
        toast.success('Slot reserved for 10 minutes', { description: 'Complete your booking before the hold expires.' });
      }

      // Calculate dates based on duration — use selected date/time for meeting/training rooms
      let startDate: Date;
      let endDate: Date;
      
      if (selectedBooking.selectedDateTime) {
        const { date, startTime, endTime } = selectedBooking.selectedDateTime;
        const [startHour, startMin] = startTime.split(':').map(Number);
        const [endHour, endMin] = endTime.split(':').map(Number);
        
        startDate = new Date(date);
        startDate.setHours(startHour, startMin, 0, 0);
        
        endDate = new Date(date);
        endDate.setHours(endHour, endMin, 0, 0);
      } else {
        startDate = new Date();
        endDate = new Date();
        
        switch (selectedBooking.durationInfo.type) {
          case 'hourly':
            endDate.setHours(endDate.getHours() + selectedBooking.durationInfo.value);
            break;
          case 'daily':
            endDate.setDate(endDate.getDate() + selectedBooking.durationInfo.value);
            break;
          case 'monthly':
            endDate.setMonth(endDate.getMonth() + selectedBooking.durationInfo.value);
            break;
          case 'quarterly':
            endDate.setMonth(endDate.getMonth() + (3 * selectedBooking.durationInfo.value));
            break;
          case 'half-yearly':
            endDate.setMonth(endDate.getMonth() + (6 * selectedBooking.durationInfo.value));
            break;
          case 'yearly':
            endDate.setFullYear(endDate.getFullYear() + selectedBooking.durationInfo.value);
            break;
        }
      }

      // Calculate pricing with coupon discount
      const couponDiscount = appliedCoupon?.discount_amount || 0;
      const pricingBreakdown = computeBookingPricingBreakdown(
        selectedBooking.resource,
        selectedBooking.durationInfo,
        selectedBooking.addons,
        selectedBooking.attendees,
        couponDiscount,
        appliedCoupon?.normalized_code
      );

      // Compute time strings for the atomic RPC
      const startTimeStr = selectedBooking.selectedDateTime 
        ? selectedBooking.selectedDateTime.startTime 
        : (selectedBooking.durationInfo.type === 'hourly' ? startDate.toTimeString().slice(0, 5) : undefined);
      const endTimeStr = selectedBooking.selectedDateTime 
        ? selectedBooking.selectedDateTime.endTime 
        : (selectedBooking.durationInfo.type === 'hourly' ? endDate.toTimeString().slice(0, 5) : undefined);

      // ─── ENTITLEMENT CHECK (before any invoice/payment) ───
      let isCoveredByPlan = false;
      let coverageCheck: CoverageCheckResult | null = null;

      if (user) {
        const hoursNeeded = computeHoursNeeded(selectedBooking.durationInfo);
        coverageCheck = await checkCoverage({
          userId: user.id,
          resourceCategory: selectedBooking.resource.service_category,
          hoursNeeded,
        });
        setCoverageResult(coverageCheck);
        isCoveredByPlan = coverageCheck.covered;
      }

      if (isCoveredByPlan && coverageCheck) {
        // ─── COVERED PATH ───
        const hoursNeeded = computeHoursNeeded(selectedBooking.durationInfo);
        const bookingParams = {
          guest_name: `${customerInfo.firstName} ${customerInfo.lastName}`,
          guest_email: customerInfo.email,
          guest_phone: customerInfo.phone,
          total_amount: pricingBreakdown.total,
          notes: customerInfo.notes || null,
          duration_type: selectedBooking.durationInfo.type,
          duration_value: selectedBooking.durationInfo.value,
          status: 'confirmed',
          covered_by_plan: true,
          coverage_type: 'vo_bulk_hours',
          coverage_minutes: hoursNeeded * 60,
        };

        // Use hold-based confirmation if hold exists, otherwise atomic
        let atomicResult;
        if (holdId) {
          atomicResult = await confirmBookingFromHold({
            hold_id: holdId,
            ...bookingParams,
          });
        } else {
          atomicResult = await createBookingAtomic({
            resource_id: selectedBooking.resource.id,
            start_date: startDate.toISOString().split('T')[0],
            end_date: endDate.toISOString().split('T')[0],
            start_time: startTimeStr || null,
            end_time: endTimeStr || null,
            ...bookingParams,
          });
        }

        if (!atomicResult.success) {
          toast.error(atomicResult.message || 'This time slot is already booked. Please select a different time.');
          setIsProcessing(false);
          return;
        }

        const bookingIdValue = atomicResult.booking_id!;
        setBookingId(bookingIdValue);
        // Clear hold state after successful confirmation
        setHoldId(null);
        setHoldExpiresAt(null);

        // Deduct credits from ledger
        const deductResult = await deductCoverage({
          virtualOfficeId: coverageCheck.virtualOfficeId!,
          bookingId: bookingIdValue,
          hoursUsed: hoursNeeded,
        });

        if (!deductResult.ok) {
          await supabase
            .from('resource_bookings')
            .update({ status: 'pending', notes: `Credit deduction failed: ${deductResult.reason}` } as any)
            .eq('id', bookingIdValue);
          toast.error('Booking created but credit deduction failed. Our team will review it.');
        } else {
          toast.success(`Booking confirmed! Covered by your plan (${coverageCheck.remainingHours! - hoursNeeded} hrs remaining)`);
        }

        // Send confirmation email
        try {
          await supabase.functions.invoke('send-booking-confirmation', {
            body: {
              emailData: {
                customerName: `${customerInfo.firstName} ${customerInfo.lastName}`,
                customerEmail: customerInfo.email,
                bookingReference: bookingIdValue.slice(0, 8).toUpperCase(),
                serviceName: selectedBooking.resource.name,
                serviceType: selectedBooking.resource.service_category,
                location: selectedBooking.location.name,
                bookingDate: new Date().toLocaleDateString(),
                attendees: selectedBooking.attendees || 1,
                totalAmount: 0,
                status: 'confirmed',
                coveredByPlan: true,
              },
              templateType: 'booking_confirmation',
              notifyStaff: true,
              bookingId: bookingIdValue,
            }
          });
        } catch (emailError) {
          console.error('Failed to send confirmation email:', emailError);
        }

        toast.success('Booking confirmed!', {
          description: `${selectedBooking.resource.name} — ${selectedBooking.selectedDateTime ? `${selectedBooking.selectedDateTime.startTime} – ${selectedBooking.selectedDateTime.endTime}` : selectedBooking.durationInfo.value + ' ' + selectedBooking.durationInfo.type}`,
          action: { label: 'View Details', onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
        });
        setCurrentStep('confirmation');
        return;
      }

      // ─── OVERAGE / STANDARD PATH ───
      const bookingParams = {
        guest_name: `${customerInfo.firstName} ${customerInfo.lastName}`,
        guest_email: customerInfo.email,
        guest_phone: customerInfo.phone,
        total_amount: pricingBreakdown.total,
        notes: customerInfo.notes || null,
        duration_type: selectedBooking.durationInfo.type,
        duration_value: selectedBooking.durationInfo.value,
        status: 'pending',
        covered_by_plan: false,
      };

      let atomicResult;
      if (holdId) {
        atomicResult = await confirmBookingFromHold({
          hold_id: holdId,
          ...bookingParams,
        });
      } else {
        atomicResult = await createBookingAtomic({
          resource_id: selectedBooking.resource.id,
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          start_time: startTimeStr || null,
          end_time: endTimeStr || null,
          ...bookingParams,
        });
      }

      if (!atomicResult.success) {
        toast.error(atomicResult.message || 'This time slot is already booked. Please select a different time.');
        setIsProcessing(false);
        return;
      }

      const bookingIdValue = atomicResult.booking_id!;
      setBookingId(bookingIdValue);
      // Clear hold state
      setHoldId(null);
      setHoldExpiresAt(null);

      // Create invoice for the booking
      const invoiceResult = await createBookingInvoice({
        customerEmail: customerInfo.email,
        customerName: `${customerInfo.firstName} ${customerInfo.lastName}`,
        customerPhone: customerInfo.phone,
        bookingId: bookingIdValue,
        pricingBreakdown,
        couponCode: appliedCoupon?.normalized_code,
        couponId: appliedCoupon?.coupon_id,
        resourceName: selectedBooking.resource.name,
        locationName: selectedBooking.location.name
      });

      if (invoiceResult.success) {
        setInvoiceId(invoiceResult.invoiceId);
        await linkBookingToInvoice(
          bookingIdValue,
          invoiceResult.invoiceId,
          pricingBreakdown,
          appliedCoupon?.normalized_code
        );
      }

      console.log('[voCredits] overage: payment_required=true invoice_id=' + (invoiceResult.invoiceId || 'none'));
      setCurrentStep('payment');
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaymentSuccess = async () => {
    if (!bookingId) return;
    
    try {
      // Verify payment server-side before confirming booking
      const paymentRef = new URLSearchParams(window.location.search).get('reference');
      
      if (!paymentRef) {
        throw new Error('Missing payment reference');
      }

      const { data: verifyData, error: verifyError } = await supabase.functions.invoke('handle-payment-success', {
        body: { 
          bookingId,
          paymentReference: paymentRef
        }
      });

      if (verifyError || !verifyData?.success) {
        throw new Error('Payment verification failed');
      }

      // Backend has already updated booking status and generated invoice
      // Now send confirmation email
      try {
        await supabase.functions.invoke('send-booking-confirmation', {
          body: {
            emailData: {
              customerName: `${customerInfo.firstName} ${customerInfo.lastName}`,
              customerEmail: customerInfo.email,
              bookingReference: bookingId.slice(0, 8).toUpperCase(),
              serviceName: selectedBooking?.resource.name,
              serviceType: selectedBooking?.resource.service_category,
              location: selectedBooking?.location.name,
              bookingDate: new Date().toLocaleDateString(),
              attendees: selectedBooking?.attendees || 1,
              totalAmount: calculateBookingTotal(
                selectedBooking!.resource,
                selectedBooking!.durationInfo,
                selectedBooking!.addons,
                selectedBooking!.attendees
              ),
              status: 'confirmed'
            },
            templateType: 'booking_confirmation',
            notifyStaff: true,
            bookingId: bookingId,
          }
        });
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
      }

      setCurrentStep('confirmation');
      toast.success('Booking confirmed!', {
        description: `${selectedBooking?.resource.name} is reserved. Check your email for details.`,
        action: { label: 'View Details', onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
      });
    } catch (error) {
      console.error('Error confirming booking:', error);
      toast.error('Payment verification failed. Please contact support with your payment reference.');
    }
  };

  const handlePaymentCancel = () => {
    // Cancel hold on payment cancel (best effort)
    if (holdId) {
      cancelBookingHold(holdId).catch(() => {});
      setHoldId(null);
      setHoldExpiresAt(null);
    }
    setCurrentStep('customer');
  };

  const handleStartNewBooking = () => {
    // Cancel any active hold
    if (holdId) {
      cancelBookingHold(holdId).catch(() => {});
      setHoldId(null);
      setHoldExpiresAt(null);
    }
    setCurrentStep('selection');
    setSelectedBooking(null);
    setCustomerInfo({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      notes: ''
    });
    setBookingId(null);
    setInvoiceId(null);
    setAppliedCoupon(null);
    setCoverageResult(null);
  };

  const handleBackToSelection = () => {
    // Cancel any active hold
    if (holdId) {
      cancelBookingHold(holdId).catch(() => {});
      setHoldId(null);
      setHoldExpiresAt(null);
    }
    setCurrentStep('selection');
    setSelectedBooking(null);
  };

  // Build calendar-ready confirmation data
  const buildConfirmationData = () => {
    if (!selectedBooking) return undefined;
    const dt = selectedBooking.selectedDateTime;
    const dateStr = dt ? dt.date.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
    const startAt = dt ? `${dateStr}T${dt.startTime}:00` : dateStr;
    const endAt = dt ? `${dateStr}T${dt.endTime}:00` : dateStr;
    return {
      start_at: startAt,
      end_at: endAt,
      duration: `${selectedBooking.durationInfo.value} ${selectedBooking.durationInfo.type}`,
      resource_name: selectedBooking.resource.name,
      resource_category: selectedBooking.resource.service_category,
      location_name: selectedBooking.location.name,
      location_address: selectedBooking.location.address || '',
      attendees: selectedBooking.attendees,
    };
  };

  // Confirmation Step
  if (currentStep === 'confirmation' && bookingId) {
    return (
      <div className="container mx-auto px-4 py-8">
        <BookingConfirmation 
          bookingId={bookingId}
          onStartNewBooking={handleStartNewBooking}
          calendarData={buildConfirmationData()}
        />
      </div>
    );
  }

  // Payment Step
  if (currentStep === 'payment' && selectedBooking && bookingId) {
    const couponDiscount = appliedCoupon?.discount_amount || 0;
    const totalAmount = calculateBookingTotal(
      selectedBooking.resource,
      selectedBooking.durationInfo,
      selectedBooking.addons,
      selectedBooking.attendees,
      couponDiscount
    );

    const serviceTypeMap: Record<string, string> = {
      'coworking': 'coworking-space',
      'meeting-room': 'meeting-room',
      'training-room': 'training-room',
      'private-office': 'private-office'
    };
    const mappedServiceType = serviceTypeMap[selectedBooking.resource.service_category] || 'meeting-room';

    const orderId = invoiceId || bookingId;

    return (
      <div className="container mx-auto px-4 py-8">
        <PaymentIntegration
          amount={totalAmount}
          bookingData={{
            service_id: orderId,
            service_type: mappedServiceType as any,
            contact_info: {
              name: `${customerInfo.firstName} ${customerInfo.lastName}`,
              email: customerInfo.email,
              phone: customerInfo.phone,
              company: customerInfo.company
            }
          }}
          onSuccess={handlePaymentSuccess}
          onCancel={handlePaymentCancel}
        />
      </div>
    );
  }

  // Customer Form Step
  if (currentStep === 'customer' && selectedBooking) {
    const subtotal = calculateBookingTotal(
      selectedBooking.resource,
      selectedBooking.durationInfo,
      selectedBooking.addons,
      selectedBooking.attendees,
      0
    );

    const couponDiscount = appliedCoupon?.discount_amount || 0;
    const totalAmount = subtotal - couponDiscount;

    return (
      <div className="container mx-auto px-4 py-8">
        {/* Hold countdown timer */}
        {holdId && holdCountdown !== null && (
          <div className="mb-4 flex items-center justify-center gap-2">
            <Badge variant={holdCountdown > 120 ? 'default' : 'destructive'} className="text-sm px-3 py-1">
              ⏳ Slot held for {Math.floor(holdCountdown / 60)}:{(holdCountdown % 60).toString().padStart(2, '0')}
            </Badge>
          </div>
        )}
        <ResourceBookingCustomerForm
          location={selectedBooking.location}
          resource={selectedBooking.resource}
          addons={selectedBooking.addons}
          attendees={selectedBooking.attendees}
          durationInfo={selectedBooking.durationInfo}
          totalAmount={totalAmount}
          customerInfo={customerInfo}
          onCustomerInfoChange={setCustomerInfo}
          onBack={handleBackToSelection}
          onProceedToPayment={handleProceedToPayment}
          isProcessing={isProcessing}
        />
        
        <div className="max-w-2xl mx-auto mt-6">
          <CouponCodeInput
            email={customerInfo.email}
            serviceCategory={selectedBooking.resource.service_category}
            resourceId={selectedBooking.resource.id}
            subtotal={subtotal}
            appliedCoupon={appliedCoupon}
            onCouponApplied={setAppliedCoupon}
          />
        </div>
      </div>
    );
  }

  // Redirect coworking requests to canonical /services/coworking
  const serviceParam = searchParams.get('service');
  const isCoworkingRequest = serviceParam === 'coworking' || serviceParam === 'coworking-space';

  if (isCoworkingRequest) {
    return <Navigate to="/services/coworking" replace />;
  }

  // Resource Selection Step (meeting rooms, training rooms, private offices, legacy coworking)
  return (
    <div className="min-h-screen bg-muted/30">
      <ResourceBookingWizard 
        onBookingSelect={handleBookingSelect}
        initialResourceId={initialResourceId}
        initialLocationId={initialLocationId}
        initialCategory={initialCategory}
      />
    </div>
  );
};
