
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { UnifiedBookingFlow } from '@/components/booking/UnifiedBookingFlow';
import { RealTimeBookingStatus } from '@/components/booking/realtime/RealTimeBookingStatus';
import { ServiceType } from '@/types/booking';
import { useIsMobile } from '@/hooks/use-mobile';
import { NativeResponsiveLayout } from '@/components/layout/NativeResponsiveLayout';

const MobileBookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const isMobile = useIsMobile();
  
  const serviceParam = searchParams.get('service');
  const initialServiceId = searchParams.get('serviceId');
  const initialLocation = searchParams.get('location');
  
  const serviceTypeMap: Record<string, ServiceType> = {
    'coworking': 'coworking-space',
    'meeting-room': 'meeting-room',
    'training-room': 'training-room',
    'office-suite': 'office-suite'
  };
  
  const initialServiceType = serviceParam ? serviceTypeMap[serviceParam] : undefined;

  const handleBookingComplete = (bookingId: string) => {
    console.log('Booking completed:', bookingId);
    // Additional tracking or analytics can be added here
  };

  if (!isMobile) {
    return (
      <NativeResponsiveLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">Mobile Booking Experience</h1>
              <p className="text-muted-foreground mb-6">
                This enhanced mobile booking flow is optimized for mobile devices. 
                Please view on a mobile device or resize your browser window to see the mobile experience.
              </p>
              <a 
                href="/book" 
                className="inline-block bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Use Desktop Booking
              </a>
            </div>
          </div>
        </div>
      </NativeResponsiveLayout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <UnifiedBookingFlow />
    </div>
  );
};

export default MobileBookingPage;
