
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FilterOptions } from '../types';
import { Button } from '@/components/ui/button';
import { X, Filter } from 'lucide-react';

interface FilterBarProps {
  filterOptions: FilterOptions;
  onFilterChange: (key: keyof FilterOptions, value: string) => void; // This should match updateFilterOption 
  onResetFilters: () => void;
  uniqueCompanies: string[];
  isFiltersActive: boolean;
}

const FilterBar: React.FC<FilterBarProps> = ({ 
  filterOptions, 
  onFilterChange, 
  onResetFilters, 
  uniqueCompanies,
  isFiltersActive
}) => {
  return (
    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 mb-4 items-start sm:items-center">
      <div className="flex items-center space-x-1">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Filters:</span>
      </div>
      
      <div className="flex flex-wrap gap-2">
        <Select
          value={filterOptions.status || ""}
          onValueChange={(value) => onFilterChange('status', value)}
        >
          <SelectTrigger className="h-8 w-[130px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="lead">Lead</SelectItem>
            <SelectItem value="prospect">Prospect</SelectItem>
            <SelectItem value="customer">Customer</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filterOptions.company || ""}
          onValueChange={(value) => onFilterChange('company', value)}
        >
          <SelectTrigger className="h-8 w-[150px]">
            <SelectValue placeholder="Company" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Companies</SelectItem>
            {uniqueCompanies.map(company => (
              <SelectItem key={company} value={company}>{company}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        {isFiltersActive && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onResetFilters}
            className="h-8 px-2"
          >
            <X className="h-4 w-4 mr-1" />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
};

export default FilterBar;
