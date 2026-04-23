import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MoreHorizontal, Filter, Download, RefreshCw } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export interface DataPanelAction {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary';
}

export interface DataPanelFilter {
  key: string;
  label: string;
  value: string;
  onRemove: () => void;
}

export interface DataPanelProps {
  title: string;
  subtitle?: string;
  badge?: {
    text: string;
    variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  };
  actions?: DataPanelAction[];
  filters?: DataPanelFilter[];
  showRefresh?: boolean;
  showDownload?: boolean;
  showFilter?: boolean;
  onRefresh?: () => void;
  onDownload?: () => void;
  onFilter?: () => void;
  isLoading?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const DataPanel: React.FC<DataPanelProps> = ({
  title,
  subtitle,
  badge,
  actions = [],
  filters = [],
  showRefresh = false,
  showDownload = false,
  showFilter = false,
  onRefresh,
  onDownload,
  onFilter,
  isLoading = false,
  children,
  className,
}) => {
  return (
    <Card className={cn('premium-card h-full flex flex-col', className)}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div>
              <CardTitle className="text-lg font-semibold">
                {title}
              </CardTitle>
              {subtitle && (
                <p className="text-sm text-muted-foreground mt-1">
                  {subtitle}
                </p>
              )}
            </div>
            {badge && (
              <Badge variant={badge.variant || 'default'}>
                {badge.text}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {showRefresh && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                disabled={isLoading}
                className="h-8 w-8 p-0"
              >
                <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} />
              </Button>
            )}
            
            {showFilter && (
              <Button
                variant="outline"
                size="sm"
                onClick={onFilter}
                className="h-8 w-8 p-0"
              >
                <Filter className="h-4 w-4" />
              </Button>
            )}
            
            {showDownload && (
              <Button
                variant="outline"
                size="sm"
                onClick={onDownload}
                className="h-8 w-8 p-0"
              >
                <Download className="h-4 w-4" />
              </Button>
            )}
            
            {actions.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {actions.map((action, index) => (
                    <DropdownMenuItem
                      key={index}
                      onClick={action.onClick}
                      className="flex items-center space-x-2"
                    >
                      {action.icon}
                      <span>{action.label}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {filters.length > 0 && (
          <>
            <Separator className="my-3" />
            <div className="flex items-center space-x-2 flex-wrap gap-2">
              <span className="text-xs text-muted-foreground">Filters:</span>
              {filters.map((filter) => (
                <Badge
                  key={filter.key}
                  variant="secondary"
                  className="text-xs cursor-pointer hover:bg-secondary/80"
                  onClick={filter.onRemove}
                >
                  {filter.label}: {filter.value} ×
                </Badge>
              ))}
            </div>
          </>
        )}
      </CardHeader>
      
      <CardContent className="flex-1 pt-0">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
};