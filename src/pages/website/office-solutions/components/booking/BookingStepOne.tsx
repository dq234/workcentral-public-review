
import React from 'react';
import { BookingInfo } from '../../types';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BookingStepOneProps {
  bookingInfo: BookingInfo;
  handleBookingInfoChange: (field: keyof BookingInfo, value: string | boolean) => void;
  formatPrice: (price: number) => string;
  getTomorrowDate: () => string;
}

const BookingStepOne: React.FC<BookingStepOneProps> = ({
  bookingInfo,
  handleBookingInfoChange,
  formatPrice,
  getTomorrowDate
}) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="start-date">Start Date</Label>
        <Input 
          id="start-date" 
          type="date" 
          value={bookingInfo.startDate} 
          onChange={(e) => handleBookingInfoChange('startDate', e.target.value)} 
          min={getTomorrowDate()}
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="duration">Duration</Label>
        <Select 
          value={bookingInfo.duration} 
          onValueChange={(value) => handleBookingInfoChange('duration', value)}
        >
          <SelectTrigger id="duration">
            <SelectValue placeholder="Select duration" />
          </SelectTrigger>
          <SelectContent>
            {bookingInfo.spaceType === 'office' ? (
              <>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly (3 months)</SelectItem>
                <SelectItem value="yearly">Yearly (12 months)</SelectItem>
              </>
            ) : (
              <>
                <SelectItem value="hourly">Hourly</SelectItem>
                <SelectItem value="half-day">Half Day (4 hours)</SelectItem>
                <SelectItem value="full-day">Full Day (10 hours)</SelectItem>
              </>
            )}
          </SelectContent>
        </Select>
      </div>
      
      {/* Price display */}
      <div className="bg-muted p-4 rounded-lg">
        <div className="flex justify-between items-center">
          <span>Total Price:</span>
          <span className="text-xl font-bold">{formatPrice(bookingInfo.totalPrice)}</span>
        </div>
        {bookingInfo.spaceType === 'office' && (
          <p className="text-sm text-muted-foreground mt-2">
            * Price includes all amenities and services as described.
          </p>
        )}
      </div>
    </div>
  );
};

export default BookingStepOne;
