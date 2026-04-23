
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Settings, 
  Server, 
  Globe, 
  Shield, 
  CheckCircle, 
  AlertCircle,
  Activity,
  Zap,
  FileSignature,
  Mail
} from 'lucide-react';
import { useTenant } from '@/contexts/TenantContext';
import { useWorkspaceServices, useServiceMetrics } from '@/hooks/admin/useWorkspaceServices';
import { Alert, AlertDescription } from '@/components/ui/alert';

const ServiceManagement: React.FC = () => {
  const { tenantId, tenantName } = useTenant();
  
  const { 
    data: services, 
    isLoading: servicesLoading, 
    error: servicesError 
  } = useWorkspaceServices(tenantId);

  const { 
    data: metrics, 
    isLoading: metricsLoading, 
    error: metricsError 
  } = useServiceMetrics(tenantId);

  const toggleService = (serviceId: string) => {
    // This would typically update the service status via mutation
    console.log('Toggle service:', serviceId);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'maintenance':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'maintenance':
        return 'secondary';
      default:
        return 'destructive';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Service Management</h1>
        <p className="text-muted-foreground">
          Configure and monitor services for {tenantName}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Services</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{metrics?.activeServices || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">
              Currently running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Usage</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{metrics?.avgUsage || 0}%</div>
            )}
            <p className="text-xs text-muted-foreground">
              Resource utilization
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Health Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {metricsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{metrics?.healthScore || 0}%</div>
            )}
            <p className="text-xs text-muted-foreground">
              System uptime
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Service Configuration</CardTitle>
          <CardDescription>
            Manage your organization's service integrations and settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {servicesLoading ? (
              // Loading skeletons
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Skeleton className="h-12 w-12 rounded-lg" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-48" />
                      <Skeleton className="h-2 w-24" />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-6 w-12" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </div>
              ))
            ) : servicesError ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Failed to load services. Please try again later.
                </AlertDescription>
              </Alert>
            ) : (
              services?.map((service) => {
                const getIcon = (name: string) => {
                  if (name.includes('DocuSign')) return FileSignature;
                  if (name.includes('Email')) return Mail;
                  if (name.includes('Virtual')) return Globe;
                  return Server;
                };
                const Icon = getIcon(service.name);
                
                return (
                  <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-muted rounded-lg">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium">{service.name}</h4>
                          {getStatusIcon(service.status)}
                          <Badge variant={getStatusBadgeVariant(service.status)}>
                            {service.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{service.description}</p>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-xs text-muted-foreground">
                            Usage: {service.usage_percentage || 0}%
                          </span>
                          <div className="w-24 h-2 bg-muted rounded">
                            <div 
                              className="h-full bg-primary rounded"
                              style={{ width: `${service.usage_percentage || 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={service.enabled}
                        onCheckedChange={() => toggleService(service.id)}
                      />
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4 mr-2" />
                        Configure
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ServiceManagement;
