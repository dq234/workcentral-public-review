import React from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Filter, Grid, List, SortAsc } from 'lucide-react';
import { CoursesFilters } from '@/services/courseService';

interface CourseFiltersProps {
  filters: CoursesFilters;
  onFiltersChange: (filters: CoursesFilters) => void;
  viewMode: 'grid' | 'table';
  onViewModeChange: (mode: 'grid' | 'table') => void;
}

export const CourseFilters: React.FC<CourseFiltersProps> = ({
  filters,
  onFiltersChange,
  viewMode,
  onViewModeChange
}) => {
  const activeFiltersCount = Object.keys(filters).filter(key => 
    filters[key as keyof CoursesFilters] !== undefined && 
    filters[key as keyof CoursesFilters] !== ''
  ).length;

  const clearFilters = () => {
    onFiltersChange({});
  };

  return (
    <div className="flex items-center gap-2">
      {/* Active Filters Count */}
      {activeFiltersCount > 0 && (
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            {activeFiltersCount} filter{activeFiltersCount > 1 ? 's' : ''}
          </Badge>
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear
          </Button>
        </div>
      )}

      {/* Difficulty Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="h-4 w-4" />
            Difficulty
            {filters.difficulty && (
              <Badge variant="secondary" className="ml-1">
                {filters.difficulty}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Filter by Difficulty</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, difficulty: undefined })}
          >
            All Levels
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, difficulty: 'beginner' })}
          >
            Beginner
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, difficulty: 'intermediate' })}
          >
            Intermediate
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, difficulty: 'advanced' })}
          >
            Advanced
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, difficulty: 'expert' })}
          >
            Expert
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Price Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            Price
            {filters.price_range && (
              <Badge variant="secondary" className="ml-1">
                {filters.price_range}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Filter by Price</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, price_range: undefined })}
          >
            All Prices
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, price_range: 'free' })}
          >
            Free
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, price_range: 'paid' })}
          >
            Paid ($1-$299)
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, price_range: 'premium' })}
          >
            Premium ($300+)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Sort Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <SortAsc className="h-4 w-4" />
            Sort
            {filters.sort_by && (
              <Badge variant="secondary" className="ml-1">
                {filters.sort_by.replace('_', ' ')}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Sort by</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, sort_by: undefined })}
          >
            Default
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, sort_by: 'newest' })}
          >
            Newest
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, sort_by: 'popular' })}
          >
            Most Popular
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, sort_by: 'price_low' })}
          >
            Price: Low to High
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, sort_by: 'price_high' })}
          >
            Price: High to Low
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onFiltersChange({ ...filters, sort_by: 'rating' })}
          >
            Highest Rated
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* View Mode Toggle */}
      <div className="flex items-center border rounded-md">
        <Button
          variant={viewMode === 'grid' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onViewModeChange('grid')}
          className="rounded-r-none"
        >
          <Grid className="h-4 w-4" />
        </Button>
        <Button
          variant={viewMode === 'table' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onViewModeChange('table')}
          className="rounded-l-none"
        >
          <List className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};