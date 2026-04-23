
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';
import { ServiceCatalogItem, ServiceCatalogService } from '@/services/serviceCatalog';

interface ServicePricingCardProps {
  service: ServiceCatalogItem;
  selectedDuration?: string;
  onSelectDuration?: (duration: string) => void;
  onBookNow?: () => void;
}

const ServicePricingCard: React.FC<ServicePricingCardProps> = ({
  service,
  selectedDuration,
  onSelectDuration,
  onBookNow
}) => {
  const pricingEntries = Object.entries(service.pricing).filter(
    ([key, value]) => key !== 'currency' && typeof value === 'number'
  );

  const formatDurationLabel = (duration: string): string => {
    const labels: Record<string, string> = {
      hourly: 'Per Hour',
      daily: 'Per Day',
      weekly: 'Per Week',
      monthly: 'Per Month',
      quarterly: 'Per Quarter',
      yearly: 'Per Year',
      half_day: 'Half Day',
      full_day: 'Full Day',
      one_time: 'One Time',
      project_based: 'Project Based',
      per_person: 'Per Person',
      group_rate: 'Group Rate',
      corporate_package: 'Corporate Package'
    };
    return labels[duration] || duration.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (pricingEntries.length === 1) {
    // Single pricing option
    const [duration, price] = pricingEntries[0];
    const formattedPrice = ServiceCatalogService.formatPrice(service.pricing, duration);
    
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            {service.name}
            {service.is_featured && <Badge>Featured</Badge>}
          </CardTitle>
          <CardDescription>{service.short_description}</CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="text-center py-6">
            <div className="text-4xl font-bold text-primary mb-2">
              {formattedPrice}
            </div>
            <div className="text-sm text-muted-foreground">
              {formatDurationLabel(duration)}
            </div>
          </div>
          
          <ul className="space-y-3">
            {service.features.map((feature, index) => (
              <li key={index} className="flex items-start">
                <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                <span className="text-sm">{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
        
        <CardFooter>
          <Button className="w-full" onClick={onBookNow}>
            Book Now
          </Button>
        </CardFooter>
      </Card>
    );
  }

  // Multiple pricing options
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          {service.name}
          {service.is_featured && <Badge>Featured</Badge>}
        </CardTitle>
        <CardDescription>{service.short_description}</CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4 mb-6">
          {pricingEntries.map(([duration, price]) => {
            const isSelected = selectedDuration === duration;
            const formattedPrice = ServiceCatalogService.formatPrice(service.pricing, duration);
            
            return (
              <div
                key={duration}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  isSelected 
                    ? 'border-primary bg-primary/5' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => onSelectDuration?.(duration)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{formatDurationLabel(duration)}</div>
                    <div className="text-2xl font-bold text-primary">{formattedPrice}</div>
                  </div>
                  {isSelected && (
                    <Check className="h-6 w-6 text-primary" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        
        <ul className="space-y-3">
          {service.features.slice(0, 5).map((feature, index) => (
            <li key={index} className="flex items-start">
              <Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
          {service.features.length > 5 && (
            <li className="text-sm text-muted-foreground pl-8">
              +{service.features.length - 5} more features
            </li>
          )}
        </ul>
      </CardContent>
      
      <CardFooter>
        <Button 
          className="w-full" 
          onClick={onBookNow}
          disabled={pricingEntries.length > 1 && !selectedDuration}
        >
          {pricingEntries.length > 1 && !selectedDuration 
            ? 'Select a plan to continue' 
            : 'Book Now'
          }
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ServicePricingCard;
