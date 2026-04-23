
import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { ArrowDownAZ, ArrowUpAZ, ArrowDown10, ArrowUp10, SortDesc } from 'lucide-react';
import { SortField, SortOption } from '../types';

interface SortButtonProps {
  currentSort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const SortButton: React.FC<SortButtonProps> = ({ 
  currentSort, 
  onSortChange 
}) => {
  const sortFields: {label: string; value: SortField}[] = [
    { label: 'Name', value: 'name' },
    { label: 'Company', value: 'company' },
    { label: 'Email', value: 'email' },
    { label: 'Status', value: 'status' },
    { label: 'Last Contacted', value: 'last_contacted' },
    { label: 'Created Date', value: 'created_at' }
  ];

  const getDirectionIcon = (direction: 'asc' | 'desc') => {
    if (currentSort.field === 'created_at' || currentSort.field === 'last_contacted') {
      return direction === 'asc' ? <ArrowUp10 className="h-4 w-4 ml-2" /> : <ArrowDown10 className="h-4 w-4 ml-2" />;
    }
    return direction === 'asc' ? <ArrowUpAZ className="h-4 w-4 ml-2" /> : <ArrowDownAZ className="h-4 w-4 ml-2" />;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8">
          <SortDesc className="h-4 w-4 mr-1" />
          Sort by: {sortFields.find(f => f.value === currentSort.field)?.label}
          {getDirectionIcon(currentSort.order)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[200px]">
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {sortFields.map((field) => (
          <React.Fragment key={field.value}>
            <DropdownMenuItem 
              onClick={() => onSortChange({ field: field.value, order: 'asc' })}
              className="justify-between"
            >
              {field.label}
              <ArrowUpAZ className="h-4 w-4" />
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onSortChange({ field: field.value, order: 'desc' })}
              className="justify-between"
            >
              {field.label}
              <ArrowDownAZ className="h-4 w-4" />
            </DropdownMenuItem>
            {field.value !== sortFields[sortFields.length - 1].value && (
              <DropdownMenuSeparator />
            )}
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default SortButton;
