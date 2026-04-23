
import React, { useEffect } from 'react';
import { useWorkspaceData } from '@/hooks/useWorkspaceData';
import { WorkspaceService } from '@/types/location';
import { Card, CardContent } from '@/components/ui/card';
import { Clock, DollarSign } from 'lucide-react';

interface MobileServiceSelectorProps {
  locationId: string;
  onServiceSelect: (service: WorkspaceService) => void;
  onBack: () => void;
}

export const MobileServiceSelector: React.FC<MobileServiceSelectorProps> = ({
  locationId,
  onServiceSelect,
  onBack
}) => {
  const { services, loading, error, fetchServices } = useWorkspaceData();

  useEffect(() => {
    fetchServices(locationId);
  }, [locationId]);

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive mb-4">Error loading services: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-2">Select Service</h1>
        <p className="text-muted-foreground">Choose the service you need</p>
      </div>

      <div className="space-y-3">
        {services.map((service) => (
          <Card 
            key={service.id} 
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => onServiceSelect(service)}
          >
            <CardContent className="p-4">
              <div className="space-y-2">
                <h3 className="font-semibold">{service.name}</h3>
                {service.description && (
                  <p className="text-sm text-muted-foreground">{service.description}</p>
                )}
                <div className="flex items-center justify-between text-sm">
                  {service.duration && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{service.duration} min</span>
                    </div>
                  )}
                  {service.price && (
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      <span>${service.price}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {services.length === 0 && !loading && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No services available for this location</p>
        </div>
      )}
    </div>
  );
};
