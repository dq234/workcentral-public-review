
import React from 'react';
import { Button } from "@/components/ui/button";
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface BookingDialogFooterProps {
  bookingStep: number;
  handleBookingBack: () => void;
  handleSubmitBooking: () => void;
  setBookingStep: (step: number) => void;
  canContinue: boolean;
}

const BookingDialogFooter: React.FC<BookingDialogFooterProps> = ({
  bookingStep,
  handleBookingBack,
  handleSubmitBooking,
  setBookingStep,
  canContinue
}) => {
  const { t } = useTranslation();
  return (
    <div className="flex w-full flex-col-reverse sm:flex-row sm:justify-between sm:space-x-2">
      <Button variant="outline" onClick={handleBookingBack} className="mt-3 sm:mt-0">
        {bookingStep === 1 ? t('booking.cancel') : t('booking.back')}
      </Button>
      
      {bookingStep < 3 ? (
        <Button 
          onClick={() => setBookingStep(bookingStep + 1)} 
          disabled={!canContinue}
          className="w-full sm:w-auto"
        >
          {t('booking.continue')} <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      ) : bookingStep === 3 ? (
        <Button onClick={handleSubmitBooking} className="w-full sm:w-auto">
          {t('booking.proceed_to_payment')}
        </Button>
      ) : null}
    </div>
  );
};

export default BookingDialogFooter;