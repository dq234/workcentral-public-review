
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from "sonner";
import { BookingInfo } from '../types';

export const usePaymentProcessing = (
  setIsBookingOpen: React.Dispatch<React.SetStateAction<boolean>>,
  bookingInfo: BookingInfo,
  setBookingInfo: React.Dispatch<React.SetStateAction<BookingInfo>>
) => {
  const navigate = useNavigate();
  // Payment processing state
  const [paymentProcessing, setPaymentProcessing] = useState<boolean>(false);
  
  // Handle payment completion
  const handlePaymentComplete = (paymentMethod: string) => {
    console.log(`Payment completed using ${paymentMethod}`);
    
    // Update booking info with payment method
    setBookingInfo(prev => ({
      ...prev,
      paymentMethod
    }));
    
    // Simulate payment processing
    setPaymentProcessing(true);
    
    setTimeout(() => {
      // Close booking dialog
      setIsBookingOpen(false);
      setPaymentProcessing(false);
      
      // Navigate to success page
      navigate('/payment-success');
      
      // Show success toast
      toast.success(`Booking confirmed!`);
      
      console.log("Booking process completed successfully");
    }, 1500);
  };

  return {
    paymentProcessing,
    handlePaymentComplete
  };
};
