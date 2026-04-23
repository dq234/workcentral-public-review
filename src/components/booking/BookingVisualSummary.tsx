import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { WorkspaceLocation, WorkspaceService } from '@/types/location';
import { BookingAddon } from './LocationFirstBookingWizard';
import { MapPin, Users, Clock, Star, Check, Wifi, Monitor, Coffee, Building2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface BookingVisualSummaryProps {
  location: WorkspaceLocation;
  service: WorkspaceService;
  addons?: BookingAddon[];
  duration?: number;
  attendees?: number;
}

const DEFAULT_IMAGES: Record<string, string> = {
  'meeting-room': 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&h=250&fit=crop',
  'training-room': 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=400&h=250&fit=crop',
  'coworking-space': 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=250&fit=crop',
  'office-suite': 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=400&h=250&fit=crop',
};

export const BookingVisualSummary: React.FC<BookingVisualSummaryProps> = ({
  location,
  service,
  addons = [],
  duration = 1,
  attendees = 1
}) => {
  const { t } = useTranslation();
  const imageUrl = service.images?.[0] || DEFAULT_IMAGES[service.service_type] || DEFAULT_IMAGES['meeting-room'];
  const displayAmenities = service.amenities?.slice(0, 6) || [];
  const selectedAddons = addons.filter(a => a.selected);

  return (
    <Card className="sticky top-4 overflow-hidden">
      {/* Hero Image */}
      <div className="relative h-48 overflow-hidden">
        <img 
          src={imageUrl} 
          alt={service.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        
        <div className="absolute top-3 right-3">
          <Badge className="bg-white/90 text-foreground gap-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            4.8
          </Badge>
        </div>

        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-white font-bold text-xl">{service.name}</h3>
          <div className="flex items-center gap-1 text-white/80 text-sm">
            <MapPin className="h-3 w-3" />
            {location.name}
          </div>
        </div>
      </div>

      <CardContent className="p-4 space-y-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2 bg-muted rounded-lg">
            <Users className="h-4 w-4 mx-auto mb-1 text-primary" />
            <div className="text-sm font-medium">{attendees}</div>
            <div className="text-xs text-muted-foreground">{t('booking.attendees')}</div>
          </div>
          <div className="p-2 bg-muted rounded-lg">
            <Clock className="h-4 w-4 mx-auto mb-1 text-primary" />
            <div className="text-sm font-medium">{duration}h</div>
            <div className="text-xs text-muted-foreground">{t('booking.duration')}</div>
          </div>
          <div className="p-2 bg-muted rounded-lg">
            <Building2 className="h-4 w-4 mx-auto mb-1 text-primary" />
            <div className="text-sm font-medium">{service.capacity}</div>
            <div className="text-xs text-muted-foreground">{t('booking.capacity')}</div>
          </div>
        </div>

        {/* Amenities */}
        {displayAmenities.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">{t('booking.included_amenities')}</h4>
            <div className="grid grid-cols-2 gap-1.5">
              {displayAmenities.map((amenity, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                  <span className="truncate">{amenity}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Selected Add-ons */}
        {selectedAddons.length > 0 && (
          <div className="border-t pt-3">
            <h4 className="text-sm font-medium mb-2">{t('booking.your_addons')}</h4>
            <div className="space-y-1.5">
              {selectedAddons.map(addon => (
                <div key={addon.id} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-green-500" />
                    {addon.name}
                  </span>
                  <span className="text-muted-foreground">
                    ₦{(addon.pricePerPerson * attendees).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Trust Indicators */}
        <div className="border-t pt-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Check className="h-3 w-3 text-green-500" />
            {t('booking.free_cancellation')}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
            <Check className="h-3 w-3 text-green-500" />
            {t('booking.instant_confirmation')}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
            <Check className="h-3 w-3 text-green-500" />
            {t('booking.secure_payment')}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};