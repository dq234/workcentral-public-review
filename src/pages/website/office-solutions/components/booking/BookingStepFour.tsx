
import React from 'react';
import { CreditCard } from 'lucide-react';
import { BookingInfo } from '../../types';
import PaymentSummary from "../../../components/PaymentSummary";

interface BookingStepFourProps {
  bookingInfo: BookingInfo;
  formatPrice: (price: number) => string;
  paymentProcessing: boolean;
  handlePaymentComplete: (paymentMethod: string) => void;
}

const BookingStepFour: React.FC<BookingStepFourProps> = ({
  bookingInfo,
  formatPrice,
  paymentProcessing,
  handlePaymentComplete
}) => {
  return (
    <div className="space-y-4">
      <div className="bg-muted p-4 rounded-lg">
        <div className="flex justify-between items-center font-medium">
          <span>Total Amount Due:</span>
          <span className="text-xl">{formatPrice(bookingInfo.totalPrice)}</span>
        </div>
      </div>
      
      <div className="pt-2">
        <h3 className="font-medium text-lg mb-4 flex items-center">
          <CreditCard className="mr-2 h-5 w-5" />
          Select Payment Method
        </h3>
        
        <PaymentSummary 
          amount={bookingInfo.totalPrice}
          onComplete={handlePaymentComplete}
          orderId={`BO-${Date.now()}`}
          orderDescription={`Booking for ${bookingInfo.spaceName} at ${bookingInfo.location}`}
          customerName={bookingInfo.name}
          customerEmail={bookingInfo.email}
          isProcessing={paymentProcessing}
        />
      </div>
    </div>
  );
};

export default BookingStepFour;
