
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LocationInfo } from "@/types/workspace";
import { MapPin, Calendar, Users } from "lucide-react";

interface SearchFiltersProps {
  selectedLocation: string;
  setSelectedLocation: (location: string) => void;
  locations?: LocationInfo[];
}

const SearchFilters: React.FC<SearchFiltersProps> = ({
  selectedLocation,
  setSelectedLocation,
  locations = []
}) => {
  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <MapPin className="h-5 w-5 text-gray-500" />
          <div className="flex-1">
            <label htmlFor="location-select" className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Location
            </label>
            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue placeholder="Select a location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {Array.isArray(locations) && locations.map((location) => (
                  <SelectItem key={location.id} value={location.id}>
                    {location.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SearchFilters;
