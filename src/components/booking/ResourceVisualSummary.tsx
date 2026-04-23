import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Star, 
  Users, 
  Clock, 
  MapPin,
  Check,
  Shield,
  Zap,
  RefreshCw,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { WorkspaceResource, SERVICE_CATEGORY_LABELS, ServiceCategory } from '@/hooks/useWorkspaceResources';
import { WorkspaceLocation } from '@/types/location';
import { SelectedAddon, DurationInfo } from './ResourceBookingWizard';
import { getAmenityIcon, DEFAULT_RESOURCE_IMAGES } from '@/lib/amenityIcons';
import { useIsMobile } from '@/hooks/use-mobile';

interface ResourceVisualSummaryProps {
  location: WorkspaceLocation;
  resource: WorkspaceResource;
  addons: SelectedAddon[];
  attendees: number;
  durationInfo: DurationInfo;
}

export const ResourceVisualSummary: React.FC<ResourceVisualSummaryProps> = ({
  location,
  resource,
  addons,
  attendees,
  durationInfo
}) => {
  const isMobile = useIsMobile();
  const [expanded, setExpanded] = useState(!isMobile);
  const imageUrl = resource.image_url || DEFAULT_RESOURCE_IMAGES[resource.service_category] || DEFAULT_RESOURCE_IMAGES['meeting-room'];
  
  const rating = 4.5 + (resource.name.length % 5) * 0.1;
  
  const getDurationLabel = () => {
    const typeLabels: Record<string, string> = {
      'hourly': 'hr',
      'daily': 'day',
      'monthly': 'mo',
      'quarterly': '3mo',
      'yearly': 'yr'
    };
    return `${durationInfo.value} ${typeLabels[durationInfo.type] || durationInfo.type}`;
  };

  const displayAmenities = resource.amenities?.slice(0, 5) || [];

  return (
    <Card className="overflow-hidden border-2 border-primary/20">
      {/* Compact Header — always visible */}
      <button
        type="button"
        className="w-full text-left"
        onClick={() => isMobile && setExpanded(!expanded)}
      >
        <div className="relative flex items-center gap-3 p-3">
          {/* Thumbnail */}
          <div className="relative h-14 w-20 flex-shrink-0 rounded-md overflow-hidden">
            <img 
              src={imageUrl} 
              alt={resource.name}
              className="w-full h-full object-cover"
            />
            <Badge className="absolute top-0.5 right-0.5 bg-white/90 text-foreground text-[10px] px-1 py-0 h-4 flex items-center gap-0.5">
              <Star className="h-2.5 w-2.5 fill-primary text-primary" />
              {rating.toFixed(1)}
            </Badge>
          </div>

          {/* Title + location + quick stats */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm truncate">{resource.name}</h3>
            <div className="flex items-center gap-1 text-muted-foreground text-xs">
              <MapPin className="h-3 w-3 flex-shrink-0" />
              <span className="truncate">{location.name}</span>
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Users className="h-3 w-3" />{attendees}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{getDurationLabel()}</span>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                {SERVICE_CATEGORY_LABELS[resource.service_category as ServiceCategory]}
              </Badge>
            </div>
          </div>

          {/* Mobile expand toggle */}
          {isMobile && (
            <div className="flex-shrink-0 text-muted-foreground">
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </div>
          )}
        </div>
      </button>

      {/* Expandable details */}
      {expanded && (
        <CardContent className="px-4 pb-4 pt-0 space-y-3 border-t">
          {/* Amenities */}
          {displayAmenities.length > 0 && (
            <div className="pt-3">
              <h4 className="text-xs font-semibold mb-1.5">Included</h4>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {displayAmenities.map((amenity, idx) => {
                  const IconComponent = getAmenityIcon(amenity);
                  return (
                    <div key={idx} className="flex items-center gap-1.5 text-xs">
                      <Check className="h-3 w-3 text-green-600 flex-shrink-0" />
                      <IconComponent className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      <span className="text-muted-foreground">{amenity}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          
          {/* Selected Add-ons */}
          {addons.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold mb-1.5">Your Add-ons</h4>
              <div className="space-y-1">
                {addons.map(({ addon }) => (
                  <div key={addon.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-primary flex-shrink-0" />
                      <span>{addon.name}</span>
                    </div>
                    <span className="text-muted-foreground">₦{addon.price.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Trust Indicators */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2 border-t text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1"><RefreshCw className="h-3 w-3 text-green-600" />Free cancellation 24hrs</span>
            <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-primary" />Instant confirmation</span>
            <span className="flex items-center gap-1"><Shield className="h-3 w-3 text-green-600" />Secure payment</span>
          </div>
        </CardContent>
      )}
    </Card>
  );
};
