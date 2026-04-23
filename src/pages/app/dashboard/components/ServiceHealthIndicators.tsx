
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ActivitySquare, AlertCircle, CheckCircle2, Clock, 
  HelpCircle, RefreshCw, ShieldAlert 
} from 'lucide-react';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ServiceHealth {
  id: string;
  name: string;
  status: 'operational' | 'degraded' | 'outage' | 'maintenance';
  lastChecked: string;
  description?: string;
}

const ServiceHealthIndicators: React.FC = () => {
  const [services, setServices] = React.useState<ServiceHealth[]>([
    {
      id: 'business-services',
      name: 'Business Services',
      status: 'operational',
      lastChecked: new Date().toISOString(),
      description: 'All business registration and incorporation services are working normally.'
    },
    {
      id: 'virtual-office',
      name: 'Virtual Office',
      status: 'operational',
      lastChecked: new Date().toISOString(),
      description: 'Mail forwarding, address services, and all virtual office features are working normally.'
    },
    {
      id: 'digital-tools',
      name: 'Digital Tools',
      status: 'operational',
      lastChecked: new Date().toISOString(),
      description: 'All digital tools and integrations are functioning properly.'
    },
    {
      id: 'physical-office',
      name: 'Physical Office',
      status: 'degraded',
      lastChecked: new Date().toISOString(),
      description: 'Some meeting room booking services are experiencing delays.'
    },
    {
      id: 'api-services',
      name: 'API Services',
      status: 'maintenance',
      lastChecked: new Date().toISOString(),
      description: 'Scheduled maintenance in progress. Some integrations may be temporarily unavailable.'
    }
  ]);
  
  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'operational':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'degraded':
        return <AlertCircle className="h-4 w-4 text-amber-500" />;
      case 'outage':
        return <ShieldAlert className="h-4 w-4 text-red-500" />;
      case 'maintenance':
        return <RefreshCw className="h-4 w-4 text-blue-500" />;
      default:
        return <HelpCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };
  
  const getStatusColor = (status: string) => {
    switch(status) {
      case 'operational':
        return 'bg-green-500';
      case 'degraded':
        return 'bg-amber-500';
      case 'outage':
        return 'bg-red-500';
      case 'maintenance':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };
  
  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'operational':
        return 'Operational';
      case 'degraded':
        return 'Degraded Performance';
      case 'outage':
        return 'Service Outage';
      case 'maintenance':
        return 'Under Maintenance';
      default:
        return 'Unknown';
    }
  };
  
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };
  
  const [refreshing, setRefreshing] = React.useState(false);
  
  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setServices(prev => prev.map(service => ({
        ...service,
        lastChecked: new Date().toISOString()
      })));
      setRefreshing(false);
    }, 1000);
  };
  
  return (
    <Card className="border-muted/40 bg-card/60 backdrop-blur-sm">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base flex items-center">
          <ActivitySquare className="h-4 w-4 mr-2 text-primary" />
          Service Health
        </CardTitle>
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 gap-1"
          disabled={refreshing}
          onClick={handleRefresh}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span className="text-xs">Refresh</span>
        </Button>
      </CardHeader>
      <CardContent className="p-3">
        <div className="space-y-2">
          {services.map(service => (
            <TooltipProvider key={service.id}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center p-2 rounded-md bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className={`w-2 h-2 rounded-full ${getStatusColor(service.status)} mr-3`}></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <p className="text-sm font-medium">{service.name}</p>
                        <div className="flex items-center">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatTimeAgo(service.lastChecked)}
                          </span>
                          <span className="ml-2 flex">
                            {getStatusIcon(service.status)}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {getStatusLabel(service.status)}
                      </p>
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="w-80 p-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(service.status)}
                      <p className="font-semibold">{service.name} - {getStatusLabel(service.status)}</p>
                    </div>
                    <p className="text-sm">{service.description}</p>
                    <p className="text-xs text-muted-foreground">Last checked: {new Date(service.lastChecked).toLocaleString()}</p>
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceHealthIndicators;
