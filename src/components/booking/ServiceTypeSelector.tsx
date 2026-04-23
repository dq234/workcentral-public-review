
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, GraduationCap, Briefcase } from 'lucide-react';
import { WorkspaceService } from '@/types/location';

interface ServiceTypeSelectorProps {
  services: WorkspaceService[];
  selectedType?: string;
  onTypeSelect: (serviceType: string) => void;
}

const SERVICE_TYPE_CONFIG = {
  'meeting-room': {
    title: 'Meeting Rooms',
    description: 'Professional spaces for team meetings and client presentations',
    icon: Building2,
    color: 'bg-blue-500'
  },
  'training-room': {
    title: 'Training Rooms',
    description: 'Large spaces perfect for workshops, seminars, and training sessions',
    icon: GraduationCap,
    color: 'bg-green-500'
  },
  'coworking-space': {
    title: 'Shared Spaces',
    description: 'Flexible workspaces for individuals and small teams',
    icon: Users,
    color: 'bg-purple-500'
  },
  'office-suite': {
    title: 'Private Offices',
    description: 'Fully furnished private offices for established businesses',
    icon: Briefcase,
    color: 'bg-orange-500'
  }
};

export const ServiceTypeSelector: React.FC<ServiceTypeSelectorProps> = ({
  services,
  selectedType,
  onTypeSelect
}) => {
  // Group services by type and count them
  const servicesByType = services.reduce((acc, service) => {
    if (!acc[service.service_type]) {
      acc[service.service_type] = [];
    }
    acc[service.service_type].push(service);
    return acc;
  }, {} as Record<string, WorkspaceService[]>);

  // Get available service types
  const availableTypes = Object.keys(servicesByType);

  if (availableTypes.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No services available at this location.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {availableTypes.map((serviceType) => {
        const config = SERVICE_TYPE_CONFIG[serviceType as keyof typeof SERVICE_TYPE_CONFIG];
        const serviceCount = servicesByType[serviceType].length;
        const isSelected = selectedType === serviceType;
        const Icon = config.icon;

        // Get price range for this service type
        const services_of_type = servicesByType[serviceType];
        const minPrice = Math.min(...services_of_type.map(s => s.hourly_rate || s.daily_rate || 0));
        const maxPrice = Math.max(...services_of_type.map(s => s.hourly_rate || s.daily_rate || 0));

        return (
          <Card
            key={serviceType}
            className={`cursor-pointer transition-all hover:shadow-md ${
              isSelected ? 'ring-2 ring-primary shadow-md' : ''
            }`}
            onClick={() => onTypeSelect(serviceType)}
          >
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className={`${config.color} p-3 rounded-lg text-white`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">{config.title}</h3>
                    <Badge variant="secondary">{serviceCount} available</Badge>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {config.description}
                  </p>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-medium text-primary">
                      From ₦{minPrice?.toLocaleString()}/hr
                    </span>
                    {maxPrice > minPrice && (
                      <span className="text-xs text-gray-500">
                        Up to ₦{maxPrice?.toLocaleString()}/hr
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
