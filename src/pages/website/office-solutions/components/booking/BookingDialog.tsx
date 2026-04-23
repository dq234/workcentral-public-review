
import React, { useRef } from 'react';
import { BookingInfo, OfficeSpace, TrainingRoom } from '../../types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import BookingStepOne from './BookingStepOne';
import BookingStepTwo from './BookingStepTwo';
import BookingStepThree from './BookingStepThree';
import BookingStepFour from './BookingStepFour';
import BookingStepProgress from './BookingStepProgress';
import BookingDialogFooter from './BookingDialogFooter';

interface BookingDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  bookingStep: number;
  setBookingStep: (step: number) => void;
  bookingInfo: BookingInfo;
  selectedSpace: OfficeSpace | TrainingRoom | null;
  handleBookingInfoChange: (field: keyof BookingInfo, value: string | boolean) => void;
  handleBookingBack: () => void;
  handleSubmitBooking: () => void;
  formatPrice: (price: number) => string;
  getTomorrowDate: () => string;
  openContractModal: () => void;
  dialogContentRef: React.RefObject<HTMLDivElement>;
  paymentProcessing: boolean;
  handlePaymentComplete: (paymentMethod: string) => void;
}

const BookingDialog: React.FC<BookingDialogProps> = ({
  isOpen,
  onOpenChange,
  bookingStep,
  setBookingStep,
  bookingInfo,
  selectedSpace,
  handleBookingInfoChange,
  handleBookingBack,
  handleSubmitBooking,
  formatPrice,
  getTomorrowDate,
  openContractModal,
  dialogContentRef,
  paymentProcessing,
  handlePaymentComplete
}) => {
  const getStepTitle = (step: number): string => {
    switch (step) {
      case 1: return "Book Your Space";
      case 2: return "Your Details";
      case 3: return "Confirm Booking";
      case 4: return "Complete Payment";
      default: return "Book Your Space";
    }
  };

  // Determine if we can continue to the next step
  const canContinueToNextStep = (): boolean => {
    if (bookingStep === 2 && bookingInfo.spaceType === 'office') {
      return bookingInfo.contractSigned;
    }
    return true;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[85vh] md:max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="sticky top-0 bg-white pb-2 z-10">
          <DialogTitle className="text-2xl">
            {getStepTitle(bookingStep)}
          </DialogTitle>
          <DialogDescription>
            {selectedSpace?.title} at {selectedSpace?.location}
          </DialogDescription>
        
          {/* Step indicators */}
          <BookingStepProgress currentStep={bookingStep} />
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto px-1 py-2" ref={dialogContentRef}>
          {/* Step 1: Select booking details */}
          {bookingStep === 1 && (
            <BookingStepOne 
              bookingInfo={bookingInfo}
              handleBookingInfoChange={handleBookingInfoChange}
              formatPrice={formatPrice}
              getTomorrowDate={getTomorrowDate}
            />
          )}
          
          {/* Step 2: Enter personal details */}
          {bookingStep === 2 && (
            <BookingStepTwo
              bookingInfo={bookingInfo}
              handleBookingInfoChange={handleBookingInfoChange}
              openContractModal={openContractModal}
            />
          )}
          
          {/* Step 3: Review and confirm */}
          {bookingStep === 3 && (
            <BookingStepThree
              bookingInfo={bookingInfo}
              formatPrice={formatPrice}
              openContractModal={openContractModal}
            />
          )}
          
          {/* Step 4: Payment */}
          {bookingStep === 4 && (
            <BookingStepFour
              bookingInfo={bookingInfo}
              formatPrice={formatPrice}
              paymentProcessing={paymentProcessing}
              handlePaymentComplete={handlePaymentComplete}
            />
          )}
        </div>
        
        <DialogFooter className="border-t mt-2 pt-4 sticky bottom-0 bg-white z-10">
          <BookingDialogFooter
            bookingStep={bookingStep}
            handleBookingBack={handleBookingBack}
            handleSubmitBooking={handleSubmitBooking}
            setBookingStep={setBookingStep}
            canContinue={canContinueToNextStep()}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BookingDialog;
