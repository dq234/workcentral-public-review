import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Settings, Package, Users, AlertTriangle, Check, Loader2, Info } from 'lucide-react';
import { useServiceConfigurations, useToggleService } from '@/hooks/dashboard/usePlatformInsights';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface ServiceManagerProps {
  className?: string;
}

export const ServiceManager: React.FC<ServiceManagerProps> = ({ className }) => {
  const { data: services = [], isLoading } = useServiceConfigurations();
  const toggleMutation = useToggleService();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Service Manager
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-2">Loading services...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // No services found - show empty state
  if (services.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Service Manager
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Info className="h-12 w-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">No services configured</p>
            <p className="text-sm">Services will appear here once configured in the database.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleToggleService = async (serviceId: string, currentEnabled: boolean) => {
    toggleMutation.mutate({ serviceId, currentEnabled });
  };

  const getStatusColor = (enabled: boolean, health: string) => {
    if (!enabled) return 'bg-gray-100 text-gray-800';
    switch (health) {
      case 'healthy':
        return 'bg-green-100 text-green-800';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800';
      case 'down':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getHealthIcon = (health: string, enabled: boolean) => {
    if (!enabled) return <Settings className="h-4 w-4 text-gray-500" />;
    switch (health) {
      case 'healthy':
        return <Check className="h-4 w-4 text-green-500" />;
      case 'degraded':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'down':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Settings className="h-4 w-4 text-blue-500" />;
    }
  };

  const getStatusLabel = (enabled: boolean, health: string) => {
    if (!enabled) return 'Disabled';
    switch (health) {
      case 'healthy': return 'Healthy';
      case 'degraded': return 'Degraded';
      case 'down': return 'Down';
      default: return 'Unknown';
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Service Manager
        </CardTitle>
        <Badge variant="outline" className="text-xs">
          {services.filter(s => s.is_enabled).length} / {services.length} Active
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {services.map((service) => (
            <div
              key={service.id}
              className="p-4 border rounded-lg hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getHealthIcon(service.health_status, service.is_enabled)}
                  <h4 className="font-medium">{service.name}</h4>
                  <Badge variant="outline" className="text-xs">
                    {service.category}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${getStatusColor(service.is_enabled, service.health_status)}`}>
                    {getStatusLabel(service.is_enabled, service.health_status)}
                  </Badge>
                  <Switch
                    checked={service.is_enabled}
                    onCheckedChange={() => handleToggleService(service.id, service.is_enabled)}
                    disabled={toggleMutation.isPending}
                  />
                  {toggleMutation.isPending && toggleMutation.variables?.serviceId === service.id && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                </div>
              </div>
              
              {service.description && (
                <p className="text-sm text-muted-foreground mb-3">{service.description}</p>
              )}
              
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Last updated: {new Date(service.updated_at).toLocaleDateString()}</span>
                <span>•</span>
                <span>Key: {service.service_key}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Stats - Real Data Only */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {services.filter(s => s.is_enabled).length}
            </div>
            <p className="text-xs text-muted-foreground">Active Services</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {services.filter(s => s.health_status === 'healthy' && s.is_enabled).length}
            </div>
            <p className="text-xs text-muted-foreground">Healthy</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {services.filter(s => s.health_status === 'degraded' || s.health_status === 'down').length}
            </div>
            <p className="text-xs text-muted-foreground">Needs Attention</p>
          </div>
        </div>

        {/* Service Analytics Notice */}
        <div className="mt-4 p-3 bg-muted/30 rounded-lg border border-dashed">
          <p className="text-sm text-muted-foreground text-center">
            <Info className="h-4 w-4 inline-block mr-1 -mt-0.5" />
            Service analytics are being enhanced — insights will appear here automatically.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceManager;
