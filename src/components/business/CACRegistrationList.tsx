import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Building2, Plus, ArrowRight } from 'lucide-react';
import { useCACRegistration } from '@/hooks/useCACRegistration';
import { CACRegistrationTracker } from './CACRegistrationTracker';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  initiated: 'bg-gray-100 text-gray-700',
  documents_pending: 'bg-yellow-100 text-yellow-700',
  documents_submitted: 'bg-blue-100 text-blue-700',
  under_review: 'bg-purple-100 text-purple-700',
  additional_info_required: 'bg-orange-100 text-orange-700',
  approved: 'bg-green-100 text-green-700',
  certificate_ready: 'bg-emerald-100 text-emerald-700',
  completed: 'bg-green-200 text-green-800',
  rejected: 'bg-red-100 text-red-700'
};

interface CACRegistrationListProps {
  onSelect?: (registrationId: string) => void;
  onCreateNew?: () => void;
}

export const CACRegistrationList: React.FC<CACRegistrationListProps> = ({
  onSelect,
  onCreateNew
}) => {
  const { registrations, isLoading, calculateProgress } = useCACRegistration();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <Skeleton className="h-8 w-20" />
              </div>
              <Skeleton className="h-2 w-full mt-4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (registrations.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No CAC Registrations</h3>
          <p className="text-muted-foreground mb-4">
            Start your business registration with the Corporate Affairs Commission
          </p>
          {onCreateNew && (
            <Button onClick={onCreateNew}>
              <Plus className="h-4 w-4 mr-2" />
              Start Registration
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Your CAC Registrations</h3>
        {onCreateNew && (
          <Button size="sm" onClick={onCreateNew}>
            <Plus className="h-4 w-4 mr-2" />
            New Registration
          </Button>
        )}
      </div>
      
      {registrations.map((registration) => {
        const progress = calculateProgress(registration);
        
        return (
          <Card 
            key={registration.id} 
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => onSelect?.(registration.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-medium">{registration.business_name}</h4>
                  <p className="text-sm text-muted-foreground capitalize">
                    {registration.business_type.replace('_', ' ')}
                  </p>
                </div>
                <Badge className={cn("text-xs", statusColors[registration.status])}>
                  {registration.status.replace(/_/g, ' ')}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
              
              <div className="flex items-center justify-between mt-4 pt-3 border-t">
                <span className="text-xs text-muted-foreground">
                  Started {format(new Date(registration.created_at), 'MMM d, yyyy')}
                </span>
                <Button variant="ghost" size="sm" className="h-7">
                  View Details <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default CACRegistrationList;
