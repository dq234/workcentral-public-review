
import React from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import { ServiceType } from '@/types/booking';

interface BookNowButtonProps {
  serviceType: ServiceType;
  serviceId?: string;
  location?: string;
  variant?: 'default' | 'outline' | 'secondary';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export const BookNowButton: React.FC<BookNowButtonProps> = ({
  serviceType,
  serviceId,
  location,
  variant = 'default',
  size = 'default',
  className = ''
}) => {
  const handleClick = () => {
    const params = new URLSearchParams();
    params.set('service', serviceType);
    if (serviceId) params.set('serviceId', serviceId);
    if (location) params.set('location', location);
    
    window.location.href = `/book?${params.toString()}`;
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleClick}
      className={className}
    >
      <Calendar className="w-4 h-4 mr-2" />
      Book Now
    </Button>
  );
};
