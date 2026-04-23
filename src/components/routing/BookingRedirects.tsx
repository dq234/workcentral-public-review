
import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ServiceType } from '@/types/booking';

interface BookingRedirectProps {
  targetService: ServiceType;
  preserveParams?: boolean;
}

export const BookingRedirect: React.FC<BookingRedirectProps> = ({ 
  targetService, 
  preserveParams = true 
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams();
    params.set('service', targetService);

    // Preserve existing query parameters if needed
    if (preserveParams) {
      const currentParams = new URLSearchParams(location.search);
      currentParams.forEach((value, key) => {
        if (key !== 'service') {
          params.set(key, value);
        }
      });
    }

    // Redirect to unified booking page
    navigate(`/book?${params.toString()}`, { replace: true });
  }, [navigate, location.search, targetService, preserveParams]);

  // Show loading spinner while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Redirecting to booking page...</p>
      </div>
    </div>
  );
};

// Specific redirect components for each legacy route
export const OfficeBookingRedirect: React.FC = () => (
  <BookingRedirect targetService="office-suite" />
);

export const RoomBookingRedirect: React.FC = () => (
  <BookingRedirect targetService="meeting-room" />
);

export const EnhancedBookingRedirect: React.FC = () => (
  <BookingRedirect targetService="meeting-room" />
);
