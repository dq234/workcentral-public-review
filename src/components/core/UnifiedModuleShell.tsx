import React, { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, Filter, BarChart3, Plus, Settings, 
  MoreHorizontal, RefreshCw, Download, Upload, 
  Calendar, Bell, HelpCircle, Eye
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { EmptyState } from '@/components/ui/empty-state';

export interface ModuleMetric {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  trend?: string;
  description?: string;
  clickable?: boolean;
  onClick?: () => void;
}

export interface ModuleTab {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  count?: number;
  content: ReactNode;
}

export interface ModuleAction {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  variant?: 'default' | 'outline' | 'ghost' | 'secondary';
  onClick: () => void;
  disabled?: boolean;
}

export interface UnifiedModuleShellProps {
  /** Module title and branding */
  title: string;
  description: string;
  subtitle?: string;
  
  /** Metrics cards at the top */
  metrics: ModuleMetric[];
  
  /** Main content tabs */
  tabs: ModuleTab[];
  defaultTab?: string;
  
  /** Header actions */
  primaryAction?: ModuleAction;
  secondaryActions?: ModuleAction[];
  
  /** Search and filtering */
  showSearch?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  showFilters?: boolean;
  filterOptions?: Array<{ label: string; value: string; count?: number }>;
  selectedFilter?: string;
  onFilterChange?: (value: string) => void;
  
  /** Loading and error states */
  isLoading?: boolean;
  error?: string;
  
  /** Additional customization */
  headerGradient?: string;
  className?: string;
  children?: ReactNode;
}

export const UnifiedModuleShell: React.FC<UnifiedModuleShellProps> = ({
  title,
  description,
  subtitle,
  metrics,
  tabs,
  defaultTab,
  primaryAction,
  secondaryActions = [],
  showSearch = true,
  searchPlaceholder = "Search...",
  searchValue = "",
  onSearchChange,
  showFilters = true,
  filterOptions = [],
  selectedFilter = "all",
  onFilterChange,
  isLoading = false,
  error,
  headerGradient = "from-blue-600 to-purple-600",
  className,
  children
}) => {
  if (error) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const renderMetrics = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card 
                className={cn(
                  "transition-all duration-200 border-l-4 border-l-primary/20 hover:shadow-lg",
                  metric.clickable && "cursor-pointer hover:scale-105"
                )}
                onClick={metric.onClick}
              >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {metric.title}
                  </CardTitle>
                  <Icon className={cn("h-4 w-4", metric.color)} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metric.value}</div>
                  <div className="flex items-center justify-between mt-1">
                    {metric.description && (
                      <p className="text-xs text-muted-foreground">{metric.description}</p>
                    )}
                    {metric.trend && (
                      <Badge variant="outline" className="text-xs font-medium">
                        {metric.trend}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    );
  };

  const renderSearchAndFilters = () => {
    if (!showSearch && !showFilters) return null;

    return (
      <div className="flex flex-col md:flex-row gap-4">
        {showSearch && (
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              className="pl-10"
            />
          </div>
        )}
        
        {showFilters && (
          <div className="flex gap-2 flex-wrap">
            {filterOptions.map((option) => (
              <Button
                key={option.value}
                variant={selectedFilter === option.value ? "default" : "outline"}
                size="sm"
                onClick={() => onFilterChange?.(option.value)}
                className="flex items-center gap-1"
              >
                {option.label}
                {option.count !== undefined && (
                  <Badge variant="secondary" className="ml-1 text-xs">
                    {option.count}
                  </Badge>
                )}
              </Button>
            ))}
            
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Advanced Filters
            </Button>
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn("p-6 space-y-6", className)}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={cn(
            "text-3xl font-bold bg-gradient-to-r bg-clip-text text-transparent",
            headerGradient
          )}>
            {title}
          </h1>
          <p className="text-muted-foreground">{description}</p>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {secondaryActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Button
                key={index}
                variant={action.variant || "outline"}
                size="sm"
                onClick={action.onClick}
                disabled={action.disabled}
                className="flex items-center gap-2"
              >
                <Icon className="h-4 w-4" />
                {action.label}
              </Button>
            );
          })}
          
          {primaryAction && (
            <Button
              onClick={primaryAction.onClick}
              disabled={primaryAction.disabled}
              className="flex items-center gap-2"
            >
              {primaryAction.icon && (
                <primaryAction.icon className="h-4 w-4" />
              )}
              {primaryAction.label}
            </Button>
          )}
        </div>
      </div>

      {/* Metrics */}
      {renderMetrics()}

      {/* Search and Filters */}
      {renderSearchAndFilters()}

      {/* Main Content */}
      {children ? (
        children
      ) : tabs.length > 0 ? (
        <Tabs defaultValue={defaultTab || tabs[0]?.id} className="space-y-6">
          <TabsList className={cn(
            "grid w-full",
            tabs.length <= 6 ? `grid-cols-${tabs.length}` : "grid-cols-6"
          )}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <TabsTrigger 
                  key={tab.id} 
                  value={tab.id} 
                  className="flex items-center gap-2"
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {tab.label}
                  {tab.count !== undefined && (
                    <Badge variant="secondary" className="ml-1 text-xs">
                      {tab.count}
                    </Badge>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>
          
          {tabs.map((tab) => (
            <TabsContent key={tab.id} value={tab.id} className="space-y-6">
              {tab.content}
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <EmptyState
          icon={HelpCircle}
          title="No Content Available"
          description="This module is being configured."
        />
      )}
    </div>
  );
};

export default UnifiedModuleShell;