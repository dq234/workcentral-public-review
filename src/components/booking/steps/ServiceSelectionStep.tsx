import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { 
  Users, 
  Wifi, 
  Monitor, 
  Coffee, 
  Car, 
  Clock,
  DollarSign,
  Building2
} from 'lucide-react';
import { toast } from 'sonner';
import { ResourceGalleryViewer } from '@/components/booking/media/ResourceGalleryViewer';

interface Service {
  id: string;
  name: string;
  description: string;
  category: string;
  slug: string;
  is_active: boolean;
  default_amenities: any;
}

interface Room {
  id: string;
  name: string;
  service_id: string;
  location_id: string;
  capacity_max: number;
  capacity_min: number;
  features: any;
  gallery: any;
  is_bookable: boolean;
  pricing?: {
    hourly_rate?: number;
    half_day_rate?: number;
    full_day_rate?: number;
    daily_rate?: number;
  };
}

interface ServiceSelectionStepProps {
  location: any;
  selectedService?: Service;
  selectedRoom?: Room;
  onServiceSelect: (service: Service, room: Room) => void;
}

export const ServiceSelectionStep: React.FC<ServiceSelectionStepProps> = ({
  location,
  selectedService,
  selectedRoom,
  onServiceSelect
}) => {
  const [services, setServices] = useState<Service[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [pricing, setPricing] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (location) {
      fetchServicesAndRooms();
    }
  }, [location]);

  const fetchServicesAndRooms = async () => {
    try {
      setLoading(true);

      // Fetch services
      const { data: servicesData, error: servicesError } = await supabase
        .from('biz_services')
        .select('*')
        .eq('is_active', true);

      if (servicesError) throw servicesError;

      // Fetch rooms for this location
      const { data: roomsData, error: roomsError } = await supabase
        .from('biz_rooms')
        .select('*')
        .eq('location_id', location.id)
        .eq('is_bookable', true);

      if (roomsError) throw roomsError;

      // Fetch pricing for all rooms
      const roomIds = roomsData?.map(room => room.id) || [];
      if (roomIds.length > 0) {
        const { data: pricingData, error: pricingError } = await supabase
          .from('biz_price_books')
          .select('*')
          .in('room_id', roomIds)
          .eq('is_active', true);

        if (pricingError) throw pricingError;

        // Group pricing by room_id
        const pricingMap: Record<string, any> = {};
        pricingData?.forEach(price => {
          if (!pricingMap[price.room_id]) {
            pricingMap[price.room_id] = {};
          }
          pricingMap[price.room_id][price.unit] = price.price_ngn;
        });
        setPricing(pricingMap);
      }

      setServices(servicesData || []);
      setRooms(roomsData || []);
    } catch (error) {
      console.error('Error fetching services and rooms:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const getIconForFeature = (feature: string) => {
    const iconMap: Record<string, any> = {
      'wifi': Wifi,
      'projector': Monitor,
      'whiteboard': Monitor,
      'coffee': Coffee,
      'parking': Car,
      'ac': Building2,
    };
    
    const Icon = iconMap[feature.toLowerCase()] || Building2;
    return <Icon className="h-4 w-4" />;
  };

  const formatPrice = (roomId: string, unit: string) => {
    const roomPricing = pricing[roomId];
    if (!roomPricing || !roomPricing[unit]) return 'Contact for pricing';
    
    return `₦${roomPricing[unit].toLocaleString()}/${unit}`;
  };

  const getLowestPrice = (roomId: string) => {
    const roomPricing = pricing[roomId];
    if (!roomPricing) return 0;
    
    const prices = Object.values(roomPricing) as number[];
    return Math.min(...prices);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-muted rounded" />
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2].map((j) => (
                  <div key={j} className="h-32 bg-muted rounded" />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Choose Your Service</h2>
        <p className="text-muted-foreground">
          Select a service and room at {location.name}
        </p>
      </div>

      {services.map((service) => {
        const serviceRooms = rooms.filter(room => room.service_id === service.id);
        
        if (serviceRooms.length === 0) return null;

        return (
          <Card key={service.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold">{service.name}</h3>
                  <p className="text-muted-foreground font-normal">{service.description}</p>
                </div>
                <Badge variant="outline">{serviceRooms.length} rooms</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {serviceRooms.map((room) => (
                  <Card 
                    key={room.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedRoom?.id === room.id 
                        ? 'ring-2 ring-primary shadow-lg' 
                        : ''
                    }`}
                    onClick={() => onServiceSelect(service, room)}
                  >
                    {/* Room Gallery */}
                    <div className="relative">
                      <ResourceGalleryViewer
                        gallery={room.gallery}
                        resourceName={room.name}
                        heroHeight="h-32"
                        showThumbnails={false}
                        className="rounded-t-lg overflow-hidden"
                      />
                      {selectedRoom?.id === room.id && (
                        <div className="absolute top-2 right-2 z-10">
                          <Badge className="bg-primary">Selected</Badge>
                        </div>
                      )}
                    </div>

                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-semibold">{room.name}</h4>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="h-4 w-4" />
                            <span>Up to {room.capacity_max} people</span>
                          </div>
                        </div>

                        {/* Features */}
                        {room.features && room.features.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {room.features.slice(0, 3).map((feature, index) => (
                              <div key={index} className="flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded">
                                {getIconForFeature(feature)}
                                <span>{feature}</span>
                              </div>
                            ))}
                            {room.features.length > 3 && (
                              <div className="text-xs bg-muted px-2 py-1 rounded">
                                +{room.features.length - 3} more
                              </div>
                            )}
                          </div>
                        )}

                        {/* Pricing */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">From:</span>
                            <span className="text-primary font-bold">
                              ₦{getLowestPrice(room.id).toLocaleString()}
                            </span>
                          </div>
                          <div className="text-xs text-muted-foreground space-y-1">
                            <div>Hourly: {formatPrice(room.id, 'hour')}</div>
                            <div>Half Day: {formatPrice(room.id, 'half-day')}</div>
                            <div>Full Day: {formatPrice(room.id, 'full-day')}</div>
                          </div>
                        </div>

                        {selectedRoom?.id === room.id && (
                          <Button size="sm" className="w-full">
                            Selected
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}

      {services.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">
            No services available at this location. Please select a different location.
          </p>
        </div>
      )}
    </div>
  );
};