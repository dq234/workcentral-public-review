
import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { UnifiedBookingFlow } from '@/components/booking/UnifiedBookingFlow';
import { ServiceType } from '@/types/booking';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

// Service type mapping for URL parameters
const mapUrlServiceType = (serviceParam: string): ServiceType | undefined => {
  const serviceMap: Record<string, ServiceType> = {
    'coworking': 'coworking-space',
    'meeting-room': 'meeting-room',
    'training-room': 'training-room',
    'office-suite': 'office-suite',
    'coworking-space': 'coworking-space',
    'virtual-office': 'virtual-office',
    'private-office': 'private-office'
  };
  
  return serviceMap[serviceParam];
};

const UnifiedBookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Get initial service type from URL params
  const serviceParam = searchParams.get('service');
  const initialServiceId = searchParams.get('serviceId');
  const initialLocation = searchParams.get('location');
  
  // Map to the correct service type
  const initialServiceType = serviceParam ? mapUrlServiceType(serviceParam) : undefined;

  return (
    <>
      <Helmet>
        <title>Book Workspace | WorkCentral</title>
        <meta 
          name="description" 
          content="Book premium workspace solutions across Nigeria. Choose from meeting rooms, training spaces, shared desks, and private offices at our locations in Lagos, Port Harcourt, and Abuja." 
        />
        <meta name="keywords" content="workspace booking, meeting rooms, office space, coworking, Lagos, Port Harcourt, Abuja" />
        <link rel="canonical" href="https://workcentral.ng/book" />
      </Helmet>

      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm">
          <div className="container mx-auto px-4 py-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
              className="mb-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
        <UnifiedBookingFlow />
      </div>
    </>
  );
};

export default UnifiedBookingPage;
