
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { AccessGate } from '@/components/auth/AccessGate';
import { UnifiedBookingForm } from '@/components/booking/UnifiedBookingForm';
import { BookingConfirmation } from '@/components/booking/BookingConfirmation';
import { BookingErrorBoundary } from '@/components/booking/ErrorBoundary';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const EnhancedBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const [completedBooking, setCompletedBooking] = useState<string | null>(null);

  const handleBookingCreate = (bookingId: string) => {
    setCompletedBooking(bookingId);
  };

  const handleViewDashboard = () => {
    navigate('/app/dashboard');
  };

  const handleStartNewBooking = () => {
    setCompletedBooking(null);
  };

  return (
    <AccessGate moduleId="booking" requireAuth={true}>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Helmet>
          <title>Book Office Space | WorkCentral</title>
          <meta name="description" content="Book office spaces, meeting rooms, and training facilities with WorkCentral's enhanced booking system." />
        </Helmet>

        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => completedBooking ? handleStartNewBooking() : navigate('/app/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {completedBooking ? 'New Booking' : 'Back to Dashboard'}
          </Button>

          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {completedBooking ? 'Booking Confirmed' : 'Book Office Space'}
            </h1>
            <p className="text-gray-600 mt-2">
              {completedBooking 
                ? 'Your booking has been successfully created'
                : 'Reserve your ideal workspace with our unified booking system'
              }
            </p>
          </div>
        </div>

        <BookingErrorBoundary>
          {completedBooking ? (
            <BookingConfirmation 
              bookingId={completedBooking}
              onViewDashboard={handleViewDashboard}
              onStartNewBooking={handleStartNewBooking}
            />
          ) : (
            <UnifiedBookingForm onBookingCreate={handleBookingCreate} />
          )}
        </BookingErrorBoundary>
      </div>
    </AccessGate>
  );
};

export default EnhancedBookingPage;
