import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Tag,
  User,
  CheckCircle,
  Clock,
  AlertCircle,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { CustomerEntitlementPanel } from '@/components/admin/CustomerEntitlementPanel';

interface Customer {
  id: string;
  business_name?: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: any;
  workspace_id?: string;
  status?: string;
  type?: string;
  tags?: string[];
  custom_fields?: any;
  created_at: string;
  updated_at?: string;
}

interface CustomerMigration {
  id: string;
  customer_id: string;
  user_id?: string;
  workspace_id?: string;
  migration_status: string;
  saas_tier: string;
  onboarding_step: number;
  trial_ends_at?: string;
  migration_data?: any;
  created_at: string;
  updated_at: string;
}

interface OnboardingStep {
  id: string;
  migration_id: string;
  step_name: string;
  step_status: string;
  completed_at?: string;
  step_data?: any;
  created_at: string;
}

interface CustomerDetailModalProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customer,
  open,
  onOpenChange,
}) => {
  const [migration, setMigration] = useState<CustomerMigration | null>(null);
  const [onboardingSteps, setOnboardingSteps] = useState<OnboardingStep[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && customer) {
      loadMigrationData();
    }
  }, [open, customer]);

  const loadMigrationData = async () => {
    if (!customer) return;
    
    setLoading(true);
    try {
      // Load migration data
      const { data: migrationData, error: migrationError } = await supabase
        .from('customer_migrations')
        .select('*')
        .eq('customer_id', customer.id)
        .maybeSingle();

      if (migrationError) throw migrationError;
      setMigration(migrationData);

      // Load onboarding steps if migration exists
      if (migrationData) {
        const { data: stepsData, error: stepsError } = await supabase
          .from('customer_onboarding')
          .select('*')
          .eq('migration_id', migrationData.id)
          .order('created_at', { ascending: true });

        if (stepsError) throw stepsError;
        setOnboardingSteps(stepsData || []);
      } else {
        setOnboardingSteps([]);
      }
    } catch (error) {
      console.error('Error loading migration data:', error);
      toast.error('Failed to load migration details');
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address: any) => {
    if (!address) return 'No address provided';
    if (typeof address === 'string') return address;
    
    const parts = [
      address.street,
      address.city,
      address.state,
      address.country,
      address.postal_code
    ].filter(Boolean);
    
    return parts.length > 0 ? parts.join(', ') : 'No address provided';
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'default';
      case 'pending':
      case 'in_progress':
        return 'secondary';
      case 'failed':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getProgressPercentage = () => {
    if (!migration) return 0;
    return Math.min((migration.onboarding_step / 5) * 100, 100);
  };

  if (!customer) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            {customer.business_name || customer.contact_person || 'Customer Details'}
          </DialogTitle>
          <DialogDescription>
            Complete customer information and migration status
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="migration">Migration Status</TabsTrigger>
            <TabsTrigger value="onboarding">Onboarding</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Business Name:</span>
                    <span>{customer.business_name || 'Not specified'}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Contact Person:</span>
                    <span>{customer.contact_person || 'Not specified'}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Email:</span>
                    <span>{customer.email || 'Not provided'}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Phone:</span>
                    <span>{customer.phone || 'Not provided'}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Status & Classification */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Status & Classification</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Status:</span>
                    <Badge variant={getStatusBadgeVariant(customer.status || '')}>
                      {customer.status || 'Unknown'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Type:</span>
                    <Badge variant="outline">
                      {customer.type || 'Not classified'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <Tag className="h-4 w-4 text-muted-foreground mt-1" />
                    <span className="font-medium">Tags:</span>
                    <div className="flex flex-wrap gap-1">
                      {customer.tags && customer.tags.length > 0 ? (
                        customer.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-sm">No tags</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Address Information */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Address Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                    <span className="font-medium">Address:</span>
                    <span className="flex-1">{formatAddress(customer.address)}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Timestamps */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Record Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Created:</span>
                    <span>
                      {formatDistanceToNow(new Date(customer.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  
                  {customer.updated_at && (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Last Updated:</span>
                      <span>
                        {formatDistanceToNow(new Date(customer.updated_at), { addSuffix: true })}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Customer ID:</span>
                    <code className="text-xs bg-muted px-2 py-1 rounded">{customer.id}</code>
                  </div>
                </CardContent>
              </Card>

              {/* Custom Fields */}
              {customer.custom_fields && Object.keys(customer.custom_fields).length > 0 && (
                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle className="text-lg">Custom Fields</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {Object.entries(customer.custom_fields).map(([key, value]) => (
                        <div key={key} className="flex items-center gap-2">
                          <span className="font-medium capitalize">{key.replace(/_/g, ' ')}:</span>
                          <span>{String(value) || 'Not set'}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Service Entitlements Tab — Gap #4 */}
          <TabsContent value="services" className="space-y-4">
            <CustomerEntitlementPanel 
              userId={customer.id} 
              userName={customer.business_name || customer.contact_person || undefined}
            />
          </TabsContent>

          <TabsContent value="migration" className="space-y-4">
            {migration ? (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ArrowRight className="h-5 w-5" />
                      Migration Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Status:</span>
                          <Badge variant={getStatusBadgeVariant(migration.migration_status)}>
                            {migration.migration_status}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <span className="font-medium">SaaS Tier:</span>
                          <Badge variant="outline">{migration.saas_tier}</Badge>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Onboarding Step:</span>
                          <span>{migration.onboarding_step} / 5</span>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Migration ID:</span>
                          <code className="text-xs bg-muted px-2 py-1 rounded">{migration.id}</code>
                        </div>
                        
                        {migration.trial_ends_at && (
                          <div className="flex items-center gap-2">
                            <span className="font-medium">Trial Ends:</span>
                            <span>
                              {formatDistanceToNow(new Date(migration.trial_ends_at), { addSuffix: true })}
                            </span>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Started:</span>
                          <span>
                            {formatDistanceToNow(new Date(migration.created_at), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Progress:</span>
                        <span className="text-sm text-muted-foreground">
                          {Math.round(getProgressPercentage())}%
                        </span>
                      </div>
                      <Progress value={getProgressPercentage()} className="w-full" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="py-8 text-center">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    This customer has not been migrated to the SaaS platform yet.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="onboarding" className="space-y-4">
            {onboardingSteps.length > 0 ? (
              <div className="space-y-4">
                {onboardingSteps.map((step, index) => (
                  <Card key={step.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                            step.step_status === 'completed' 
                              ? 'bg-green-100 text-green-600'
                              : step.step_status === 'in_progress'
                              ? 'bg-blue-100 text-blue-600'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {step.step_status === 'completed' ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              <span className="text-sm font-medium">{index + 1}</span>
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{step.step_name}</p>
                            <p className="text-sm text-muted-foreground">
                              {step.completed_at 
                                ? `Completed ${formatDistanceToNow(new Date(step.completed_at), { addSuffix: true })}`
                                : 'Not completed'
                              }
                            </p>
                          </div>
                        </div>
                        <Badge variant={getStatusBadgeVariant(step.step_status)}>
                          {step.step_status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : migration ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    Onboarding steps will appear here once the migration process begins.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-8 text-center">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    No onboarding data available. Customer needs to be migrated first.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default CustomerDetailModal;