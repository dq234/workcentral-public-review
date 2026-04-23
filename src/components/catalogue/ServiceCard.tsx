import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MapPin, 
  Users, 
  Star, 
  Wifi, 
  Coffee, 
  Car, 
  Monitor,
  ArrowRight,
  MessageSquare
} from 'lucide-react';
import { Room } from '@/types/catalogue';
import { ShareResourceActions } from '@/components/booking/ShareResourceActions';

interface ServiceCardProps {
  room: Room;
  showLocation?: boolean;
  compact?: boolean;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ 
  room, 
  showLocation = true, 
  compact = false 
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getLowestPrice = () => {
    if (!room.pricing || room.pricing.length === 0) return null;
    
    const activePrices = room.pricing.filter(p => p.is_active);
    if (activePrices.length === 0) return null;
    
    const lowestPrice = Math.min(...activePrices.map(p => p.price_ngn));
    const lowestPriceItem = activePrices.find(p => p.price_ngn === lowestPrice);
    
    return {
      price: lowestPrice,
      unit: lowestPriceItem?.unit || 'hour'
    };
  };

  const priceInfo = getLowestPrice();
  
  const amenityIcons: Record<string, React.ComponentType<any>> = {
    'WiFi': Wifi,
    'Coffee': Coffee,
    'Parking': Car,
    'Projector': Monitor,
    'A/V Equipment': Monitor,
  };

  const getAmenityIcon = (amenity: string) => {
    const IconComponent = amenityIcons[amenity] || Wifi;
    return <IconComponent className="h-4 w-4" />;
  };

  const imageUrl = room.gallery?.[0] || room.location?.hero_image_url || '/placeholder.svg';

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/20 overflow-hidden">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img 
          src={imageUrl} 
          alt={room.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <Badge 
            variant={room.is_bookable ? "default" : "secondary"}
            className={room.is_bookable ? "bg-green-500 hover:bg-green-600" : ""}
          >
            {room.is_bookable ? 'Available' : 'Expanding'}
          </Badge>
        </div>
        {/* Price Badge */}
        {priceInfo && (
          <div className="absolute top-3 right-3 bg-background/95 backdrop-blur-sm px-3 py-1 rounded-lg">
            <div className="text-lg font-bold">From {formatPrice(priceInfo.price)}</div>
            <div className="text-xs text-muted-foreground">per {priceInfo.unit}</div>
          </div>
        )}
      </div>

      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-1 group-hover:text-primary transition-colors">
              {room.name}
            </h3>
            {showLocation && room.location && (
              <div className="flex items-center text-sm text-muted-foreground mb-2">
                <MapPin className="h-4 w-4 mr-1" />
                {room.location.name}
              </div>
            )}
          </div>
          <div className="flex items-center">
            <Star className="h-4 w-4 text-yellow-400 mr-1" />
            <span className="text-sm font-medium">4.8</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Capacity */}
        <div className="flex items-center text-sm text-muted-foreground mb-4">
          <Users className="h-4 w-4 mr-2" />
          <span>
            {room.capacity_min === room.capacity_max 
              ? `${room.capacity_max} people`
              : `${room.capacity_min}-${room.capacity_max} people`
            }
          </span>
        </div>

        {/* Features/Amenities */}
        {room.features && room.features.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-2">
              {room.features.slice(0, 4).map((feature, index) => (
                <div key={index} className="flex items-center text-xs bg-muted px-2 py-1 rounded">
                  {getAmenityIcon(feature)}
                  <span className="ml-1">{feature}</span>
                </div>
              ))}
              {room.features.length > 4 && (
                <div className="text-xs text-muted-foreground">
                  +{room.features.length - 4} more
                </div>
              )}
            </div>
          </div>
        )}

        {/* Service Category */}
        <div className="mb-4">
          <Badge variant="outline" className="text-xs">
            {room.service?.name || 'Workspace'}
          </Badge>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Button 
              asChild 
              className="flex-1"
              disabled={!room.is_bookable}
            >
              <Link to={`/spaces/${room.service?.category}/${room.location?.slug}/${room.id}`}>
                View Details <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              disabled={!room.is_bookable}
              asChild
            >
              <Link to={`/book?room=${room.id}`}>
                Book Now
              </Link>
            </Button>
          </div>
          
          {/* Request Quote */}
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="text-xs"
          >
            <Link
              to={`/contact?subject=${encodeURIComponent(`Enquiry: ${room.name}`)}&message=${encodeURIComponent(`I would like to enquire about "${room.name}" (${room.capacity_min === room.capacity_max ? room.capacity_max : `${room.capacity_min}-${room.capacity_max}`} people) at ${room.location?.name || 'your location'}.\n\nPlease provide availability and pricing details.`)}`}
            >
              <MessageSquare className="mr-1 h-3 w-3" />
              Request Quote
            </Link>
          </Button>
          
          {/* Share Actions */}
          <ShareResourceActions
            resource={{
              id: room.id,
              name: room.name,
              location_id: room.location?.slug
            }}
            location={{
              name: room.location?.name,
              slug: room.location?.slug
            }}
            variant="compact"
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceCard;