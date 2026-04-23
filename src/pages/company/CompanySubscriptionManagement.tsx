
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCompanySubscription } from '@/hooks/useCompanySubscription';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { CompanySubscriptionOverview } from './subscription/CompanySubscriptionOverview';
import { CompanySeatManagement } from './subscription/CompanySeatManagement';
import { CompanyServiceUsage } from './subscription/CompanyServiceUsage';
import { CompanySubscriptionPlans } from './subscription/CompanySubscriptionPlans';

export const CompanySubscriptionManagement: React.FC = () => {
  const { subscription, loading, error } = useCompanySubscription();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            Error loading subscription data: {error}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Company Subscription Management</h1>
        <p className="text-muted-foreground">
          Manage your company's subscription, seats, and service usage
        </p>
      </div>

      {!subscription ? (
        <CompanySubscriptionPlans />
      ) : (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="seats">Seat Management</TabsTrigger>
            <TabsTrigger value="usage">Service Usage</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <CompanySubscriptionOverview />
          </TabsContent>

          <TabsContent value="seats">
            <CompanySeatManagement />
          </TabsContent>

          <TabsContent value="usage">
            <CompanyServiceUsage />
          </TabsContent>

          <TabsContent value="billing">
            <Card>
              <CardHeader>
                <CardTitle>Billing Information</CardTitle>
                <CardDescription>
                  View billing history and manage payment methods
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  We're building comprehensive billing management powered by your subscription data. Your billing details are available on the Subscription page.
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};
