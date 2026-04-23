
import React from 'react';
import { EnhancedBookingWizard } from './EnhancedBookingWizard';
import { ServiceType } from '@/types/booking';

interface UnifiedBookingFormProps {
  onBookingCreate: (bookingId: string) => void;
  initialServiceType?: ServiceType;
  initialServiceId?: string;
  initialLocation?: string;
}


export const UnifiedBookingForm: React.FC<UnifiedBookingFormProps> = ({ 
  onBookingCreate
}) => {
  return (
    <EnhancedBookingWizard 
      onBookingComplete={onBookingCreate}
    />
  );
};
