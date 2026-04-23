
import React, { useState, useEffect } from 'react';
import { Clock, Users, TrendingUp } from 'lucide-react';

interface UrgencyIndicatorProps {
  type: 'countdown' | 'limited-spots' | 'recent-bookings';
  value?: number;
  className?: string;
}

const UrgencyIndicator: React.FC<UrgencyIndicatorProps> = ({ type, value = 5, className = '' }) => {
  const [timeLeft, setTimeLeft] = useState(value * 60); // Convert minutes to seconds
  const [spotsLeft] = useState(Math.floor(Math.random() * 3) + 2); // 2-4 spots
  const [recentBookings] = useState(Math.floor(Math.random() * 8) + 3); // 3-10 bookings

  useEffect(() => {
    if (type === 'countdown' && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [type, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderIndicator = () => {
    switch (type) {
      case 'countdown':
        return (
          <div className={`flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-md ${className}`}>
            <Clock className="h-4 w-4 animate-pulse" />
            <span className="text-sm font-medium">
              Special offer ends in: <strong>{formatTime(timeLeft)}</strong>
            </span>
          </div>
        );
      
      case 'limited-spots':
        return (
          <div className={`flex items-center space-x-2 bg-orange-50 border border-orange-200 text-orange-700 px-3 py-2 rounded-md ${className}`}>
            <Users className="h-4 w-4" />
            <span className="text-sm font-medium">
              Only <strong>{spotsLeft} spots left</strong> this month
            </span>
          </div>
        );
      
      case 'recent-bookings':
        return (
          <div className={`flex items-center space-x-2 bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-md ${className}`}>
            <TrendingUp className="h-4 w-4" />
            <span className="text-sm font-medium">
              <strong>{recentBookings} people</strong> booked in the last 24 hours
            </span>
          </div>
        );
      
      default:
        return null;
    }
  };

  return renderIndicator();
};

export default UrgencyIndicator;
