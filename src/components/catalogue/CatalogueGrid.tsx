import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import ServiceCard from './ServiceCard';
import LocationFilter from './LocationFilter';
import DurationTabs from './DurationTabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Room, Location } from '@/types/catalogue';

/**
 * Maps URL category slugs to workspace_resources.service_category values.
 * This is the canonical mapping — all catalogue routes use these URL slugs.
 */
const CATEGORY_TO_SERVICE: Record<string, string> = {
  'coworking': 'coworking',
  'meeting': 'meeting-room',
  'training': 'training-room',
  'private_office': 'private-office',
};

const SERVICE_TO_CATEGORY: Record<string, string> = {
  'coworking': 'coworking',
  'meeting-room': 'meeting',
  'training-room': 'training',
  'private-office': 'private_office',
};

/**
 * Maps workspace_resources.location_id slugs to biz_locations slugs.
 * workspace_resources uses short slugs; biz_locations uses longer ones.
 */
const LOCATION_SLUG_MAP: Record<string, string> = {
  'alaka-estate': 'alaka-estate-surulere',
  'ilupeju': 'lagos-ilupeju',
  'ogunlana': 'lagos-ogunlana',
};

interface CatalogueGridProps {
  category: string;
  showFilters?: boolean;
}

const CatalogueGrid: React.FC<CatalogueGridProps> = ({ 
  category, 
  showFilters = true 
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [selectedDuration, setSelectedDuration] = useState<string>('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Initialize filters from URL params
  useEffect(() => {
    const location = searchParams.get('location');
    const duration = searchParams.get('duration');
    const search = searchParams.get('search');
    
    if (location) setSelectedLocation(location);
    if (duration) setSelectedDuration(duration);
    if (search) setSearchTerm(search);
  }, [searchParams]);

  // Fetch locations (for filter display)
  useEffect(() => {
    const fetchLocations = async () => {
      const { data } = await supabase
        .from('biz_locations')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });
      
      if (data) {
        setLocations(data.map(location => ({
          ...location,
          gallery: Array.isArray(location.gallery) ? location.gallery.filter(item => typeof item === 'string') as string[] : [],
          opening_hours: typeof location.opening_hours === 'object' && location.opening_hours ? location.opening_hours as Record<string, { open: string; close: string }> : {}
        })));
      }
    };
    
    fetchLocations();
  }, []);

  // Fetch rooms from workspace_resources (SSOT)
  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      
      const serviceCategory = CATEGORY_TO_SERVICE[category];
      if (!serviceCategory) {
        setRooms([]);
        setLoading(false);
        return;
      }

      let query = supabase
        .from('workspace_resources')
        .select('*')
        .eq('service_category', serviceCategory)
        .eq('status', 'available');

      // Apply location filter — map biz_locations.id back to workspace_resources.location_id
      if (selectedLocation) {
        const matchedLoc = locations.find(l => l.id === selectedLocation);
        if (matchedLoc) {
          // Find the short slug that maps to this biz_location
          const shortSlug = Object.entries(LOCATION_SLUG_MAP).find(
            ([, bizSlug]) => bizSlug === matchedLoc.slug
          )?.[0];
          if (shortSlug) {
            query = query.eq('location_id', shortSlug);
          }
        }
      }

      const { data, error } = await query.order('name', { ascending: true });
      
      if (error) {
        console.error('Error fetching resources:', error);
        setRooms([]);
      } else if (data) {
        let resources = data;

        // Apply search filter
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          resources = resources.filter(r => 
            r.name.toLowerCase().includes(term) ||
            r.location_id.toLowerCase().includes(term) ||
            r.description?.toLowerCase().includes(term)
          );
        }

        // Transform workspace_resources → Room shape for ServiceCard
        const transformedRooms: Room[] = resources.map(r => {
          // Build pricing array from flat rate columns
          const pricing: Room['pricing'] = [];
          if (r.hourly_rate) {
            pricing.push({
              id: `${r.id}-hour`,
              room_id: r.id,
              unit: 'hour',
              price_ngn: Number(r.hourly_rate),
              is_active: true,
              created_at: r.created_at,
              updated_at: r.updated_at,
            });
          }
          if (r.daily_rate) {
            pricing.push({
              id: `${r.id}-day`,
              room_id: r.id,
              unit: 'day',
              price_ngn: Number(r.daily_rate),
              is_active: true,
              created_at: r.created_at,
              updated_at: r.updated_at,
            });
          }
          if (r.monthly_rate) {
            pricing.push({
              id: `${r.id}-month`,
              room_id: r.id,
              unit: 'month',
              price_ngn: Number(r.monthly_rate),
              is_active: true,
              created_at: r.created_at,
              updated_at: r.updated_at,
            });
          }

          // Resolve location display from biz_locations
          const bizSlug = LOCATION_SLUG_MAP[r.location_id] || r.location_id;
          const matchedLocation = locations.find(l => 
            l.slug === bizSlug || l.slug.includes(r.location_id)
          );

          // Parse amenities safely
          const amenities = Array.isArray(r.amenities) 
            ? r.amenities.filter((a): a is string => typeof a === 'string')
            : [];

          return {
            id: r.id,
            location_id: r.location_id,
            service_id: r.service_category,
            name: r.name,
            capacity_min: r.capacity_min,
            capacity_max: r.capacity_max,
            features: amenities,
            is_bookable: r.status === 'available',
            display_order: 0,
            gallery: r.image_url ? [r.image_url] : [],
            created_at: r.created_at,
            updated_at: r.updated_at,
            location: matchedLocation || {
              id: r.location_id,
              slug: r.location_id,
              name: r.location_id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
              city: 'Lagos',
              address: '',
              is_active: true,
              display_order: 0,
              gallery: [],
              opening_hours: {},
              created_at: r.created_at,
              updated_at: r.updated_at,
            },
            service: {
              id: r.service_category,
              slug: r.service_category,
              name: getCategoryTitle(),
              category: category as 'coworking' | 'meeting' | 'training' | 'private_office',
              is_active: true,
              default_amenities: [],
              created_at: r.created_at,
              updated_at: r.updated_at,
            },
            pricing,
          };
        });

        setRooms(transformedRooms);
      }
      
      setLoading(false);
    };

    fetchRooms();
  }, [category, selectedLocation, selectedDuration, searchTerm, priceRange, locations]);

  const updateSearchParams = (key: string, value: string) => {
    const newSearchParams = new URLSearchParams(searchParams);
    if (value) {
      newSearchParams.set(key, value);
    } else {
      newSearchParams.delete(key);
    }
    setSearchParams(newSearchParams);
  };

  const clearFilters = () => {
    setSelectedLocation('');
    setSelectedDuration('');
    setSearchTerm('');
    setPriceRange([0, 1000000]);
    setSearchParams({});
  };

  const activeFiltersCount = [selectedLocation, selectedDuration, searchTerm].filter(Boolean).length;

  const getCategoryTitle = () => {
    const titles: Record<string, string> = {
      'coworking': 'Coworking Spaces',
      'meeting': 'Meeting Rooms',
      'training': 'Training Rooms',
      'private_office': 'Private Offices'
    };
    return titles[category] || 'Workspaces';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">{getCategoryTitle()}</h2>
        <p className="text-muted-foreground mb-4">
          {rooms.length} {rooms.length === 1 ? 'space' : 'spaces'} available
        </p>
        
        {/* Mobile Filter Toggle */}
        {showFilters && (
          <div className="flex items-center gap-4 md:hidden">
            <Button
              variant="outline"
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-2"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="flex items-center gap-1"
              >
                <X className="h-4 w-4" />
                Clear
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        {showFilters && (
          <div className={`lg:w-80 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="sticky top-24 space-y-6">
              {/* Search */}
              <div>
                <label className="text-sm font-medium mb-2 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search spaces..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      updateSearchParams('search', e.target.value);
                    }}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Location Filter */}
              <LocationFilter
                locations={locations}
                selectedLocation={selectedLocation}
                onLocationChange={(locationId) => {
                  setSelectedLocation(locationId);
                  updateSearchParams('location', locationId);
                }}
              />

              {/* Duration Filter */}
              <DurationTabs
                category={category}
                selectedDuration={selectedDuration}
                onDurationChange={(duration) => {
                  setSelectedDuration(duration);
                  updateSearchParams('duration', duration);
                }}
              />

              {/* Clear Filters */}
              {activeFiltersCount > 0 && (
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="w-full flex items-center gap-2"
                >
                  <X className="h-4 w-4" />
                  Clear All Filters
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Results Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-48 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ) : rooms.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground mb-4">
                No spaces found matching your criteria
              </div>
              <Button onClick={clearFilters} variant="outline">
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {rooms.map((room) => (
                <ServiceCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CatalogueGrid;
