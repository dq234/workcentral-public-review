import React from 'react';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { MapPin } from 'lucide-react';
import { Location } from '@/types/catalogue';

interface LocationFilterProps {
  locations: Location[];
  selectedLocation: string;
  onLocationChange: (locationId: string) => void;
}

const LocationFilter: React.FC<LocationFilterProps> = ({
  locations,
  selectedLocation,
  onLocationChange
}) => {
  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Location</Label>
      <RadioGroup
        value={selectedLocation}
        onValueChange={onLocationChange}
        className="space-y-2"
      >
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="" id="all-locations" />
          <Label htmlFor="all-locations" className="cursor-pointer">
            All Locations
          </Label>
        </div>
        
        {locations.map((location) => (
          <div key={location.id} className="flex items-center space-x-2">
            <RadioGroupItem value={location.id} id={location.id} />
            <Label htmlFor={location.id} className="cursor-pointer flex-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                  <span>{location.name}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {location.city}
                </Badge>
              </div>
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
};

export default LocationFilter;