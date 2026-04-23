import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

export const CompanySearchSkeleton: React.FC = () => (
  <div className="space-y-4 animate-pulse">
    <div className="space-y-2">
      <div className="h-4 bg-muted rounded w-48" />
      <div className="h-12 bg-muted rounded" />
    </div>
    <div className="space-y-2">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="bg-muted/50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-muted rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

export const HostSelectionSkeleton: React.FC = () => (
  <div className="space-y-4 animate-pulse">
    <div className="space-y-2">
      <div className="h-4 bg-muted rounded w-32" />
      <div className="h-10 bg-muted rounded" />
    </div>
    <Card className="bg-muted/50">
      <CardContent className="p-4 space-y-3">
        <div className="h-5 bg-muted rounded w-40" />
        <div className="h-4 bg-muted rounded w-full" />
        <div className="h-4 bg-muted rounded w-2/3" />
      </CardContent>
    </Card>
  </div>
);

export const FormSubmissionSkeleton: React.FC = () => (
  <div className="space-y-6 animate-pulse">
    <div className="space-y-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="space-y-2">
          <div className="h-4 bg-muted rounded w-24" />
          <div className="h-10 bg-muted rounded" />
        </div>
      ))}
    </div>
    <div className="flex justify-between">
      <div className="h-10 bg-muted rounded w-24" />
      <div className="h-10 bg-muted rounded w-32" />
    </div>
  </div>
);

export const PhotoCaptureSkeleton: React.FC = () => (
  <div className="space-y-4 animate-pulse">
    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
      <div className="w-16 h-16 bg-muted-foreground/20 rounded-full" />
    </div>
    <div className="flex justify-center space-x-2">
      <div className="h-10 w-10 bg-muted rounded-full" />
      <div className="h-10 w-10 bg-muted rounded-full" />
    </div>
  </div>
);

export const LocationStatsSkeleton: React.FC = () => (
  <Card className="bg-muted/50 animate-pulse">
    <CardContent className="p-6 space-y-4">
      <div className="h-6 bg-muted rounded w-48" />
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-8 bg-muted rounded w-16" />
            <div className="h-3 bg-muted rounded w-24" />
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);
