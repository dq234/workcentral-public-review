
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CoworkingSpace } from '@/types/workspace';
import { Button } from '@/components/ui/button';
import { MapPin, Users, Clock, Check } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { formatCurrency } from '@/services/workspaceService';

interface CoworkingTabContentProps {
  spaces: CoworkingSpace[];
}

const CoworkingTabContent: React.FC<CoworkingTabContentProps> = ({ spaces }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleBookingClick = (spaceId: string) => {
    if (user) {
      navigate(`/workspace-booking/coworking/${spaceId}`);
    } else {
      toast.info("Please sign in to book a coworking space");
      navigate('/auth', { state: { from: `/workspace-booking/coworking/${spaceId}` } });
    }
  };

  // Helper function to determine available booking options
  const getAvailableBookingOptions = (space: CoworkingSpace) => {
    const options = [];
    if (space.hourly_rate) options.push('Hourly');
    if (space.daily_rate) options.push('Daily');
    if (space.weekly_rate) options.push('Weekly');
    if (space.monthly_rate) options.push('Monthly');
    
    return options.join(', ');
  };

  // Helper function to get the most relevant pricing to display
  const getDisplayPricing = (space: CoworkingSpace) => {
    if (space.daily_rate) return { label: 'Daily', amount: space.daily_rate };
    if (space.hourly_rate) return { label: 'Hourly', amount: space.hourly_rate };
    if (space.weekly_rate) return { label: 'Weekly', amount: space.weekly_rate };
    if (space.monthly_rate) return { label: 'Monthly', amount: space.monthly_rate };
    return null;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {spaces.map((space) => {
        const displayPricing = getDisplayPricing(space);
        const isAvailable = space.status === 'available';
        
        return (
          <div key={space.id} className="bg-white rounded-lg overflow-hidden shadow-md flex flex-col">
            <div className="h-48 overflow-hidden relative">
              {space.images && space.images[0] ? (
                <img 
                  src={space.images[0]} 
                  alt={`${space.location_name} Coworking Space`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-200">
                  <Users className="w-16 h-16 text-gray-400" />
                </div>
              )}
              <div className={`absolute top-2 right-2 px-2 py-1 rounded text-sm text-white ${
                isAvailable ? 'bg-green-500' : space.status === 'full' ? 'bg-orange-500' : 'bg-red-500'
              }`}>
                {isAvailable ? 'Available' : space.status === 'full' ? 'Expanding' : 'Maintenance'}
              </div>
            </div>
            
            <div className="p-4 flex-grow">
              <h3 className="font-semibold text-lg mb-2">
                {space.name}
              </h3>
              
              {space.description && (
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {space.description}
                </p>
              )}
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>{space.location_name}</span>
                </div>
                
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>Available: {getAvailableBookingOptions(space)}</span>
                </div>
                
                {space.operating_hours && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>Hours: {space.operating_hours}</span>
                  </div>
                )}
              </div>

              {/* Key Amenities */}
              {space.amenities && space.amenities.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium mb-2">Key Amenities:</p>
                  <div className="grid grid-cols-1 gap-1">
                    {space.amenities.slice(0, 3).map((amenity, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        <span className="text-xs text-gray-600">{amenity}</span>
                      </div>
                    ))}
                    {space.amenities.length > 3 && (
                      <span className="text-xs text-gray-500">+{space.amenities.length - 3} more</span>
                    )}
                  </div>
                </div>
              )}
              
              <div className="mt-auto">
                {/* Display primary pricing */}
                {displayPricing && (
                  <div className="text-center p-3 bg-gray-50 rounded mb-4">
                    <div className="text-xs text-gray-500">{displayPricing.label} Rate</div>
                    <div className="text-lg font-bold text-primary">{formatCurrency(displayPricing.amount)}</div>
                  </div>
                )}
                
                <Button 
                  variant="default" 
                  className="w-full"
                  onClick={() => handleBookingClick(space.id)}
                  disabled={!isAvailable}
                >
                  {isAvailable ? 'Book This Space' : 
                   space.status === 'full' ? 'Expanding' : 'Currently Unavailable'}
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CoworkingTabContent;
