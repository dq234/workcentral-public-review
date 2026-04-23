import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  MapPin, 
  Clock, 
  Users, 
  CreditCard, 
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Building2
} from 'lucide-react';
import { LocationSelectionStep } from './steps/LocationSelectionStep';
import { ServiceSelectionStep } from './steps/ServiceSelectionStep';
import { BookingDetailsStep } from './steps/BookingDetailsStep';
import { ContactInfoStep } from './steps/ContactInfoStep';
import { PaymentStep } from './steps/PaymentStep';
import { ConfirmationStep } from './steps/ConfirmationStep';

interface BookingData {
  location?: any;
  service?: any;
  room?: any;
  date?: string;
  startTime?: string;
  endTime?: string;
  duration?: number;
  attendees?: number;
  contactInfo?: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    company?: string;
  };
  specialRequests?: string;
  totalAmount?: number;
  paymentMethod?: string;
}

interface EnhancedBookingWizardProps {
  onBookingComplete: (bookingId: string) => void;
  onCancel?: () => void;
}

const STEPS = [
  { id: 'location', title: 'Location', icon: MapPin },
  { id: 'service', title: 'Service', icon: Building2 },
  { id: 'details', title: 'Date & Time', icon: Calendar },
  { id: 'contact', title: 'Contact Info', icon: Users },
  { id: 'payment', title: 'Payment', icon: CreditCard },
  { id: 'confirmation', title: 'Confirmation', icon: CheckCircle }
];

export const EnhancedBookingWizard: React.FC<EnhancedBookingWizardProps> = ({
  onBookingComplete,
  onCancel
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [bookingData, setBookingData] = useState<BookingData>({});
  const [loading, setLoading] = useState(false);

  const currentStepId = STEPS[currentStep]?.id;
  const progress = ((currentStep + 1) / STEPS.length) * 100;

  const updateBookingData = (updates: Partial<BookingData>) => {
    setBookingData(prev => ({ ...prev, ...updates }));
  };

  const canProceed = () => {
    switch (currentStepId) {
      case 'location':
        return !!bookingData.location;
      case 'service':
        return !!bookingData.service && !!bookingData.room;
      case 'details':
        return !!bookingData.date && !!bookingData.startTime && !!bookingData.endTime;
      case 'contact':
        return !!bookingData.contactInfo?.firstName && 
               !!bookingData.contactInfo?.lastName &&
               !!bookingData.contactInfo?.email &&
               !!bookingData.contactInfo?.phone;
      case 'payment':
        return !!bookingData.paymentMethod;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1 && canProceed()) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handlePaymentSuccess = async (paymentReference: string) => {
    setLoading(true);
    try {
      // Create the booking in the database
      const { data: booking, error } = await supabase.functions.invoke('create-guest-booking', {
        body: {
          service_id: bookingData.room?.id,
          service_type: bookingData.service?.category === 'meeting-rooms' ? 'meeting-room' : 'coworking-space',
          location_id: bookingData.location?.id,
          guest_email: bookingData.contactInfo?.email,
          guest_name: `${bookingData.contactInfo?.firstName} ${bookingData.contactInfo?.lastName}`,
          guest_phone: bookingData.contactInfo?.phone,
          company: bookingData.contactInfo?.company || '',
          booking_date: bookingData.date,
          start_time: bookingData.startTime,
          end_time: bookingData.endTime,
          attendees: bookingData.attendees || 1,
          duration: bookingData.duration || 1,
          total_amount: bookingData.totalAmount || 0,
          special_requests: bookingData.specialRequests || '',
          payment_reference: paymentReference
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      // Move to confirmation step
      setCurrentStep(STEPS.length - 1);
      toast.success('Booking created successfully!');
      
      // Store booking ID for confirmation
      updateBookingData({ 
        ...booking, 
        paymentReference 
      });

    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStepId) {
      case 'location':
        return (
          <LocationSelectionStep
            selectedLocation={bookingData.location}
            onLocationSelect={(location) => updateBookingData({ location })}
          />
        );
      case 'service':
        return (
          <ServiceSelectionStep
            location={bookingData.location}
            selectedService={bookingData.service}
            selectedRoom={bookingData.room}
            onServiceSelect={(service, room) => updateBookingData({ service, room })}
          />
        );
      case 'details':
        return (
          <BookingDetailsStep
            service={bookingData.service}
            room={bookingData.room}
            bookingData={bookingData}
            onUpdate={updateBookingData}
          />
        );
      case 'contact':
        return (
          <ContactInfoStep
            contactInfo={bookingData.contactInfo}
            onUpdate={(contactInfo) => updateBookingData({ contactInfo })}
          />
        );
      case 'payment':
        return (
          <PaymentStep
            bookingData={bookingData}
            onPaymentMethodSelect={(paymentMethod) => updateBookingData({ paymentMethod })}
            onPaymentSuccess={handlePaymentSuccess}
            loading={loading}
          />
        );
      case 'confirmation':
        return (
          <ConfirmationStep
            bookingData={bookingData}
            onComplete={onBookingComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold">Book Your Space</h1>
          {onCancel && (
            <Button variant="outline" onClick={onCancel}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          )}
        </div>
        
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Step {currentStep + 1} of {STEPS.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Step Indicators */}
      <div className="flex items-center justify-between mb-8 px-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          const isUpcoming = index > currentStep;

          return (
            <div key={step.id} className="flex flex-col items-center">
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors
                ${isActive ? 'bg-primary text-white' : 
                  isCompleted ? 'bg-green-500 text-white' : 
                  'bg-muted text-muted-foreground'}
              `}>
                {isCompleted ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <Icon className="h-5 w-5" />
                )}
              </div>
              <span className={`text-xs font-medium ${
                isActive ? 'text-primary' : 
                isCompleted ? 'text-green-600' : 
                'text-muted-foreground'
              }`}>
                {step.title}
              </span>
              {index < STEPS.length - 1 && (
                <div className={`
                  w-20 h-0.5 mt-2 transition-colors
                  ${isCompleted ? 'bg-green-500' : 'bg-muted'}
                `} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {React.createElement(STEPS[currentStep].icon, { className: "h-5 w-5" })}
            {STEPS[currentStep].title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Navigation */}
      {currentStepId !== 'confirmation' && (
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          {currentStepId !== 'payment' && (
            <Button
              onClick={handleNext}
              disabled={!canProceed() || loading}
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      )}

      {/* Booking Summary Sidebar */}
      {currentStep > 0 && currentStepId !== 'confirmation' && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Booking Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {bookingData.location && (
              <div className="flex justify-between">
                <span className="font-medium">Location:</span>
                <span>{bookingData.location.name}</span>
              </div>
            )}
            {bookingData.service && (
              <div className="flex justify-between">
                <span className="font-medium">Service:</span>
                <span>{bookingData.service.name}</span>
              </div>
            )}
            {bookingData.room && (
              <div className="flex justify-between">
                <span className="font-medium">Room:</span>
                <span>{bookingData.room.name}</span>
              </div>
            )}
            {bookingData.date && (
              <div className="flex justify-between">
                <span className="font-medium">Date:</span>
                <span>{new Date(bookingData.date).toLocaleDateString()}</span>
              </div>
            )}
            {bookingData.startTime && bookingData.endTime && (
              <div className="flex justify-between">
                <span className="font-medium">Time:</span>
                <span>{bookingData.startTime} - {bookingData.endTime}</span>
              </div>
            )}
            {bookingData.totalAmount && (
              <>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span>₦{bookingData.totalAmount.toLocaleString()}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};