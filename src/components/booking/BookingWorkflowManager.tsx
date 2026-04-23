
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Clock, AlertCircle, CreditCard } from 'lucide-react';
import { toast } from 'sonner';

interface BookingWorkflowManagerProps {
  bookingId: string;
  onComplete?: () => void;
}

type BookingStatusType = 'submitted' | 'processing' | 'confirmed' | 'payment_pending' | 'completed' | 'failed';

interface BookingStatus {
  status: BookingStatusType;
  progress: number;
  message: string;
  paymentRequired?: boolean;
  paymentAmount?: number;
}

const BookingWorkflowManager: React.FC<BookingWorkflowManagerProps> = ({
  bookingId,
  onComplete
}) => {
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>({
    status: 'submitted',
    progress: 20,
    message: 'Booking submitted successfully',
    paymentRequired: false
  });

  useEffect(() => {
    // Simulate booking workflow progression
    const progressSteps: BookingStatus[] = [
      { status: 'submitted', progress: 20, message: 'Booking submitted successfully' },
      { status: 'processing', progress: 40, message: 'Checking availability...' },
      { status: 'confirmed', progress: 60, message: 'Booking confirmed!' },
      { status: 'payment_pending', progress: 80, message: 'Payment required', paymentRequired: true, paymentAmount: 25000 },
      { status: 'completed', progress: 100, message: 'Booking complete!' }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < progressSteps.length - 1) {
        currentStep++;
        setBookingStatus(progressSteps[currentStep]);
      } else {
        clearInterval(interval);
        if (onComplete) {
          setTimeout(onComplete, 2000);
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [bookingId, onComplete]);

  const handlePayment = async () => {
    try {
      toast.success('Payment processed successfully!');
      setBookingStatus({
        status: 'completed',
        progress: 100,
        message: 'Payment completed! Booking confirmed.',
        paymentRequired: false
      });
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    }
  };

  const getStatusIcon = () => {
    switch (bookingStatus.status) {
      case 'submitted':
      case 'processing':
        return <Clock className="h-5 w-5 text-blue-500" />;
      case 'confirmed':
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'payment_pending':
        return <CreditCard className="h-5 w-5 text-orange-500" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = () => {
    const variant = {
      'submitted': 'secondary',
      'processing': 'secondary', 
      'confirmed': 'default',
      'payment_pending': 'destructive',
      'completed': 'default',
      'failed': 'destructive'
    }[bookingStatus.status] as any;

    return (
      <Badge variant={variant}>
        {bookingStatus.status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          Booking Status
        </CardTitle>
        <div className="text-sm text-muted-foreground">
          Booking ID: {bookingId}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Progress</span>
          {getStatusBadge()}
        </div>
        
        <Progress value={bookingStatus.progress} className="w-full" />
        
        <div className="text-sm text-center text-muted-foreground">
          {bookingStatus.message}
        </div>

        {bookingStatus.paymentRequired && (
          <div className="space-y-3 p-4 bg-orange-50 rounded-lg border border-orange-200">
            <div className="text-sm font-medium text-orange-800">
              Payment Required
            </div>
            <div className="text-lg font-bold text-orange-900">
              ₦{bookingStatus.paymentAmount?.toLocaleString()}
            </div>
            <Button 
              onClick={handlePayment}
              className="w-full"
              variant="default"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Pay Now
            </Button>
          </div>
        )}

        {bookingStatus.status === 'completed' && (
          <div className="text-center space-y-2">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
            <div className="text-sm font-medium text-green-800">
              Booking Confirmed!
            </div>
            <div className="text-xs text-green-600">
              You will receive a confirmation email shortly.
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BookingWorkflowManager;
