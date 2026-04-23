
import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadingSpinner } from './LoadingSpinner';

interface OptimizedLoadingPageProps {
  type?: 'dashboard' | 'auth' | 'workspace' | 'full';
  message?: string;
}

export const OptimizedLoadingPage: React.FC<OptimizedLoadingPageProps> = ({ 
  type = 'full', 
  message = 'Loading WorkCentral...' 
}) => {
  if (type === 'dashboard') {
    return (
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (type === 'auth') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-4 text-center">
          <LoadingSpinner size="lg" />
          <p className="text-sm text-muted-foreground">Authenticating...</p>
        </div>
      </div>
    );
  }

  if (type === 'workspace') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-4 text-center">
          <LoadingSpinner size="lg" />
          <p className="text-sm text-muted-foreground">Setting up workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="space-y-4 text-center">
        <LoadingSpinner size="lg" />
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  );
};
