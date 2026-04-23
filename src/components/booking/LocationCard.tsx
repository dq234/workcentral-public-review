
import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Star, Clock, Users, Wifi, Shield, Car, Phone } from 'lucide-react';
import { WorkspaceLocation } from '@/types/location';

interface LocationCardProps {
  location: WorkspaceLocation;
  onSelect: (locationId: string) => void;
  className?: string;
}

export const LocationCard: React.FC<LocationCardProps> = ({ 
  location, 
  onSelect, 
  className = '' 
}) => {
  const getAmenityIcon = (amenity: string) => {
    const amenityLower = amenity.toLowerCase();
    if (amenityLower.includes('wifi')) return <Wifi className="h-4 w-4" />;
    if (amenityLower.includes('security')) return <Shield className="h-4 w-4" />;
    if (amenityLower.includes('parking')) return <Car className="h-4 w-4" />;
    return <Users className="h-4 w-4" />;
  };

  const formatOperatingHours = () => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const todayHours = location.operating_hours[today];
    if (todayHours) {
      return `Today: ${todayHours.open} - ${todayHours.close}`;
    }
    return 'See operating hours';
  };

  return (
    <Card className={`overflow-hidden transition-all hover:shadow-lg cursor-pointer group ${className}`}>
      <div className="relative h-48 overflow-hidden">
        <img
          src={location.images[0] || '/placeholder.svg'}
          alt={location.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-4 left-4">
          {location.featured && (
            <Badge className="bg-yellow-500 text-white">Featured</Badge>
          )}
        </div>
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1">
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 text-yellow-500 fill-current" />
            <span className="text-sm font-medium">{location.rating}</span>
          </div>
        </div>
      </div>

      <CardHeader className="pb-3">
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-gray-900">{location.name}</h3>
          <div className="flex items-center text-gray-600 space-x-1">
            <MapPin className="h-4 w-4" />
            <span className="text-sm">{location.city}, {location.state}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-gray-600 text-sm line-clamp-2">{location.description}</p>

        <div className="flex items-center text-sm text-gray-500 space-x-1">
          <Clock className="h-4 w-4" />
          <span>{formatOperatingHours()}</span>
        </div>

        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-900">Key Amenities</h4>
          <div className="flex flex-wrap gap-2">
            {location.amenities.slice(0, 4).map((amenity, index) => (
              <div key={index} className="flex items-center space-x-1 bg-gray-100 rounded-full px-2 py-1">
                {getAmenityIcon(amenity)}
                <span className="text-xs">{amenity}</span>
              </div>
            ))}
            {location.amenities.length > 4 && (
              <span className="text-xs text-gray-500">
                +{location.amenities.length - 4} more
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <Users className="h-4 w-4" />
            <span>Up to {location.capacity} people</span>
          </div>
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <Phone className="h-4 w-4" />
            <span>{location.contact_phone}</span>
          </div>
        </div>

        <Button 
          onClick={() => onSelect(location.id)} 
          className="w-full bg-primary hover:bg-primary/90"
        >
          Select Location
        </Button>
      </CardContent>
    </Card>
  );
};
