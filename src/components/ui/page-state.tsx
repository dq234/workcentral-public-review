import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, AlertTriangle, FileQuestion, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PageLoadingStateProps {
  title?: string;
  description?: string;
  className?: string;
}

export function PageLoadingState({ 
  title = 'Loading...', 
  description = 'Please wait while we fetch your data.',
  className 
}: PageLoadingStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center min-h-[400px] p-8', className)}>
      <div className="flex flex-col items-center space-y-4 text-center">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
          <div className="relative bg-primary/10 rounded-full p-4">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground max-w-md">{description}</p>
        </div>
      </div>
      
      {/* Skeleton preview for anticipated content */}
      <Card className="w-full max-w-2xl mt-8 border-dashed">
        <CardContent className="p-6 space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
          </div>
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface PageEmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ElementType;
  className?: string;
}

export function PageEmptyState({ 
  title, 
  description, 
  actionLabel, 
  onAction,
  icon: Icon = FileQuestion,
  className 
}: PageEmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center min-h-[400px] p-8', className)}>
      <Card className="max-w-md w-full border-dashed bg-muted/30">
        <CardContent className="flex flex-col items-center text-center p-8 space-y-4">
          <div className="bg-muted rounded-full p-4">
            <Icon className="h-10 w-10 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            {description && (
              <p className="text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {actionLabel && onAction && (
            <Button onClick={onAction} className="mt-2">
              {actionLabel}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface PageErrorStateProps {
  title?: string;
  description?: string;
  error?: string;
  actionLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export function PageErrorState({ 
  title = 'Something went wrong', 
  description = 'We encountered an error while loading this page.',
  error,
  actionLabel = 'Try Again',
  onRetry,
  className 
}: PageErrorStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center min-h-[400px] p-8', className)}>
      <Alert variant="destructive" className="max-w-md">
        <AlertTriangle className="h-5 w-5" />
        <AlertTitle className="ml-2">{title}</AlertTitle>
        <AlertDescription className="ml-2 mt-2">
          <p>{description}</p>
          {error && (
            <pre className="mt-2 p-2 bg-destructive/10 rounded text-xs overflow-auto max-h-24">
              {error}
            </pre>
          )}
          {onRetry && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onRetry} 
              className="mt-4"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              {actionLabel}
            </Button>
          )}
        </AlertDescription>
      </Alert>
    </div>
  );
}

// Convenience component that handles all three states
interface PageStateContainerProps<T> {
  loading: boolean;
  error?: string | null;
  data: T | null | undefined;
  isEmpty?: (data: T) => boolean;
  loadingTitle?: string;
  loadingDescription?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  onRetry?: () => void;
  children: (data: T) => React.ReactNode;
  className?: string;
}

export function PageStateContainer<T>({
  loading,
  error,
  data,
  isEmpty,
  loadingTitle,
  loadingDescription,
  emptyTitle = 'No data available',
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  onRetry,
  children,
  className
}: PageStateContainerProps<T>) {
  if (loading) {
    return <PageLoadingState title={loadingTitle} description={loadingDescription} className={className} />;
  }

  if (error) {
    return <PageErrorState error={error} onRetry={onRetry} className={className} />;
  }

  if (!data || (isEmpty && isEmpty(data))) {
    return (
      <PageEmptyState 
        title={emptyTitle} 
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
        className={className}
      />
    );
  }

  return <>{children(data)}</>;
}
