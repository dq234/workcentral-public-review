
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { ServiceType } from '@/types/booking';

interface QuickBookingWidgetProps {
  serviceType: ServiceType;
  serviceId?: string;
  location?: string;
  className?: string;
}

export const QuickBookingWidget: React.FC<QuickBookingWidgetProps> = ({
  serviceType,
  serviceId,
  location,
  className = ''
}) => {
  const handleQuickBook = () => {
    const params = new URLSearchParams();
    params.set('service', serviceType);
    if (serviceId) params.set('serviceId', serviceId);
    if (location) params.set('location', location);
    
    window.location.href = `/book?${params.toString()}`;
  };

  return (
    <Card className={`${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h4 className="font-medium">Quick Booking</h4>
            <div className="flex items-center space-x-3 text-sm text-muted-foreground">
              <div className="flex items-center">
                <Calendar className="w-3 h-3 mr-1" />
                Available Today
              </div>
              <div className="flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                Instant Confirm
              </div>
              {location && (
                <div className="flex items-center">
                  <MapPin className="w-3 h-3 mr-1" />
                  {location}
                </div>
              )}
            </div>
          </div>
          <Button onClick={handleQuickBook}>
            Book Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
