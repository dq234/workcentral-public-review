
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Calendar, Clock, Filter, X } from 'lucide-react';

interface EnhancedSearchFiltersProps {
  selectedLocation: string;
  onLocationChange: (location: string) => void;
  priceRange?: [number, number];
  onPriceRangeChange?: (range: [number, number]) => void;
  capacity?: number;
  onCapacityChange?: (capacity: number) => void;
  amenities?: string[];
  onAmenitiesChange?: (amenities: string[]) => void;
  dateFilter?: string;
  onDateFilterChange?: (date: string) => void;
  onClearFilters: () => void;
}

const EnhancedSearchFilters: React.FC<EnhancedSearchFiltersProps> = ({
  selectedLocation,
  onLocationChange,
  priceRange,
  onPriceRangeChange,
  capacity,
  onCapacityChange,
  amenities = [],
  onAmenitiesChange,
  dateFilter,
  onDateFilterChange,
  onClearFilters,
}) => {
  const locations = [
    { value: 'all', label: 'All Locations' },
    { value: 'lagos-island', label: 'Lagos Island' },
    { value: 'victoria-island', label: 'Victoria Island' },
    { value: 'lekki', label: 'Lekki' },
    { value: 'ikeja', label: 'Ikeja' },
  ];

  const availableAmenities = [
    'WiFi', 'Projector', 'Whiteboard', 'Video Conferencing', 
    'Coffee/Tea', 'Parking', 'Air Conditioning', 'Natural Light',
    'Flipchart', 'Sound System', 'Catering Service'
  ];

  const toggleAmenity = (amenity: string) => {
    if (!onAmenitiesChange) return;
    
    const newAmenities = amenities.includes(amenity)
      ? amenities.filter(a => a !== amenity)
      : [...amenities, amenity];
    onAmenitiesChange(newAmenities);
  };

  const hasActiveFilters = selectedLocation !== 'all' || 
    (priceRange && (priceRange[0] > 0 || priceRange[1] < 100000)) ||
    (capacity && capacity > 0) ||
    amenities.length > 0 ||
    dateFilter;

  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-muted-foreground" />
            <h3 className="text-lg font-semibold">Search & Filter</h3>
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClearFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear All
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          {/* Location Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              Location
            </label>
            <Select value={selectedLocation} onValueChange={onLocationChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {locations.map((location) => (
                  <SelectItem key={location.value} value={location.value}>
                    {location.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Capacity Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-1">
              <Users className="h-4 w-4" />
              Min Capacity
            </label>
            <Input
              type="number"
              placeholder="e.g. 10"
              value={capacity || ''}
              onChange={(e) => onCapacityChange?.(parseInt(e.target.value) || 0)}
              min="1"
              max="100"
            />
          </div>

          {/* Date Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Available Date
            </label>
            <Input
              type="date"
              value={dateFilter || ''}
              onChange={(e) => onDateFilterChange?.(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          {/* Price Range */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-1">
              <Clock className="h-4 w-4" />
              Budget Range
            </label>
            <Select onValueChange={(value) => {
              const ranges = {
                'low': [0, 15000] as [number, number],
                'mid': [15000, 30000] as [number, number],
                'high': [30000, 100000] as [number, number],
                'all': [0, 100000] as [number, number],
              };
              onPriceRangeChange?.(ranges[value as keyof typeof ranges]);
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Any budget" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Budget</SelectItem>
                <SelectItem value="low">₦0 - ₦15,000</SelectItem>
                <SelectItem value="mid">₦15,000 - ₦30,000</SelectItem>
                <SelectItem value="high">₦30,000+</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Amenities Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Amenities</label>
          <div className="flex flex-wrap gap-2">
            {availableAmenities.map((amenity) => (
              <Badge
                key={amenity}
                variant={amenities.includes(amenity) ? "default" : "outline"}
                className="cursor-pointer hover:bg-primary/10"
                onClick={() => toggleAmenity(amenity)}
              >
                {amenity}
                {amenities.includes(amenity) && (
                  <X className="h-3 w-3 ml-1" />
                )}
              </Badge>
            ))}
          </div>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Active filters:</span>
              {selectedLocation !== 'all' && (
                <Badge variant="secondary">
                  {locations.find(l => l.value === selectedLocation)?.label}
                </Badge>
              )}
              {capacity && capacity > 0 && (
                <Badge variant="secondary">Min {capacity} people</Badge>
              )}
              {dateFilter && (
                <Badge variant="secondary">
                  {new Date(dateFilter).toLocaleDateString()}
                </Badge>
              )}
              {amenities.map(amenity => (
                <Badge key={amenity} variant="secondary">{amenity}</Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EnhancedSearchFilters;
