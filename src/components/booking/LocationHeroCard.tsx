import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Star, ArrowRight, ExternalLink } from 'lucide-react';
import { WorkspaceLocation } from '@/types/location';
import { ServiceCategory, SERVICE_CATEGORY_LABELS, SERVICE_CATEGORY_ICONS } from '@/hooks/useWorkspaceResources';

// Import location images
import alakaEstateImage from '@/assets/locations/alaka-estate-hub.jpg';
import ogunlanaImage from '@/assets/locations/ogunlana-hub.jpg';
import ilupejuImage from '@/assets/locations/ilupeju-hub.jpg';
import portHarcourtImage from '@/assets/locations/port-harcourt-hub.jpg';
import abujaImage from '@/assets/locations/abuja-hub.jpg';

// Location images - professional workspace photos for each hub
const LOCATION_IMAGES: Record<string, string> = {
  'alaka-estate': alakaEstateImage,
  'ogunlana': ogunlanaImage,
  'ilupeju': ilupejuImage,
  'port-harcourt': portHarcourtImage,
  'abuja': abujaImage,
  'default': alakaEstateImage
};

// Google Maps profile links for each location
const GOOGLE_MAPS_LINKS: Record<string, string> = {
  'alaka-estate': 'https://maps.app.goo.gl/fEB1XDfVcLuUizFw9',
  'ogunlana': 'https://maps.app.goo.gl/r8RKCcXjZKq6FAtx7',
  'ilupeju': 'https://maps.app.goo.gl/HV1CLuM81MokUnVx6',
};

// Location descriptions for each hub
const LOCATION_DESCRIPTIONS: Record<string, string> = {
  'alaka-estate': 'Our flagship hub in Surulere featuring modern meeting rooms, training facilities, and premium coworking spaces.',
  'ogunlana': 'A vibrant workspace in the heart of Surulere with excellent accessibility and full-service amenities.',
  'ilupeju': 'Strategic location in Lagos commercial hub, ideal for businesses seeking professional workspace solutions.',
  'default': 'Premium workspace with modern amenities and professional environment.'
};

interface LocationHeroCardProps {
  location: WorkspaceLocation;
  categories: ServiceCategory[];
  hasServices: boolean;
  onSelect: () => void;
  showGoogleLink?: boolean;
}

export const LocationHeroCard: React.FC<LocationHeroCardProps> = ({
  location,
  categories,
  hasServices,
  onSelect,
  showGoogleLink = false
}) => {
  // Determine location key for image/link lookup
  const getLocationKey = (loc: WorkspaceLocation): string => {
    const name = loc.name.toLowerCase();
    if (name.includes('alaka')) return 'alaka-estate';
    if (name.includes('ogunlana')) return 'ogunlana';
    if (name.includes('ilupeju')) return 'ilupeju';
    if (name.includes('port harcourt') || name.includes('ph')) return 'port-harcourt';
    if (name.includes('abuja')) return 'abuja';
    return 'default';
  };

  const locationKey = getLocationKey(location);
  const heroImage = location.images?.[0] || LOCATION_IMAGES[locationKey] || LOCATION_IMAGES['default'];
  const googleMapsLink = GOOGLE_MAPS_LINKS[locationKey];
  const description = LOCATION_DESCRIPTIONS[locationKey] || LOCATION_DESCRIPTIONS['default'];
  const rating = location.rating || 4.8;

  return (
    <Card 
      className={`overflow-hidden cursor-pointer transition-all border-2 group ${
        hasServices 
          ? 'hover:shadow-xl hover:border-primary/50' 
          : 'opacity-60 cursor-not-allowed'
      }`}
      onClick={() => hasServices && onSelect()}
    >
      {/* Hero Image Section */}
      <div className="relative h-48 overflow-hidden">
        <img 
          src={heroImage}
          alt={`${location.name} workspace`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        
        {/* Rating Badge */}
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
          <span className="text-sm font-semibold text-gray-900">{rating.toFixed(1)}</span>
        </div>
        
        {/* Location Name Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-center gap-2 text-white">
            <MapPin className="h-4 w-4 text-white/90" />
            <h3 className="font-bold text-lg">{location.name}</h3>
          </div>
          <p className="text-white/80 text-sm mt-1">{location.address}</p>
        </div>
      </div>
      
      <CardContent className="p-4">
        {/* Description */}
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {description}
        </p>
        
        {/* Service Categories */}
        {hasServices ? (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {categories.slice(0, 4).map(cat => (
              <Badge key={cat} variant="secondary" className="text-xs">
                {SERVICE_CATEGORY_ICONS[cat]} {SERVICE_CATEGORY_LABELS[cat]}
              </Badge>
            ))}
            {categories.length > 4 && (
              <Badge variant="outline" className="text-xs">
                +{categories.length - 4} more
              </Badge>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic mb-4">Expanding</p>
        )}
        
        {/* Actions Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-primary font-medium">
            <span>{categories.length} service{categories.length !== 1 ? 's' : ''}</span>
            {hasServices && <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />}
          </div>
          
          {/* Google Maps Link */}
          {showGoogleLink && googleMapsLink && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground hover:text-primary"
              onClick={(e) => {
                e.stopPropagation();
                window.open(googleMapsLink, '_blank');
              }}
            >
              <ExternalLink className="h-3.5 w-3.5 mr-1" />
              View on Maps
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
