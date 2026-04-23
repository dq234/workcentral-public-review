
import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const BookingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  useEffect(() => {
    // Redirect to the unified booking page with any existing parameters
    const params = new URLSearchParams(searchParams);
    const paramString = params.toString();
    navigate(`/book${paramString ? `?${paramString}` : ''}`, { replace: true });
  }, [navigate, searchParams]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Redirecting to booking page...</p>
      </div>
    </div>
  );
};

export default BookingPage;
