import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { MapPin, Clock, Star } from 'lucide-react';
import { toast } from 'sonner';
import { ResourceGalleryViewer } from '@/components/booking/media/ResourceGalleryViewer';

interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  opening_hours: any;
  gallery: any;
  hero_image_url: string;
  is_active: boolean;
}

interface LocationSelectionStepProps {
  selectedLocation?: Location;
  onLocationSelect: (location: Location) => void;
}

export const LocationSelectionStep: React.FC<LocationSelectionStepProps> = ({
  selectedLocation,
  onLocationSelect
}) => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const { data, error } = await supabase
        .from('biz_locations')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error) throw error;

      setLocations(data || []);
    } catch (error) {
      console.error('Error fetching locations:', error);
      toast.error('Failed to load locations');
    } finally {
      setLoading(false);
    }
  };

  const formatOpeningHours = (hours: any) => {
    if (!hours || typeof hours !== 'object') {
      return 'Contact for hours';
    }
    
    // Assuming opening_hours is structured like { monday: "9:00-17:00", ... }
    const today = new Date().toLocaleDateString('en', { weekday: 'long' }).toLowerCase();
    return hours[today] || 'Contact for hours';
  };

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-48 bg-muted rounded-t-lg" />
            <CardContent className="p-4">
              <div className="h-6 bg-muted rounded mb-2" />
              <div className="h-4 bg-muted rounded mb-4" />
              <div className="h-4 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Choose Your Location</h2>
        <p className="text-muted-foreground">
          Select from our premium workspace locations across the city
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {locations.map((location) => (
          <Card 
            key={location.id}
            className={`cursor-pointer transition-all hover:shadow-lg ${
              selectedLocation?.id === location.id 
                ? 'ring-2 ring-primary shadow-lg' 
                : 'hover:shadow-md'
            }`}
            onClick={() => onLocationSelect(location)}
          >
            {/* Location Gallery */}
            <div className="relative">
              <ResourceGalleryViewer
                gallery={location.gallery?.length > 0 ? location.gallery : [location.hero_image_url].filter(Boolean)}
                resourceName={location.name}
                heroHeight="h-48"
                showThumbnails={false}
                className="rounded-t-lg overflow-hidden"
              />
              {selectedLocation?.id === location.id && (
                <div className="absolute top-2 right-2 z-10">
                  <Badge className="bg-primary">Selected</Badge>
                </div>
              )}
            </div>

            <CardHeader className="pb-2">
              <CardTitle className="flex items-start justify-between">
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  {location.name}
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent className="pt-0">
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {location.address}, {location.city}
                </p>

                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{formatOpeningHours(location.opening_hours)}</span>
                </div>

                {/* Gallery thumbnails are now handled by ResourceGalleryViewer when showThumbnails is true */}

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">4.8</span>
                    <span className="text-xs text-muted-foreground">(24 reviews)</span>
                  </div>
                  <Badge variant="secondary">Premium</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {locations.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            No locations available at the moment. Please try again later.
          </p>
        </div>
      )}
    </div>
  );
};