import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Building2, Users, Ruler, MapPin, Check } from 'lucide-react';
import { useOfficeSuitesInventory, AvailableOfficeSuite } from '@/hooks/useOfficeSuitesInventory';
import { supabase } from '@/integrations/supabase/client';

interface SuiteSelectionStepProps {
  selectedSuiteId: string | null;
  initialLocationId: string | null;
  onSuiteSelect: (suiteId: string, suite: AvailableOfficeSuite) => void;
}

interface Location {
  id: string;
  name: string;
}

const SuiteSelectionStep: React.FC<SuiteSelectionStepProps> = ({
  selectedSuiteId,
  initialLocationId,
  onSuiteSelect
}) => {
  const [selectedLocation, setSelectedLocation] = useState<string>(initialLocationId || 'all');
  const [locations, setLocations] = useState<Location[]>([]);
  const [loadingLocations, setLoadingLocations] = useState(true);

  const { suites, loading, error } = useOfficeSuitesInventory({
    locationId: selectedLocation !== 'all' ? selectedLocation : undefined
  });

  // Fetch locations
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        // Use intermediate any variable to avoid deep instantiation
        const client: any = supabase;
        const result = await client
          .from('workspace_locations')
          .select('id, name')
          .eq('is_active', true)
          .order('name');

        if (result.error) throw result.error;
        setLocations((result.data || []) as Location[]);
      } catch (err) {
        console.error('Error fetching locations:', err);
      } finally {
        setLoadingLocations(false);
      }
    };

    fetchLocations();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(price);
  };

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive">Failed to load available suites. Please try again.</p>
        <Button variant="outline" onClick={() => window.location.reload()} className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Location Filter */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Location:</span>
        </div>
        <Select value={selectedLocation} onValueChange={setSelectedLocation}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            {locations.map((location) => (
              <SelectItem key={location.id} value={location.id}>
                {location.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Suite Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-32 w-full mb-4" />
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </Card>
          ))}
        </div>
      ) : suites.length === 0 ? (
        <div className="text-center py-12 bg-muted/50 rounded-lg">
          <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Available Suites</h3>
          <p className="text-muted-foreground">
            No office suites are currently available at this location.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {suites.map((suite) => {
            const isSelected = selectedSuiteId === suite.id;

            return (
              <Card
                key={suite.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  isSelected
                    ? 'ring-2 ring-primary border-primary'
                    : 'hover:border-primary/50'
                }`}
                onClick={() => onSuiteSelect(suite.id, suite)}
              >
                <CardContent className="p-4">
                  {/* Suite Image or Placeholder */}
                  <div className="relative h-32 bg-muted rounded-lg mb-4 overflow-hidden">
                    {suite.images && suite.images.length > 0 ? (
                      <img
                        src={suite.images[0]}
                        alt={`Suite ${suite.suite_number}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Building2 className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                        <Check className="h-4 w-4" />
                      </div>
                    )}
                  </div>

                  {/* Suite Info */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">Suite {suite.suite_number}</h3>
                        <p className="text-sm text-muted-foreground">{suite.location_name}</p>
                      </div>
                      <Badge variant="secondary">{suite.status}</Badge>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Ruler className="h-3 w-3" />
                        {suite.size_sqft} sqft
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {suite.capacity} persons
                      </span>
                    </div>

                    <div className="pt-2 border-t">
                      <p className="text-lg font-bold text-primary">
                        {formatPrice(suite.price_monthly)}
                        <span className="text-sm font-normal text-muted-foreground">/month</span>
                      </p>
                    </div>

                    {suite.features && suite.features.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-2">
                        {suite.features.slice(0, 3).map((feature, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                        {suite.features.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{suite.features.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SuiteSelectionStep;
