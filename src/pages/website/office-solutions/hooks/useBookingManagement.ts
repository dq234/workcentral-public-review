
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from "sonner";
import { OfficeSpace, TrainingRoom, BookingInfo } from '../types';
import { getTomorrowDate } from '../utils/dateUtils';
import { formatPrice, calculateTotalPrice } from '../utils/priceUtils';
import { useContractManagement } from './useContractManagement';
import { usePaymentProcessing } from './usePaymentProcessing';

export const useBookingManagement = () => {
  const navigate = useNavigate();
  
  // Booking states
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [bookingStep, setBookingStep] = useState<number>(1);
  const [selectedSpace, setSelectedSpace] = useState<OfficeSpace | TrainingRoom | null>(null);
  const [bookingInfo, setBookingInfo] = useState<BookingInfo>({
    spaceId: "",
    spaceType: "office",
    spaceName: "",
    location: "",
    startDate: getTomorrowDate(),
    duration: "monthly",
    name: "",
    email: "",
    phone: "",
    company: "",
    address: "",
    additionalNotes: "",
    totalPrice: 0,
    agreementAccepted: false,
    contractSigned: false
  });
  
  // Ref for dialog content
  const dialogContentRef = useRef<HTMLDivElement>(null);
  
  // Use our contract management hook
  const contractManagement = useContractManagement(bookingInfo, setBookingInfo);
  
  // Use our payment processing hook
  const paymentProcessing = usePaymentProcessing(setIsBookingOpen, bookingInfo, setBookingInfo);
  
  // Handle booking a space
  const handleStartBooking = (space: OfficeSpace | TrainingRoom, spaceType: 'office' | 'training') => {
    setSelectedSpace(space);
    
    // Determine default duration based on space type
    const defaultDuration = spaceType === 'office' ? 'monthly' : 'full-day';
    
    // Calculate initial price
    const initialPrice = calculateTotalPrice(space, defaultDuration);
    
    // Update booking info
    setBookingInfo({
      ...bookingInfo,
      spaceId: space.id,
      spaceType,
      spaceName: space.title,
      location: space.location,
      startDate: getTomorrowDate(),
      duration: defaultDuration,
      totalPrice: initialPrice,
      contractSigned: false, // Reset contract signed state for new booking
      signatureData: undefined // Reset signature data
    });
    
    // Reset booking step
    setBookingStep(1);
    
    // Open booking dialog
    setIsBookingOpen(true);
  };
  
  // Handle changes to booking info
  const handleBookingInfoChange = (field: keyof BookingInfo, value: string | boolean) => {
    setBookingInfo(prev => {
      const updatedInfo = { ...prev, [field]: value };
      
      // Recalculate total price if duration changes
      if (field === 'duration' && selectedSpace) {
        updatedInfo.totalPrice = calculateTotalPrice(selectedSpace, value as string);
      }
      
      return updatedInfo;
    });
  };
  
  // Handle back button in booking dialog
  const handleBookingBack = () => {
    if (bookingStep === 1) {
      // Close dialog if on first step
      setIsBookingOpen(false);
    } else {
      // Go back one step
      setBookingStep(prev => prev - 1);
      
      // Scroll to top of dialog
      if (dialogContentRef.current) {
        dialogContentRef.current.scrollTop = 0;
      }
    }
  };
  
  // Handle final booking submission
  const handleSubmitBooking = () => {
    console.log("Submitting booking...");
    
    // Validate booking info
    if (!bookingInfo.name || !bookingInfo.email || !bookingInfo.phone || !bookingInfo.company) {
      toast.error("Please fill in all required fields");
      return;
    }
    
    if (!bookingInfo.agreementAccepted) {
      toast.error("Please accept the terms and conditions");
      return;
    }
    
    if (bookingInfo.spaceType === 'office' && !bookingInfo.contractSigned) {
      toast.error("Please sign the service agreement");
      return;
    }
    
    console.log("Booking validation passed, proceeding to payment step");
    
    // Move to payment step
    setBookingStep(4);
    
    // Scroll to top of dialog
    if (dialogContentRef.current) {
      dialogContentRef.current.scrollTop = 0;
    }
  };
  
  return {
    isBookingOpen,
    setIsBookingOpen,
    bookingStep,
    setBookingStep,
    selectedSpace,
    bookingInfo,
    ...contractManagement,
    dialogContentRef,
    ...paymentProcessing,
    handleStartBooking,
    handleBookingInfoChange,
    handleBookingBack,
    handleSubmitBooking,
    formatPrice
  };
};
