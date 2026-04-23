import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  ArrowRight, 
  Star, 
  CheckCircle2, 
  Calendar, 
  Wrench,
  Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { WorkspaceResource } from '@/hooks/useWorkspaceResources';
import { getAmenityIcon, DEFAULT_RESOURCE_IMAGES } from '@/lib/amenityIcons';
import { normalizeGallery } from '@/types/media';
import RoomGalleryPreview from '@/components/workspace/RoomGalleryPreview';
import RoomGalleryViewer from '@/components/workspace/RoomGalleryViewer';

interface EnhancedResourceCardProps {
  resource: WorkspaceResource;
  onSelect: (resource: WorkspaceResource) => void;
  index?: number;
  availability: { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' };
  bookable: boolean;
  locationName?: string;
}

export const EnhancedResourceCard: React.FC<EnhancedResourceCardProps> = ({
  resource,
  onSelect,
  index = 0,
  availability,
  bookable,
  locationName = ''
}) => {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const imageUrl = resource.image_url || DEFAULT_RESOURCE_IMAGES[resource.service_category] || DEFAULT_RESOURCE_IMAGES['meeting-room'];
  
  // Check if resource has a rich gallery
  const gallery = resource.gallery ? normalizeGallery(resource.gallery) : null;
  const hasGallery = gallery && gallery.items.length > 1;
  
  // Generate a consistent rating for display (can be replaced with real rating from DB)
  const rating = 4.5 + (resource.name.length % 5) * 0.1;
  
  // Get primary rate for display — service-category-aware precedence
  const getPrimaryRate = () => {
    if (resource.service_category === 'private-office') {
      if (resource.monthly_rate) return { rate: resource.monthly_rate, label: '/mo' };
      if (resource.daily_rate) return { rate: resource.daily_rate, label: '/day' };
      if (resource.hourly_rate) return { rate: resource.hourly_rate, label: '/hr' };
    } else {
      if (resource.hourly_rate) return { rate: resource.hourly_rate, label: '/hr' };
      if (resource.daily_rate) return { rate: resource.daily_rate, label: '/day' };
      if (resource.monthly_rate) return { rate: resource.monthly_rate, label: '/mo' };
    }
    return null;
  };
  
  const primaryRate = getPrimaryRate();
  const displayAmenities = resource.amenities?.slice(0, 4) || [];
  const remainingAmenities = (resource.amenities?.length || 0) - 4;

  // Build room object for the gallery viewer
  const roomForViewer = {
    id: resource.id,
    room_name: resource.name,
    location_name: locationName,
    capacity: resource.capacity_max,
    images: resource.image_url ? [resource.image_url] : [],
    features: resource.amenities?.slice(0, 4) || [],
    amenities: resource.amenities || [],
    room_type: resource.service_category === 'training-room' ? 'training' : 'meeting',
    description: resource.description || undefined,
    gallery: gallery || undefined,
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
      >
        <Card 
          className={`group overflow-hidden transition-all duration-300 border-2 ${
            bookable
              ? 'cursor-pointer hover:shadow-xl hover:border-primary/50 hover:-translate-y-1'
              : 'opacity-70 cursor-not-allowed'
          }`}
          onClick={() => bookable && onSelect(resource)}
        >
          {/* Image / Gallery Section */}
          <div className="relative h-48 overflow-hidden">
            {hasGallery ? (
              <RoomGalleryPreview
                images={gallery.items.filter(i => i.type === 'image').map(i => i.url)}
                roomName={resource.name}
                gallery={gallery}
                onViewGallery={() => setGalleryOpen(true)}
                className="h-full w-full rounded-none"
              />
            ) : (
              <>
                <img 
                  src={imageUrl} 
                  alt={resource.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </>
            )}
            
            {/* Rating Badge - Top Right */}
            {!hasGallery && (
              <div className="absolute top-3 right-3">
                <Badge className="bg-white/90 text-foreground backdrop-blur-sm flex items-center gap-1 px-2 py-1">
                  <Star className="h-3 w-3 fill-primary text-primary" />
                  <span className="font-semibold text-sm">{rating.toFixed(1)}</span>
                </Badge>
              </div>
            )}
            
            {/* Capacity Badge - Bottom Left */}
            {!hasGallery && (
              <div className="absolute bottom-3 left-3">
                <Badge className="bg-black/70 text-white backdrop-blur-sm flex items-center gap-1.5 px-2.5 py-1">
                  <Users className="h-3.5 w-3.5" />
                  <span className="text-sm">Up to {resource.capacity_max}</span>
                </Badge>
              </div>
            )}
            
            {/* Status Badge - Bottom Right */}
            {!hasGallery && (
              <div className="absolute bottom-3 right-3">
                <Badge 
                  variant={availability.variant}
                  className="backdrop-blur-sm flex items-center gap-1 text-xs"
                >
                  {resource.status === 'available' && <CheckCircle2 className="h-3 w-3" />}
                  {resource.status === 'booked' && <Calendar className="h-3 w-3" />}
                  {resource.status === 'maintenance' && <Wrench className="h-3 w-3" />}
                  {availability.text}
                </Badge>
              </div>
            )}
          </div>
          
          <CardContent className="p-4">
            {/* Capacity & Status row for gallery cards */}
            {hasGallery && (
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-muted text-muted-foreground flex items-center gap-1 px-2 py-0.5">
                  <Users className="h-3 w-3" />
                  <span className="text-xs">Up to {resource.capacity_max}</span>
                </Badge>
                <Badge 
                  variant={availability.variant}
                  className="flex items-center gap-1 text-xs"
                >
                  {resource.status === 'available' && <CheckCircle2 className="h-3 w-3" />}
                  {availability.text}
                </Badge>
              </div>
            )}

            {/* Title */}
            <h3 className="text-lg font-bold mb-1 group-hover:text-primary transition-colors">
              {resource.name}
            </h3>
            
            {/* Description */}
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {resource.description || `Premium ${resource.service_category.replace('-', ' ')} space for your needs`}
            </p>
            
            {/* Amenities */}
            {displayAmenities.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {displayAmenities.map((amenity, idx) => {
                  const IconComponent = getAmenityIcon(amenity);
                  return (
                    <div 
                      key={idx}
                      className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/50 rounded-full px-2 py-1"
                    >
                      <IconComponent className="h-3 w-3" />
                      <span>{amenity}</span>
                    </div>
                  );
                })}
                {remainingAmenities > 0 && (
                  <div className="text-xs text-muted-foreground bg-muted/50 rounded-full px-2 py-1">
                    +{remainingAmenities} more
                  </div>
                )}
              </div>
            )}
            
            {/* Pricing & CTA */}
            <div className="flex items-center justify-between pt-2 border-t">
              <div>
                {primaryRate ? (
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-bold text-primary">
                      ₦{primaryRate.rate.toLocaleString()}
                    </span>
                    <span className="text-sm text-muted-foreground">{primaryRate.label}</span>
                  </div>
                ) : (
                  <span className="text-muted-foreground">Contact for pricing</span>
                )}
              </div>
              
              <Button 
                size="sm" 
                disabled={!bookable}
                className="group/btn"
              >
                Book Now
                <ArrowRight className="h-4 w-4 ml-1 transition-transform group-hover/btn:translate-x-1" />
              </Button>
            </div>
            
            {/* Pre-book info for booked resources */}
            {resource.status === 'booked' && resource.current_booking_end && bookable && (
              <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Pre-book for after {new Date(resource.current_booking_end).toLocaleDateString()}
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Full Gallery Viewer Dialog */}
      {hasGallery && (
        <RoomGalleryViewer
          isOpen={galleryOpen}
          onClose={() => setGalleryOpen(false)}
          room={roomForViewer}
        />
      )}
    </>
  );
};
