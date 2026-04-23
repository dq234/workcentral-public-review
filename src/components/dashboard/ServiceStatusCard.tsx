
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ExternalLink, Settings, AlertCircle } from 'lucide-react';

interface ServiceStatusCardProps {
  service: {
    id: string;
    name: string;
    status: 'active' | 'inactive' | 'pending' | 'suspended';
    progress?: number;
    lastUpdated: string;
    description: string;
    actionRequired?: boolean;
    nextBilling?: string;
  };
  onManage: (serviceId: string) => void;
}

const ServiceStatusCard: React.FC<ServiceStatusCardProps> = ({ service, onManage }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-gray-500';
      case 'pending': return 'bg-yellow-500';
      case 'suspended': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'inactive': return 'secondary';
      case 'pending': return 'outline';
      case 'suspended': return 'destructive';
      default: return 'secondary';
    }
  };

  return (
    <Card className={`transition-shadow hover:shadow-md ${service.actionRequired ? 'border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-950/20' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${getStatusColor(service.status)}`} />
            {service.name}
          </CardTitle>
          {service.actionRequired && (
            <AlertCircle className="h-5 w-5 text-orange-500" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={getStatusVariant(service.status)}>
            {service.status}
          </Badge>
          <span className="text-sm text-muted-foreground">
            Updated: {service.lastUpdated}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {service.description}
        </p>
        
        {service.progress !== undefined && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Setup Progress</span>
              <span>{service.progress}%</span>
            </div>
            <Progress value={service.progress} className="h-2" />
          </div>
        )}

        {service.nextBilling && (
          <div className="text-sm">
            <span className="text-muted-foreground">Next billing: </span>
            <span className="font-medium">{service.nextBilling}</span>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onManage(service.id)}
            className="flex-1"
          >
            <Settings className="h-4 w-4 mr-2" />
            Manage
          </Button>
          <Button variant="outline" size="sm">
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>

        {service.actionRequired && (
          <div className="bg-orange-100 dark:bg-orange-950/50 p-3 rounded-lg border border-orange-200 dark:border-orange-800">
            <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
              Action Required
            </p>
            <p className="text-sm text-orange-700 dark:text-orange-300">
              Please complete the pending setup tasks to activate this service.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ServiceStatusCard;
