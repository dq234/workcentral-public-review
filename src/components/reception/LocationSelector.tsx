
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Clock, Phone, Mail } from 'lucide-react';
import { getAvailableLocations, getLocationById } from '@/data/locations';
import type { LocationHub } from '@/data/locations';

interface LocationSelectorProps {
  selectedLocationId: string | null;
  onLocationChange: (locationId: string) => void;
  showDetails?: boolean;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  selectedLocationId,
  onLocationChange,
  showDetails = true
}) => {
  const availableLocations = getAvailableLocations();
  
  // Look up selected location by workspaceLocationId (UUID) for display
  const selectedLocation = selectedLocationId 
    ? availableLocations.find(loc => loc.workspaceLocationId === selectedLocationId) || getLocationById(selectedLocationId)
    : null;

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Location
        </label>
        <Select value={selectedLocationId || ""} onValueChange={onLocationChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Choose your location" />
          </SelectTrigger>
          <SelectContent>
            {availableLocations.filter(loc => loc.workspaceLocationId).map((location) => (
              <SelectItem key={location.workspaceLocationId} value={location.workspaceLocationId}>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4" />
                  <span>{location.name} - {location.city}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showDetails && selectedLocation && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-blue-900 mb-3">{selectedLocation.name}</h3>
            <div className="space-y-2 text-sm text-blue-800">
              <div className="flex items-start space-x-2">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>{selectedLocation.address}</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 flex-shrink-0" />
                <span>{selectedLocation.operatingHours}</span>
              </div>

              {selectedLocation.contactInfo && (
                <>
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 flex-shrink-0" />
                    <span>{selectedLocation.contactInfo.phone}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 flex-shrink-0" />
                    <span>{selectedLocation.contactInfo.email}</span>
                  </div>
                </>
              )}

              {selectedLocation.amenities && selectedLocation.amenities.length > 0 && (
                <div className="mt-3">
                  <div className="text-xs font-medium text-blue-700 mb-2">Available Amenities:</div>
                  <div className="flex flex-wrap gap-1">
                    {selectedLocation.amenities.map((amenity, index) => (
                      <span
                        key={index}
                        className="inline-block bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
