import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { WorkspaceService } from '@/types/location';
import { Users, Clock, Wifi, Monitor, Coffee, Star, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface EnhancedServiceCardProps {
  service: WorkspaceService;
  onSelect: (service: WorkspaceService) => void;
  index?: number;
}

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  'wifi': <Wifi className="h-3 w-3" />,
  'projector': <Monitor className="h-3 w-3" />,
  'refreshments': <Coffee className="h-3 w-3" />,
};

const DEFAULT_IMAGES: Record<string, string> = {
  'meeting-room': 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&h=250&fit=crop',
  'training-room': 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=400&h=250&fit=crop',
  'coworking-space': 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=250&fit=crop',
  'office-suite': 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=400&h=250&fit=crop',
};

export const EnhancedServiceCard: React.FC<EnhancedServiceCardProps> = ({
  service,
  onSelect,
  index = 0
}) => {
  const imageUrl = service.images?.[0] || DEFAULT_IMAGES[service.service_type] || DEFAULT_IMAGES['meeting-room'];
  const displayAmenities = service.amenities?.slice(0, 4) || [];
  const moreAmenities = (service.amenities?.length || 0) - 4;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card 
        className="cursor-pointer group overflow-hidden hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/50"
        onClick={() => onSelect(service)}
      >
        {/* Image Section */}
        <div className="relative h-40 overflow-hidden">
          <img 
            src={imageUrl} 
            alt={service.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          {/* Rating Badge */}
          <div className="absolute top-3 right-3">
            <Badge className="bg-white/90 text-foreground gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              4.8
            </Badge>
          </div>

          {/* Capacity Badge */}
          <div className="absolute bottom-3 left-3">
            <Badge variant="secondary" className="bg-white/90 gap-1">
              <Users className="h-3 w-3" />
              Up to {service.capacity || 10} people
            </Badge>
          </div>
        </div>

        <CardContent className="p-4">
          {/* Title & Description */}
          <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">
            {service.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {service.description || 'Professional workspace solution for your business needs.'}
          </p>

          {/* Amenities */}
          {displayAmenities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {displayAmenities.map((amenity, idx) => (
                <Badge key={idx} variant="outline" className="text-xs py-0.5">
                  {amenity}
                </Badge>
              ))}
              {moreAmenities > 0 && (
                <Badge variant="outline" className="text-xs py-0.5 bg-muted">
                  +{moreAmenities} more
                </Badge>
              )}
            </div>
          )}

          {/* Pricing & CTA */}
          <div className="flex items-center justify-between pt-3 border-t">
            <div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                From
              </div>
              <div className="text-xl font-bold text-primary">
                ₦{service.hourly_rate?.toLocaleString()}<span className="text-sm font-normal text-muted-foreground">/hr</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-sm font-medium text-primary group-hover:translate-x-1 transition-transform">
              Book Now
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
