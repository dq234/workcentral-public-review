
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, CheckCircle, MapPin, Users, Clock } from 'lucide-react';
import { ServiceCatalogItem, ServiceCatalogService } from '@/services/serviceCatalog';

interface DynamicServiceCardProps {
  service: ServiceCatalogItem;
  showLocation?: boolean;
  showCapacity?: boolean;
  variant?: 'default' | 'compact' | 'detailed';
}

const DynamicServiceCard: React.FC<DynamicServiceCardProps> = ({ 
  service, 
  showLocation = true, 
  showCapacity = true,
  variant = 'default'
}) => {
  const getServiceLink = () => {
    switch (service.category) {
      case 'virtual-office':
        return '/services/virtual-office';
      case 'physical-workspace':
        return service.service_type === 'meeting-room' 
          ? '/services/meeting-rooms' 
          : '/services/physical-office';
      case 'business-setup':
        return '/services/business-setup';
      case 'recruitment':
        return '/services/recruitment';
      case 'training':
        return '/services/training';
      default:
        return '/book';
    }
  };

  const getBookingLink = () => {
    const typeMap: Record<string, string> = {
      'virtual-office': 'virtual-office',
      'private-office': 'physical-office',
      'coworking-space': 'physical-office',
      'meeting-room': 'meeting-room',
      'business_registration': 'business-setup',
      'executive_search': 'recruitment',
      'professional_development': 'training'
    };
    
    const bookingType = typeMap[service.service_type] || service.category;
    return `/book?type=${bookingType}`;
  };

  const displayPrice = ServiceCatalogService.formatPrice(
    service.pricing, 
    service.duration_options[0]
  );

  if (variant === 'compact') {
    return (
      <Card className="transition-all hover:shadow-lg hover:-translate-y-1 duration-300">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg">{service.name}</CardTitle>
              <CardDescription className="text-sm">{service.short_description}</CardDescription>
            </div>
            {service.is_featured && (
              <Badge variant="secondary" className="ml-2">Featured</Badge>
            )}
          </div>
        </CardHeader>
        <CardFooter className="pt-0">
          <div className="flex items-center justify-between w-full">
            <span className="font-semibold text-primary">{displayPrice}</span>
            <Button asChild size="sm">
              <Link to={getBookingLink()}>
                Book Now <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="transition-all hover:shadow-lg hover:-translate-y-1 duration-300 h-full flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {service.name}
              {service.is_featured && <Badge variant="secondary">Featured</Badge>}
            </CardTitle>
            <CardDescription>{service.short_description}</CardDescription>
          </div>
        </div>
        
        {(showLocation && service.location_name) || (showCapacity && service.capacity) ? (
          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
            {showLocation && service.location_name && (
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>{service.location_name}</span>
              </div>
            )}
            {showCapacity && service.capacity && (
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>Up to {service.capacity}</span>
              </div>
            )}
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="flex-grow">
        {variant === 'detailed' && service.description && (
          <p className="text-muted-foreground mb-4">{service.description}</p>
        )}
        
        <div className="space-y-2">
          <span className="font-medium text-sm">Key Features:</span>
          <ul className="space-y-1">
            {service.features.slice(0, variant === 'detailed' ? 6 : 4).map((feature, index) => (
              <li key={index} className="flex items-start text-sm">
                <CheckCircle className="h-4 w-4 text-primary mr-2 mt-0.5 shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
            {service.features.length > (variant === 'detailed' ? 6 : 4) && (
              <li className="text-sm text-muted-foreground">
                +{service.features.length - (variant === 'detailed' ? 6 : 4)} more features
              </li>
            )}
          </ul>
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between">
        <div>
          <span className="text-sm text-muted-foreground">Starting from</span>
          <div className="font-bold text-lg text-primary">{displayPrice}</div>
          {service.duration_options[0] && (
            <span className="text-xs text-muted-foreground">
              per {service.duration_options[0]}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to={getServiceLink()}>
              Learn More
            </Link>
          </Button>
          <Button asChild>
            <Link to={getBookingLink()}>
              Book Now <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default DynamicServiceCard;
