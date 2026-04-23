import React from 'react';
import { Loader2, BarChart3, Users, DollarSign, FileText } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export const ModuleLoadingSkeleton = ({ icon: Icon, title }: { icon: React.ElementType, title: string }) => (
  <Card className="border-0 shadow-sm">
    <CardContent className="p-6">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton className="h-8 w-full" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
        </div>
        <Skeleton className="h-4 w-3/4" />
      </div>
    </CardContent>
  </Card>
);

export const TableLoadingSkeleton = () => (
  <div className="space-y-4">
    <div className="flex justify-between items-center">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-10 w-32" />
    </div>
    <div className="border rounded-lg">
      <div className="p-4 border-b">
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-4" />
          ))}
        </div>
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="p-4 border-b last:border-b-0">
          <div className="grid grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, j) => (
              <Skeleton key={j} className="h-4" />
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const AnalyticsLoadingSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-6 w-20" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
    <Card className="border-0 shadow-sm">
      <CardContent className="p-6">
        <Skeleton className="h-6 w-32 mb-4" />
        <Skeleton className="h-64 w-full" />
      </CardContent>
    </Card>
  </div>
);

export const DashboardLoadingSpinner = ({ message = "Loading dashboard..." }: { message?: string }) => (
  <div className="flex flex-col items-center justify-center min-h-64 space-y-4">
    <div className="relative">
      <div className="w-12 h-12 rounded-full border-4 border-primary/20"></div>
      <div className="absolute top-0 left-0 w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
    </div>
    <p className="text-sm text-muted-foreground">{message}</p>
  </div>
);

export const SmartLoadingIndicator = ({ 
  type, 
  message 
}: { 
  type: 'sales' | 'finance' | 'hr' | 'analytics' | 'table' | 'dashboard';
  message?: string;
}) => {
  const config = {
    sales: { icon: Users, title: 'Sales', message: 'Loading sales data...' },
    finance: { icon: DollarSign, title: 'Finance', message: 'Loading financial data...' },
    hr: { icon: Users, title: 'HR', message: 'Loading HR data...' },
    analytics: { icon: BarChart3, title: 'Analytics', message: 'Analyzing data...' },
    table: { icon: FileText, title: 'Data', message: 'Loading records...' },
    dashboard: { icon: BarChart3, title: 'Dashboard', message: 'Loading dashboard...' }
  };

  const { icon: Icon, title, message: defaultMessage } = config[type];

  if (type === 'table') return <TableLoadingSkeleton />;
  if (type === 'analytics') return <AnalyticsLoadingSkeleton />;
  if (type === 'dashboard') return <DashboardLoadingSpinner message={message || defaultMessage} />;
  
  return <ModuleLoadingSkeleton icon={Icon} title={title} />;
};