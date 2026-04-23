
import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { WorkspaceLocation, WorkspaceService } from '@/types/location';
import { BookingAddon } from './LocationFirstBookingWizard';
import { BookingVisualSummary } from './BookingVisualSummary';
import { VirtualOfficeCreditOption } from './VirtualOfficeCreditOption';
import { useVirtualOfficeCredits } from '@/hooks/useVirtualOfficeCredits';
import { useVirtualOffice } from '@/hooks/useVirtualOffice';
import { toast } from 'sonner';
import { Calendar, Clock, Users, CreditCard, Loader2, Wifi, UtensilsCrossed, Coffee } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

export interface GuestBookingFormProps {
  location: WorkspaceLocation;
  service: WorkspaceService;
  addons?: BookingAddon[];
  initialAttendees?: number;
  onBookingComplete: (bookingId: string) => void;
}

declare global {
  interface Window {
    PaystackPop: {
      setup: (options: PaystackOptions) => { openIframe: () => void };
    };
  }
}

interface PaystackOptions {
  key: string;
  email: string;
  amount: number;
  currency: string;
  ref: string;
  callback: (response: { reference: string; status: string }) => void;
  onClose: () => void;
  metadata?: Record<string, unknown>;
}

const ADDON_ICONS: Record<string, React.ReactNode> = {
  internet: <Wifi className="h-4 w-4" />,
  food: <UtensilsCrossed className="h-4 w-4" />,
  breakfast: <Coffee className="h-4 w-4" />
};

export const GuestBookingForm: React.FC<GuestBookingFormProps> = ({
  location,
  service,
  addons = [],
  initialAttendees = 1,
  onBookingComplete
}) => {
  const { virtualOffice } = useVirtualOffice();
  const { processCreditBooking } = useVirtualOfficeCredits();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    requirements: '',
    bookingDate: '',
    startTime: '',
    duration: '1',
    attendees: String(initialAttendees)
  });
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'payment'>('payment');

  // Calculate pricing
  const pricing = useMemo(() => {
    const hours = parseInt(formData.duration || '1');
    const attendees = parseInt(formData.attendees || '1');
    const serviceAmount = service.hourly_rate ? service.hourly_rate * hours : 0;
    
    const selectedAddons = addons.filter(a => a.selected);
    const addonsAmount = selectedAddons.reduce((sum, addon) => {
      return sum + (addon.pricePerPerson * attendees);
    }, 0);

    return {
      serviceAmount,
      addonsAmount,
      totalAmount: serviceAmount + addonsAmount,
      selectedAddons
    };
  }, [formData.duration, formData.attendees, service.hourly_rate, addons]);

  // Load Paystack script dynamically
  const loadPaystackScript = useCallback(() => {
    return new Promise<void>((resolve, reject) => {
      if (window.PaystackPop) {
        resolve();
        return;
      }
      
      const script = document.createElement('script');
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Paystack'));
      document.head.appendChild(script);
    });
  }, []);

  const handlePaystackPayment = async (bookingId: string, amount: number, email: string, reference: string) => {
    await loadPaystackScript();
    
    // Use environment variable or fallback
    const paystackPublicKey = 'pk_live_your_key_here'; // Will use server-side initialization

    const handler = window.PaystackPop.setup({
      key: paystackPublicKey,
      email: email,
      amount: amount * 100, // Convert to kobo
      currency: 'NGN',
      ref: reference,
      metadata: {
        booking_id: bookingId,
        guest_name: `${formData.firstName} ${formData.lastName}`,
        service_name: service.name,
        location_name: location.name
      },
      callback: async (response) => {
        // Verify payment on server
        try {
          const { data, error } = await supabase.functions.invoke('verify-payment', {
            body: { 
              reference: response.reference,
              booking_id: bookingId
            }
          });
          
          if (error) throw error;
          
          if (data?.verified) {
            // Track booking_paid analytics event
            if (window.dispatchEvent) {
              window.dispatchEvent(new CustomEvent('analytics:booking_paid', {
                detail: {
                  booking_id: bookingId,
                  amount,
                  service: service.name,
                  location: location.name,
                  timestamp: new Date().toISOString()
                }
              }));
            }
            toast.success('Payment successful! Booking confirmed.');
            onBookingComplete(bookingId);
          } else {
            toast.error('Payment verification failed. Please contact support.');
          }
        } catch (err) {
          console.error('Payment verification error:', err);
          toast.error('Payment verification failed. Please contact support.');
        }
      },
      onClose: () => {
        setLoading(false);
        toast.info('Payment cancelled. Your booking is saved as pending.');
      }
    });
    
    handler.openIframe();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const hoursNeeded = parseInt(formData.duration);
      
      if (paymentMethod === 'credit' && virtualOffice) {
        // Use Virtual Office credits
        const endTime = new Date(`${formData.bookingDate}T${formData.startTime}`);
        endTime.setHours(endTime.getHours() + hoursNeeded);
        
        const result = await processCreditBooking({
          virtual_office_id: virtualOffice.id,
          room_id: service.id,
          start_time: formData.startTime,
          end_time: endTime.toTimeString().slice(0, 5),
          date: formData.bookingDate,
          hours_needed: hoursNeeded,
          guest_name: `${formData.firstName} ${formData.lastName}`,
          guest_email: formData.email,
          notes: formData.requirements || undefined
        });
        
        if (result) {
          onBookingComplete(result.reservation_id);
        }
        setLoading(false);
      } else {
        // Real Paystack payment flow via Edge Function
        const endTime = new Date(`${formData.bookingDate}T${formData.startTime}`);
        endTime.setHours(endTime.getHours() + hoursNeeded);
        
        const bookingData = {
          service_id: service.id,
          service_type: service.service_type || 'meeting-room',
          service_name: service.name,
          location_id: location.id,
          location_name: location.name,
          guest_email: formData.email,
          guest_name: `${formData.firstName} ${formData.lastName}`,
          guest_phone: formData.phone,
          company: formData.company,
          booking_date: formData.bookingDate,
          start_time: formData.startTime,
          end_time: endTime.toTimeString().slice(0, 5),
          attendees: parseInt(formData.attendees),
          duration: hoursNeeded,
          total_amount: pricing.serviceAmount,
          addons_total: pricing.addonsAmount,
          addons: pricing.selectedAddons.map(a => ({
            id: a.id,
            name: a.name,
            pricePerPerson: a.pricePerPerson,
            attendees: parseInt(formData.attendees),
            subtotal: a.pricePerPerson * parseInt(formData.attendees)
          })),
          special_requests: formData.requirements
        };

        // Create booking and get Paystack URL from edge function
        const { data, error } = await supabase.functions.invoke('create-guest-booking', {
          body: bookingData
        });

        if (error) {
          console.error('Booking creation error:', error);
          throw new Error(error.message || 'Failed to create booking');
        }

        if (!data?.success) {
          throw new Error(data?.error || 'Booking creation failed');
        }

        if (data?.paystack_url) {
          // Redirect to Paystack payment page
          toast.success('Booking created! Redirecting to payment...');
          window.location.href = data.paystack_url;
        } else if (data?.booking_id) {
          // Booking created but no payment URL - use inline Paystack or manual payment
          toast.info('Booking created. Initializing payment...');
          
          // Generate a reference for inline payment
          const reference = `${data.booking_id}-${Date.now()}`;
          await handlePaystackPayment(data.booking_id, pricing.totalAmount, formData.email, reference);
        } else {
          throw new Error('Invalid response from booking service');
        }
      }
      
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create booking. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Visual Summary Sidebar - Desktop */}
      <div className="hidden lg:block lg:col-span-1">
        <BookingVisualSummary
          location={location}
          service={service}
          addons={addons}
          duration={parseInt(formData.duration || '1')}
          attendees={parseInt(formData.attendees || '1')}
        />
      </div>

      {/* Main Form */}
      <div className="lg:col-span-2 space-y-6">
      {/* Payment Method Selection for VO Clients */}
      {virtualOffice && (
        <Card>
          <CardHeader>
            <CardTitle>Payment Method</CardTitle>
          </CardHeader>
          <CardContent>
            <VirtualOfficeCreditOption
              hoursNeeded={parseInt(formData.duration || '1')}
              onSelectPaymentMethod={setPaymentMethod}
              selectedMethod={paymentMethod}
            />
          </CardContent>
        </Card>
      )}

      {/* Booking Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Booking Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="bookingDate">Date</Label>
              <Input
                id="bookingDate"
                type="date"
                value={formData.bookingDate}
                onChange={(e) => setFormData(prev => ({ ...prev, bookingDate: e.target.value }))}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="duration">Duration (hours)</Label>
              <Select value={formData.duration} onValueChange={(value) => setFormData(prev => ({ ...prev, duration: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((hour) => (
                    <SelectItem key={hour} value={hour.toString()}>
                      {hour} hour{hour > 1 ? 's' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="attendees">Number of Attendees</Label>
              <Select value={formData.attendees} onValueChange={(value) => setFormData(prev => ({ ...prev, attendees: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: service.capacity || 30 }, (_, i) => i + 1).map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      {num} {num === 1 ? 'person' : 'people'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Booking Summary with Add-ons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Booking Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Service:</span>
            <span className="font-medium">{service.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Location:</span>
            <span className="font-medium">{location.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Duration:</span>
            <span className="font-medium">{formData.duration} hour{parseInt(formData.duration) > 1 ? 's' : ''}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Attendees:</span>
            <span className="font-medium">{formData.attendees} {parseInt(formData.attendees) === 1 ? 'person' : 'people'}</span>
          </div>
          
          <div className="border-t pt-3 mt-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Service Rate:</span>
              <span>₦{service.hourly_rate?.toLocaleString()}/hour × {formData.duration}h</span>
            </div>
            <div className="flex justify-between font-medium">
              <span>Service Subtotal:</span>
              <span>₦{pricing.serviceAmount.toLocaleString()}</span>
            </div>
          </div>

          {/* Add-ons breakdown */}
          {pricing.selectedAddons.length > 0 && (
            <div className="border-t pt-3 mt-3">
              <p className="text-sm font-medium mb-2">Add-ons:</p>
              {pricing.selectedAddons.map(addon => (
                <div key={addon.id} className="flex justify-between text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    {ADDON_ICONS[addon.id]}
                    {addon.name} (₦{addon.pricePerPerson.toLocaleString()} × {formData.attendees})
                  </span>
                  <span>₦{(addon.pricePerPerson * parseInt(formData.attendees)).toLocaleString()}</span>
                </div>
              ))}
              <div className="flex justify-between font-medium mt-2">
                <span>Add-ons Subtotal:</span>
                <span>₦{pricing.addonsAmount.toLocaleString()}</span>
              </div>
            </div>
          )}

          <div className="flex justify-between text-lg font-bold border-t pt-3 mt-3 text-primary">
            <span>Total Amount:</span>
            <span>₦{pricing.totalAmount.toLocaleString()}</span>
          </div>
        </CardContent>
      </Card>

      {/* Guest Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Your Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                required
              />
            </div>

            <div>
              <Label htmlFor="company">Company (Optional)</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="requirements">Special Requirements (Optional)</Label>
              <Textarea
                id="requirements"
                value={formData.requirements}
                onChange={(e) => setFormData(prev => ({ ...prev, requirements: e.target.value }))}
                placeholder="Any special requirements or requests..."
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : paymentMethod === 'credit' ? (
                <>
                  <Clock className="h-4 w-4 mr-2" />
                  Book with Credits ({parseInt(formData.duration || '1')} hours)
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4 mr-2" />
                  Proceed to Payment (₦{pricing.totalAmount.toLocaleString()})
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
      </div>
    </div>
  );
};
