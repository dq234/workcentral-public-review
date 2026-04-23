import React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'outline' | 'secondary';
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  className,
  size = 'md'
}) => {
  const sizeClasses = {
    sm: {
      container: 'py-8 px-4',
      icon: 'h-8 w-8',
      title: 'text-sm font-medium',
      description: 'text-xs',
      spacing: 'space-y-3'
    },
    md: {
      container: 'py-12 px-6',
      icon: 'h-12 w-12',
      title: 'text-lg font-semibold',
      description: 'text-sm',
      spacing: 'space-y-4'
    },
    lg: {
      container: 'py-16 px-8',
      icon: 'h-16 w-16',
      title: 'text-xl font-semibold',
      description: 'text-base',
      spacing: 'space-y-6'
    }
  };

  const styles = sizeClasses[size];

  return (
    <div className={cn(
      'flex flex-col items-center justify-center text-center',
      styles.container,
      styles.spacing,
      className
    )}>
      {Icon && (
        <div className="flex items-center justify-center rounded-full bg-muted p-4">
          <Icon className={cn(styles.icon, 'text-muted-foreground')} />
        </div>
      )}
      
      <div className="space-y-2">
        <h3 className={cn(styles.title, 'text-foreground')}>
          {title}
        </h3>
        {description && (
          <p className={cn(styles.description, 'text-muted-foreground max-w-md')}>
            {description}
          </p>
        )}
      </div>

      {(action || secondaryAction) && (
        <div className="flex flex-col sm:flex-row gap-3">
          {action && (
            <Button
              onClick={action.onClick}
              variant={action.variant || 'default'}
            >
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button
              onClick={secondaryAction.onClick}
              variant="outline"
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

// Pre-built empty states for common scenarios
import { 
  FileText, 
  Users, 
  Settings, 
  Search,
  Database,
  Mail,
  Calendar,
  ShoppingCart,
  BarChart3,
  Folder,
  MessageSquare,
  Bell,
  Star,
  Archive
} from 'lucide-react';

export const NoDataEmptyState = ({ onRefresh }: { onRefresh?: () => void }) => (
  <EmptyState
    icon={Database}
    title="No data available"
    description="There's no data to display at the moment. Check back later or refresh to try again."
    action={onRefresh ? {
      label: "Refresh",
      onClick: onRefresh
    } : undefined}
  />
);

export const NoSearchResultsEmptyState = ({ query, onClear }: { query?: string; onClear?: () => void }) => (
  <EmptyState
    icon={Search}
    title="No results found"
    description={query ? `No results found for "${query}". Try different keywords or filters.` : "No results match your current filters."}
    action={onClear ? {
      label: "Clear filters",
      onClick: onClear,
      variant: "outline"
    } : undefined}
  />
);

export const NoItemsEmptyState = ({ 
  itemType, 
  onCreateNew 
}: { 
  itemType: string; 
  onCreateNew?: () => void; 
}) => (
  <EmptyState
    icon={FileText}
    title={`No ${itemType} yet`}
    description={`You haven't created any ${itemType} yet. Get started by creating your first one.`}
    action={onCreateNew ? {
      label: `Create ${itemType}`,
      onClick: onCreateNew
    } : undefined}
  />
);

export const AccessDeniedEmptyState = () => (
  <EmptyState
    icon={Settings}
    title="Access denied"
    description="You don't have permission to view this content. Contact your administrator if you need access."
    size="lg"
  />
);

export const MaintenanceEmptyState = () => (
  <EmptyState
    icon={Settings}
    title="Under maintenance"
    description="This feature is temporarily unavailable while we perform maintenance. Please try again later."
    size="lg"
  />
);