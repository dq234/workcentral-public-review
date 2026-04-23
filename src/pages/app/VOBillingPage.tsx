import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useVOSubscription } from '@/hooks/billing/useVOSubscription';
import { VOSubscriptionCard } from '@/components/billing/VOSubscriptionCard';
import { VOEntitlementsList } from '@/components/billing/VOEntitlementsList';
import { VOInvoiceList } from '@/components/billing/VOInvoiceList';
import { VODocumentList } from '@/components/billing/VODocumentList';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  CreditCard, 
  FileText, 
  Settings, 
  HelpCircle, 
  Mail, 
  ArrowUpRight,
  Building2
} from 'lucide-react';
import { Link } from 'react-router-dom';

const VOBillingPage: React.FC = () => {
  const { 
    subscription, 
    entitlements, 
    invoices, 
    documents, 
    isLoading 
  } = useVOSubscription();

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  // No subscription found - show upgrade prompt
  if (!subscription) {
    return (
      <>
        <Helmet>
          <title>Virtual Office | WorkCentral</title>
        </Helmet>
        <div className="container mx-auto p-6">
          <Card className="max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <Building2 className="h-12 w-12 mx-auto text-primary mb-4" />
              <CardTitle className="text-2xl">No Virtual Office Subscription</CardTitle>
              <CardDescription>
                Get a prestigious business address and professional services for your company
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <ul className="text-left space-y-2 max-w-md mx-auto">
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  Professional business address in premium locations
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  Mail handling and forwarding services
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  Meeting room access on demand
                </li>
                <li className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  Receptionist and call handling
                </li>
              </ul>
              <Button asChild size="lg" className="mt-6">
                <Link to="/services/virtual-office/subscribe">
                  Subscribe Now
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Virtual Office Billing | WorkCentral</title>
        <meta name="description" content="Manage your virtual office subscription and billing" />
      </Helmet>

      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CreditCard className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold">Virtual Office Billing</h1>
              <p className="text-muted-foreground">
                Manage your subscription, invoices, and documents
              </p>
            </div>
          </div>
        </div>

        {/* Subscription Overview */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <VOSubscriptionCard subscription={subscription} />
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to="/services/virtual-office/subscribe">
                  <ArrowUpRight className="h-4 w-4 mr-2" />
                  Upgrade Plan
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Mail className="h-4 w-4 mr-2" />
                Request Mail Forwarding
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <HelpCircle className="h-4 w-4 mr-2" />
                Report Billing Issue
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Settings className="h-4 w-4 mr-2" />
                Manage Payment Method
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for Details */}
        <Tabs defaultValue="entitlements" className="space-y-4">
          <TabsList>
            <TabsTrigger value="entitlements">Entitlements</TabsTrigger>
            <TabsTrigger value="invoices">Invoices & Receipts</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="entitlements">
            <Card>
              <CardHeader>
                <CardTitle>Your Entitlements</CardTitle>
                <CardDescription>
                  Services and credits included in your subscription
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VOEntitlementsList entitlements={entitlements} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="invoices">
            <Card>
              <CardHeader>
                <CardTitle>Invoices & Receipts</CardTitle>
                <CardDescription>
                  View and download your billing history
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VOInvoiceList invoices={invoices} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle>Subscription Documents</CardTitle>
                <CardDescription>
                  Official documents for your virtual office subscription
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VODocumentList documents={documents} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Cancellation Notice */}
        {subscription.cancel_at_period_end && (
          <Alert variant="destructive">
            <AlertTitle>Subscription Cancellation Scheduled</AlertTitle>
            <AlertDescription>
              Your subscription will be cancelled at the end of the current billing period. 
              You will continue to have access until then.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </>
  );
};

export default VOBillingPage;
