import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Filter, MapPin, Users, Square, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { useOfficeSuites } from '@/hooks/useOfficeSuites';
import { formatCurrency } from '@/services/workspaceService';
import { getLocationById } from '@/data/locations';
import { Skeleton } from '@/components/ui/skeleton';
import { AvailabilityTimeline } from '@/components/offices/AvailabilityTimeline';
import { useSuiteAvailability } from '@/hooks/offices/useSuiteAvailability';

// UX-JOURNEY: private_office
// Added: AvailabilityTimeline (opt-in fetch to prevent excessive RPC calls)
function SuiteAvailabilityInline({
  suiteId,
  workspaceId,
}: {
  suiteId: string;
  workspaceId?: string | null;
}) {
  const [open, setOpen] = useState(false);

  // Only fetch when user explicitly expands availability (prevents N RPC calls)
  const { availability, loading, error } = useSuiteAvailability(suiteId, {
    enabled: open && !!suiteId,
    workspaceId: workspaceId || undefined,
  });

  return (
    <div className="mt-2 space-y-2">
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-between text-xs h-7 px-2"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {open ? 'Hide availability' : 'View availability'}
        </span>
        {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </Button>

      {open && (
        <div className="transition-all duration-200">
          <AvailabilityTimeline 
            availability={availability} 
            loading={loading} 
            compact 
          />
          {error && (
            <p className="text-xs text-destructive mt-1">
              Unable to load availability right now.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

const OfficeCatalogPage: React.FC = () => {
  const { type } = useParams();
  const navigate = useNavigate();
  const { officeSuites, loading, error } = useOfficeSuites();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [priceRangeFilter, setPriceRangeFilter] = useState('all');

  // Filter offices based on type parameter and filters
  const filteredOffices = useMemo(() => {
    let filtered = officeSuites;

    // Filter by office type from URL params
    if (type === 'private') {
      filtered = filtered.filter(office => 
        office.features?.some(feature => 
          feature.toLowerCase().includes('private') || 
          feature.toLowerCase().includes('dedicated')
        )
      );
    } else if (type === 'executive') {
      filtered = filtered.filter(office => 
        office.features?.some(feature => 
          feature.toLowerCase().includes('executive') || 
          feature.toLowerCase().includes('premium')
        ) || office.price_monthly >= 300000
      );
    } else if (type === 'shared') {
      // For shared workspaces, we'll show all offices as they can be configured for sharing
      filtered = filtered;
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(office =>
        office.location_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        office.suite_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        office.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by location
    if (locationFilter !== 'all') {
      filtered = filtered.filter(office => office.location_id === locationFilter);
    }

    // Filter by price range
    if (priceRangeFilter !== 'all') {
      filtered = filtered.filter(office => {
        const price = office.price_monthly;
        switch (priceRangeFilter) {
          case 'under-100k':
            return price < 100000;
          case '100k-200k':
            return price >= 100000 && price < 200000;
          case '200k-300k':
            return price >= 200000 && price < 300000;
          case 'over-300k':
            return price >= 300000;
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [officeSuites, type, searchQuery, locationFilter, priceRangeFilter]);

  // Get unique locations for filter dropdown
  const uniqueLocations = useMemo(() => {
    const locations = officeSuites.map(office => ({
      id: office.location_id,
      name: office.location_name
    }));
    return Array.from(new Map(locations.map(loc => [loc.id, loc])).values());
  }, [officeSuites]);

  const handleBookOffice = (officeId: string) => {
    if (type === 'shared') {
      navigate(`/app/workspace-booking?suite=${officeId}`);
    } else {
      navigate(`/app/book-office-suite/${officeId}`);
    }
  };

  const getPageTitle = () => {
    switch (type) {
      case 'private':
        return 'Private Office Suites';
      case 'executive':
        return 'Executive Suites';
      case 'shared':
        return 'Shared Workspaces';
      default:
        return 'Office Suites Catalog';
    }
  };

  const getPageDescription = () => {
    switch (type) {
      case 'private':
        return 'Browse and book private office suites for your team';
      case 'executive':
        return 'Premium executive office suites with luxury amenities';
      case 'shared':
        return 'Flexible shared workspace solutions for dynamic professionals';
      default:
        return 'Browse all available office spaces and find your perfect workspace';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <Skeleton className="h-48 w-full" />
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">Error loading office suites: {error}</p>
        <Button onClick={() => window.location.reload()} className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{getPageTitle()} | WorkCentral</title>
        <meta name="description" content={getPageDescription()} />
      </Helmet>

      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">{getPageTitle()}</h1>
        <p className="text-muted-foreground">{getPageDescription()}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 p-4 bg-card rounded-lg border">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search by location, suite number, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={locationFilter} onValueChange={setLocationFilter}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            {uniqueLocations.map((location) => (
              <SelectItem key={location.id} value={location.id}>
                {location.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={priceRangeFilter} onValueChange={setPriceRangeFilter}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Price Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Prices</SelectItem>
            <SelectItem value="under-100k">Under ₦100k</SelectItem>
            <SelectItem value="100k-200k">₦100k - ₦200k</SelectItem>
            <SelectItem value="200k-300k">₦200k - ₦300k</SelectItem>
            <SelectItem value="over-300k">Over ₦300k</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredOffices.length} office{filteredOffices.length !== 1 ? 's' : ''} available
        </p>
        {type && (
          <Button variant="outline" onClick={() => navigate('/app/office-suites')}>
            View All Offices
          </Button>
        )}
      </div>

      {/* Office Grid */}
      {filteredOffices.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No offices match your current filters.</p>
          <Button 
            variant="outline" 
            onClick={() => {
              setSearchQuery('');
              setLocationFilter('all');
              setPriceRangeFilter('all');
            }}
            className="mt-4"
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOffices.map((office) => {
            const location = getLocationById(office.location_id);
            const isLocationUnderMaintenance = location?.status === 'maintenance';
            const isAvailable = office.status === 'available' && !isLocationUnderMaintenance;

            return (
              <Card key={office.id} className="overflow-hidden h-full flex flex-col">
                <div className="relative h-48 bg-muted">
                  {office.images && office.images.length > 0 ? (
                    <img 
                      src={office.images[0]} 
                      alt={`Office Suite ${office.suite_number}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full bg-gray-100">
                      <Square className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <Badge 
                    className={`absolute top-2 right-2 ${
                      isLocationUnderMaintenance
                        ? 'bg-destructive' 
                        : office.status === 'available' 
                        ? 'bg-green-500' 
                        : 'bg-destructive'
                    }`}
                  >
                    {isLocationUnderMaintenance ? 'Maintenance' : 
                     office.status === 'available' ? 'Available' : 'Occupied'}
                  </Badge>
                </div>
                
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">
                    {office.location_name} - Suite {office.suite_number}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <Square className="h-4 w-4" /> 
                      {office.size_sqft} sq ft
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" /> 
                      Up to {office.capacity} people
                    </span>
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="flex-grow">
                  <p className="text-sm text-muted-foreground mb-4">
                    {office.description.length > 100 
                      ? `${office.description.substring(0, 100)}...` 
                      : office.description}
                  </p>
                  
                  {office.amenities && office.amenities.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Key Amenities:</p>
                      <div className="flex flex-wrap gap-1">
                        {office.amenities.slice(0, 3).map((amenity, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {amenity}
                          </Badge>
                        ))}
                        {office.amenities.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{office.amenities.length - 3} more
                          </Badge>
                        )}
                      </div>
                      </div>
                    )}
                    
                    {/* UX-JOURNEY: private_office - Availability Timeline (opt-in) */}
                    <SuiteAvailabilityInline 
                      suiteId={office.id} 
                      workspaceId={null}
                    />
                  </CardContent>
                
                <CardFooter className="border-t pt-4">
                  <div className="w-full space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-muted-foreground">Monthly from</div>
                      <div className="text-lg font-bold">
                        {formatCurrency(office.price_monthly)}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                      <Button 
                        onClick={() => handleBookOffice(office.id)}
                        disabled={!isAvailable}
                        size="sm"
                      >
                        {isLocationUnderMaintenance ? 'Maintenance' : 'Book Now'}
                      </Button>
                    </div>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OfficeCatalogPage;