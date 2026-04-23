
import React from 'react';
import { FileText } from 'lucide-react';
import { BookingInfo } from '../../types';
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface BookingStepThreeProps {
  bookingInfo: BookingInfo;
  formatPrice: (price: number) => string;
  openContractModal: () => void;
}

const BookingStepThree: React.FC<BookingStepThreeProps> = ({
  bookingInfo,
  formatPrice,
  openContractModal
}) => {
  // Helper to format duration text
  const getDurationText = (duration: string): string => {
    switch (duration) {
      case 'monthly': return 'Monthly';
      case 'quarterly': return 'Quarterly (3 months)';
      case 'yearly': return 'Yearly (12 months)';
      case 'hourly': return 'Hourly';
      case 'half-day': return 'Half Day (4 hours)';
      case 'full-day': return 'Full Day (10 hours)';
      default: return duration;
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-muted p-4 rounded-lg space-y-3">
        <h3 className="font-medium">Booking Summary</h3>
        
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="text-muted-foreground">Space:</div>
          <div className="font-medium">{bookingInfo.spaceName}</div>
          
          <div className="text-muted-foreground">Location:</div>
          <div className="font-medium">{bookingInfo.location}</div>
          
          <div className="text-muted-foreground">Start Date:</div>
          <div className="font-medium">{new Date(bookingInfo.startDate).toLocaleDateString()}</div>
          
          <div className="text-muted-foreground">Duration:</div>
          <div className="font-medium">
            {getDurationText(bookingInfo.duration)}
          </div>
        </div>
        
        <Separator />
        
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="text-muted-foreground">Name:</div>
          <div className="font-medium">{bookingInfo.name}</div>
          
          <div className="text-muted-foreground">Company:</div>
          <div className="font-medium">{bookingInfo.company}</div>
          
          <div className="text-muted-foreground">Email:</div>
          <div className="font-medium">{bookingInfo.email}</div>
          
          <div className="text-muted-foreground">Phone:</div>
          <div className="font-medium">{bookingInfo.phone}</div>
        </div>
        
        {bookingInfo.additionalNotes && (
          <>
            <Separator />
            <div className="text-sm">
              <div className="text-muted-foreground mb-1">Additional Notes:</div>
              <div>{bookingInfo.additionalNotes}</div>
            </div>
          </>
        )}
        
        <Separator />
        
        <div className="flex justify-between items-center font-medium">
          <span>Total Price:</span>
          <span className="text-xl">{formatPrice(bookingInfo.totalPrice)}</span>
        </div>
      </div>
      
      {bookingInfo.spaceType === 'office' && (
        <div className="flex items-start space-x-3 p-3 border border-primary/20 bg-primary/5 rounded-lg">
          <FileText className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Service Agreement Signed</p>
            <p className="text-xs text-muted-foreground mt-1">
              You have reviewed and signed the service agreement for this office space.
            </p>
            <Button 
              variant="link" 
              className="h-8 px-0 text-primary text-sm" 
              onClick={openContractModal}
            >
              View Agreement
            </Button>
          </div>
        </div>
      )}
      
      <div className="bg-green-50 border border-green-100 p-4 rounded-lg text-sm text-green-800">
        <p>After submitting this booking:</p>
        <ul className="list-disc pl-5 pt-2 space-y-1">
          <li>You'll be directed to complete payment</li>
          <li>After payment, you'll receive a welcome email with booking details</li>
          <li>A copy of your signed agreement will be sent to your email</li>
          <li>Our team will contact you to finalize arrangements</li>
        </ul>
      </div>
    </div>
  );
};

export default BookingStepThree;
