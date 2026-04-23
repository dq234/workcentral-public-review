import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft, MapPin, Users, Star, Check, Clock, Calendar, Phone, Mail, Share2
} from 'lucide-react';
import { ShareResourceActions } from '@/components/booking/ShareResourceActions';

/**
 * Maps URL category slugs to workspace_resources.service_category values.
 */
const CATEGORY_TO_SERVICE: Record<string, string> = {
  'coworking': 'coworking',
  'meeting': 'meeting-room',
  'training': 'training-room',
  'private_office': 'private-office',
};

const LOCATION_SLUG_MAP: Record<string, string> = {
  'alaka-estate': 'alaka-estate-surulere',
  'ilupeju': 'lagos-ilupeju',
  'ogunlana': 'lagos-ogunlana',
};

interface ResourceDetail {
  id: string;
  name: string;
  description: string | null;
  service_category: string;
  location_id: string;
  capacity_min: number;
  capacity_max: number;
  hourly_rate: number | null;
  daily_rate: number | null;
  monthly_rate: number | null;
  status: string;
  amenities: any;
  image_url: string | null;
  public_slug: string | null;
}

interface LocationInfo {
  name: string;
  slug: string;
  city: string;
  address: string;
  hero_image_url: string | null;
}

const SpaceDetailPage: React.FC = () => {
  const { category, locationSlug, roomId } = useParams<{ 
    category: string; locationSlug: string; roomId: string 
  }>();
  const navigate = useNavigate();
  const [resource, setResource] = useState<ResourceDetail | null>(null);
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const fetchResource = async () => {
      if (!roomId) return;
      setLoading(true);

      // Query workspace_resources (SSOT)
      const { data, error } = await supabase
        .from('workspace_resources')
        .select('*')
        .eq('id', roomId)
        .single();

      if (error || !data) {
        console.error('Error fetching resource:', error);
        setLoading(false);
        return;
      }

      setResource(data as ResourceDetail);

      // Resolve location display info
      const bizSlug = LOCATION_SLUG_MAP[data.location_id] || data.location_id;
      const { data: locData } = await supabase
        .from('biz_locations')
        .select('name, slug, city, address, hero_image_url')
        .or(`slug.eq.${bizSlug},slug.ilike.%${data.location_id}%`)
        .limit(1)
        .single();

      if (locData) {
        setLocation(locData as LocationInfo);
      }

      setLoading(false);
    };

    fetchResource();
  }, [roomId]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency', currency: 'NGN', minimumFractionDigits: 0,
    }).format(price);
  };

  const getCategoryTitle = () => {
    const titles: Record<string, string> = {
      'coworking': 'Coworking Spaces',
      'meeting': 'Meeting Rooms',
      'training': 'Training Rooms',
      'private_office': 'Private Offices'
    };
    return titles[category || ''] || 'Workspaces';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-48 mb-8" />
          <div className="grid lg:grid-cols-2 gap-8">
            <Skeleton className="h-96 w-full rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Space not found</h1>
          <p className="text-muted-foreground mb-6">
            The space you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <Link to={`/spaces/${category}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to {getCategoryTitle()}
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const amenities = Array.isArray(resource.amenities)
    ? resource.amenities.filter((a: unknown): a is string => typeof a === 'string')
    : [];

  const images = resource.image_url 
    ? [resource.image_url] 
    : [location?.hero_image_url || '/placeholder.svg'];

  // Build pricing list from flat rate columns
  const pricing: Array<{ unit: string; amount: number }> = [];
  if (resource.hourly_rate) pricing.push({ unit: 'Hour', amount: Number(resource.hourly_rate) });
  if (resource.daily_rate) pricing.push({ unit: 'Day', amount: Number(resource.daily_rate) });
  if (resource.monthly_rate) pricing.push({ unit: 'Month', amount: Number(resource.monthly_rate) });

  const isBookable = resource.status === 'available';
  const locationName = location?.name || resource.location_id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const locationCity = location?.city || 'Lagos';

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{resource.name} - {getCategoryTitle()} | WorkCentral</title>
        <meta name="description" content={`Book ${resource.name} at ${locationName}, ${locationCity}. Capacity ${resource.capacity_min}-${resource.capacity_max} people. ${pricing.length > 0 ? `From ${formatPrice(pricing[0].amount)}/${pricing[0].unit.toLowerCase()}.` : ''}`} />
        <link rel="canonical" href={`https://workcentral.io/spaces/${category}/${locationSlug}/${roomId}`} />
      </Helmet>

      {/* Breadcrumb */}
      <div className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link to={`/spaces/${category}`} className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to {getCategoryTitle()}
              </Link>
            </Button>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link to="/spaces" className="hover:text-foreground">Spaces</Link>
              <span>/</span>
              <Link to={`/spaces/${category}`} className="hover:text-foreground">{getCategoryTitle()}</Link>
              <span>/</span>
              <span className="text-foreground">{resource.name}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
              <img
                src={images[selectedImage]}
                alt={resource.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4">
                <Badge 
                  variant={isBookable ? "default" : "secondary"}
                  className={isBookable ? "bg-green-500 hover:bg-green-600" : ""}
                >
                  {isBookable ? 'Available' : 'Expanding'}
                </Badge>
              </div>
            </div>
            
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === index ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img src={image} alt={`${resource.name} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline">{getCategoryTitle()}</Badge>
                <div className="flex items-center">
                  <Star className="h-4 w-4 text-yellow-400 mr-1" />
                  <span className="text-sm font-medium">4.8</span>
                </div>
              </div>
              <h1 className="text-3xl font-bold mb-2">{resource.name}</h1>
              <div className="flex items-center text-muted-foreground">
                <MapPin className="h-4 w-4 mr-2" />
                {locationName}, {locationCity}
              </div>
            </div>

            {/* Capacity */}
            <div className="flex items-center gap-4">
              <div className="flex items-center text-muted-foreground">
                <Users className="h-5 w-5 mr-2" />
                <span>
                  {resource.capacity_min === resource.capacity_max 
                    ? `${resource.capacity_max} people`
                    : `${resource.capacity_min}-${resource.capacity_max} people`}
                </span>
              </div>
            </div>

            {/* Description */}
            {resource.description && (
              <p className="text-muted-foreground">{resource.description}</p>
            )}

            {/* Pricing — derived from workspace_resources rates */}
            {pricing.length > 0 && (
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-4">Pricing</h3>
                  <div className="grid gap-3">
                    {pricing.map((p) => (
                      <div key={p.unit} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>{p.unit}</span>
                        </div>
                        <span className="font-bold text-lg">{formatPrice(p.amount)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Features */}
            {amenities.length > 0 && (
              <div>
                <h3 className="font-semibold mb-4">Features & Amenities</h3>
                <div className="grid grid-cols-2 gap-3">
                  {amenities.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CTA — passes workspace_resources.id directly to /book */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button 
                size="lg" className="flex-1" disabled={!isBookable}
                onClick={() => navigate(`/book?room=${resource.id}`)}
              >
                <Calendar className="mr-2 h-5 w-5" />
                Book Now
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="tel:+2342018880236">
                  <Phone className="mr-2 h-5 w-5" />
                  Call Us
                </a>
              </Button>
            </div>

            {/* Share */}
            <div className="pt-4 border-t">
              <div className="flex items-center gap-2 mb-3">
                <Share2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Share this space</span>
              </div>
              <ShareResourceActions
                resource={{ id: resource.id, name: resource.name, location_id: resource.location_id }}
                location={{ name: locationName, slug: location?.slug || locationSlug }}
                variant="default"
              />
            </div>

            {/* Contact */}
            <div className="text-sm text-muted-foreground">
              <p>Need help? Contact us:</p>
              <div className="flex items-center gap-4 mt-2">
                <a href="tel:+2342018880236" className="flex items-center gap-1 hover:text-foreground">
                  <Phone className="h-4 w-4" /> +234 201 888 0236
                </a>
                <a href="mailto:bookings@workcentral.io" className="flex items-center gap-1 hover:text-foreground">
                  <Mail className="h-4 w-4" /> bookings@workcentral.io
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Location Section */}
        {location && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Location</h2>
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-6">
                  {location.hero_image_url && (
                    <div className="w-full md:w-64 h-40 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={location.hero_image_url} alt={location.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">{location.name}</h3>
                    <p className="text-muted-foreground mb-4">{location.address}</p>
                    <Button variant="outline" asChild>
                      <a href={`https://maps.google.com/?q=${encodeURIComponent(location.address)}`} target="_blank" rel="noopener noreferrer">
                        <MapPin className="mr-2 h-4 w-4" /> View on Map
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpaceDetailPage;
