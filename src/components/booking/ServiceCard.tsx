
import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Clock, Star, Wifi, Monitor, Coffee } from 'lucide-react';
import { WorkspaceService } from '@/types/location';

interface ServiceCardProps {
  service: WorkspaceService;
  onSelect: (serviceId: string) => void;
  isSelected?: boolean;
  className?: string;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  onSelect,
  isSelected = false,
  className = ''
}) => {
  const getEquipmentIcon = (equipment: string) => {
    const equipmentLower = equipment.toLowerCase();
    if (equipmentLower.includes('tv') || equipmentLower.includes('screen')) return <Monitor className="h-4 w-4" />;
    if (equipmentLower.includes('wifi')) return <Wifi className="h-4 w-4" />;
    if (equipmentLower.includes('coffee')) return <Coffee className="h-4 w-4" />;
    return <Monitor className="h-4 w-4" />;
  };

  const getPrimaryRate = () => {
    if (service.hourly_rate) return { amount: service.hourly_rate, unit: 'hour' };
    if (service.daily_rate) return { amount: service.daily_rate, unit: 'day' };
    if (service.weekly_rate) return { amount: service.weekly_rate, unit: 'week' };
    if (service.monthly_rate) return { amount: service.monthly_rate, unit: 'month' };
    return { amount: 0, unit: 'hour' };
  };

  const primaryRate = getPrimaryRate();

  return (
    <Card className={`overflow-hidden transition-all hover:shadow-lg ${
      isSelected ? 'ring-2 ring-primary shadow-md' : ''
    } ${className}`}>
      <div className="relative h-40 overflow-hidden">
        <img
          src={service.images[0] || '/placeholder.svg'}
          alt={service.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3">
          <Badge className="bg-green-500 text-white">Available</Badge>
        </div>
      </div>

      <CardHeader className="pb-3">
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-gray-900">{service.name}</h3>
          <p className="text-sm text-gray-600 line-clamp-2">{service.description}</p>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          {service.capacity && (
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              <Users className="h-4 w-4" />
              <span>Up to {service.capacity} people</span>
            </div>
          )}
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 text-yellow-500 fill-current" />
            <span className="text-sm font-medium">4.8</span>
          </div>
        </div>

        {service.amenities.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-900">Amenities</h4>
            <div className="flex flex-wrap gap-1">
              {service.amenities.slice(0, 3).map((amenity, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {amenity}
                </Badge>
              ))}
              {service.amenities.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{service.amenities.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {service.equipment.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-900">Equipment</h4>
            <div className="flex flex-wrap gap-2">
              {service.equipment.slice(0, 2).map((equipment, index) => (
                <div key={index} className="flex items-center space-x-1 text-xs text-gray-600">
                  {getEquipmentIcon(equipment)}
                  <span>{equipment}</span>
                </div>
              ))}
              {service.equipment.length > 2 && (
                <span className="text-xs text-gray-500">
                  +{service.equipment.length - 2} more
                </span>
              )}
            </div>
          </div>
        )}

        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-2xl font-bold text-gray-900">
                ₦{primaryRate.amount.toLocaleString()}
              </span>
              <span className="text-sm text-gray-500">/{primaryRate.unit}</span>
            </div>
            <div className="flex items-center space-x-1 text-sm text-gray-500">
              <Clock className="h-4 w-4" />
              <span>Available now</span>
            </div>
          </div>

          <Button
            onClick={() => onSelect(service.id)}
            className={`w-full ${isSelected ? 'bg-primary' : ''}`}
            variant={isSelected ? 'default' : 'outline'}
          >
            {isSelected ? 'Selected' : 'Select Service'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
