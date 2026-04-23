
import React from 'react';
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Filter, X } from 'lucide-react';
import { format } from 'date-fns';
import { AnalyticsFilters as AnalyticsFiltersType } from '@/types/analytics';

interface AnalyticsFiltersProps {
  filters: AnalyticsFiltersType;
  onFiltersChange: (filters: AnalyticsFiltersType) => void;
}

export const AnalyticsFilters: React.FC<AnalyticsFiltersProps> = ({
  filters,
  onFiltersChange
}) => {
  const updateDateRange = (type: 'preset' | 'custom', value?: any) => {
    if (type === 'preset') {
      onFiltersChange({
        ...filters,
        dateRange: { type: 'preset', preset: value }
      });
    } else {
      onFiltersChange({
        ...filters,
        dateRange: { type: 'custom', start: value.start, end: value.end }
      });
    }
  };

  const addServiceFilter = (serviceId: string) => {
    const currentServices = filters.services || [];
    if (!currentServices.includes(serviceId)) {
      onFiltersChange({
        ...filters,
        services: [...currentServices, serviceId]
      });
    }
  };

  const removeServiceFilter = (serviceId: string) => {
    const currentServices = filters.services || [];
    onFiltersChange({
      ...filters,
      services: currentServices.filter(id => id !== serviceId)
    });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      dateRange: { type: 'preset', preset: 'last_30_days' }
    });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.services?.length) count += filters.services.length;
    if (filters.users?.length) count += filters.users.length;
    if (filters.locations?.length) count += filters.locations.length;
    return count;
  };

  return (
    <div className="flex items-center gap-2">
      {/* Date Range Filter */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm">
            <CalendarIcon className="h-4 w-4 mr-2" />
            {filters.dateRange.type === 'preset' 
              ? filters.dateRange.preset?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
              : 'Custom Range'
            }
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-4 space-y-4">
            <div>
              <Label className="text-sm font-medium">Quick Ranges</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {[
                  { value: 'today', label: 'Today' },
                  { value: 'yesterday', label: 'Yesterday' },
                  { value: 'last_7_days', label: 'Last 7 days' },
                  { value: 'last_30_days', label: 'Last 30 days' },
                  { value: 'last_90_days', label: 'Last 90 days' },
                  { value: 'last_year', label: 'Last year' }
                ].map((range) => (
                  <Button
                    key={range.value}
                    variant={filters.dateRange.preset === range.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateDateRange('preset', range.value)}
                    className="text-xs"
                  >
                    {range.label}
                  </Button>
                ))}
              </div>
            </div>
            
            <div>
              <Label className="text-sm font-medium">Custom Range</Label>
              <Calendar
                mode="range"
                selected={{
                  from: filters.dateRange.start ? new Date(filters.dateRange.start) : undefined,
                  to: filters.dateRange.end ? new Date(filters.dateRange.end) : undefined
                }}
                onSelect={(range) => {
                  if (range?.from && range?.to) {
                    updateDateRange('custom', {
                      start: range.from.toISOString(),
                      end: range.to.toISOString()
                    });
                  }
                }}
                className="rounded-md border"
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* Additional Filters */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {getActiveFiltersCount() > 0 && (
              <Badge variant="secondary" className="ml-2">
                {getActiveFiltersCount()}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Filters</h4>
              {getActiveFiltersCount() > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearAllFilters}
                >
                  Clear all
                </Button>
              )}
            </div>
            
            <div>
              <Label className="text-sm font-medium">Services</Label>
              <Select onValueChange={addServiceFilter}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Add service filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="virtual_office">Virtual Office</SelectItem>
                  <SelectItem value="business_setup">Business Setup</SelectItem>
                  <SelectItem value="digital_tools">Digital Tools</SelectItem>
                  <SelectItem value="physical_office">Physical Office</SelectItem>
                </SelectContent>
              </Select>
              
              {filters.services && filters.services.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {filters.services.map((serviceId) => (
                    <Badge 
                      key={serviceId} 
                      variant="secondary"
                      className="text-xs"
                    >
                      {serviceId.replace(/_/g, ' ')}
                      <button
                        onClick={() => removeServiceFilter(serviceId)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default AnalyticsFilters;
