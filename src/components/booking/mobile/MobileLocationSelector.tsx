
import React, { useEffect } from 'react';
import { useWorkspaceData } from '@/hooks/useWorkspaceData';
import { WorkspaceLocation } from '@/types/location';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Clock } from 'lucide-react';

interface MobileLocationSelectorProps {
  onLocationSelect: (location: WorkspaceLocation) => void;
}

export const MobileLocationSelector: React.FC<MobileLocationSelectorProps> = ({
  onLocationSelect
}) => {
  const { locations, loading, error, fetchLocations } = useWorkspaceData();

  useEffect(() => {
    fetchLocations();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive mb-4">Error loading locations: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-2">Select Location</h1>
        <p className="text-muted-foreground">Choose where you'd like to book</p>
      </div>

      <div className="space-y-3">
        {locations.map((location) => (
          <Card 
            key={location.id} 
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => onLocationSelect(location)}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{location.name}</h3>
                  {location.address && (
                    <p className="text-sm text-muted-foreground mb-2">{location.address}</p>
                  )}
                  {location.hours && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{location.hours}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {locations.length === 0 && !loading && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No locations available</p>
        </div>
      )}
    </div>
  );
};
