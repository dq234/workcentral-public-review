
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertCircle, Settings, CreditCard, FileText, Clock } from 'lucide-react';

interface ServiceDetailsProps {
  serviceName: string;
  serviceDescription: string;
  status: 'active' | 'pending' | 'expired' | 'suspended';
  subscriptionId: string;
  startDate: string;
  endDate: string;
  features: string[];
  contactEmail?: string;
}

const ServiceDetails: React.FC<ServiceDetailsProps> = ({
  serviceName,
  serviceDescription,
  status,
  subscriptionId,
  startDate,
  endDate,
  features,
  contactEmail
}) => (
  <div className="space-y-6">
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold">{serviceName}</h2>
        <p className="text-muted-foreground">{serviceDescription}</p>
      </div>
      <Badge
        variant={
          status === 'active' ? 'default' :
          status === 'pending' ? 'outline' :
          status === 'expired' ? 'destructive' : 
          'secondary'
        }
        className="text-xs py-1"
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Subscription Details</CardTitle>
        <CardDescription>Your current service subscription information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Subscription ID</h3>
            <p>{subscriptionId}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
            <p>{status.charAt(0).toUpperCase() + status.slice(1)}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Start Date</h3>
            <p>{new Date(startDate).toLocaleDateString()}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">End Date</h3>
            <p>{new Date(endDate).toLocaleDateString()}</p>
          </div>
        </div>

        {status === 'active' && (
          <Alert>
            <Clock className="h-4 w-4" />
            <AlertTitle>Renewal Information</AlertTitle>
            <AlertDescription>
              Your subscription will automatically renew on {new Date(endDate).toLocaleDateString()}.
            </AlertDescription>
          </Alert>
        )}

        {status === 'expired' && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Subscription Expired</AlertTitle>
            <AlertDescription>
              Your subscription has expired. Please renew to continue using the service.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>Included Features</CardTitle>
        <CardDescription>Benefits included with your subscription</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {features.map((feature, index) => (
            <li key={index} className="flex items-start">
              <span className="mr-2 h-5 w-5 text-primary">✓</span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>

    {contactEmail && (
      <Card>
        <CardHeader>
          <CardTitle>Need Help?</CardTitle>
          <CardDescription>Contact our support team for assistance</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm">
            If you have any questions or need assistance with your subscription, please contact us at{' '}
            <a href={`mailto:${contactEmail}`} className="text-primary font-medium">
              {contactEmail}
            </a>
          </p>
        </CardContent>
      </Card>
    )}
  </div>
);

interface BillingTabProps {
  subscriptionId: string;
  billingCycle: string;
  amount: number;
  currency: string;
  nextBillingDate: string;
  paymentMethod: string;
  invoices: Array<{
    id: string;
    date: string;
    amount: number;
    status: 'paid' | 'pending' | 'failed';
  }>;
  onChangePlan: () => void;
}

const BillingTab: React.FC<BillingTabProps> = ({
  subscriptionId,
  billingCycle,
  amount,
  currency,
  nextBillingDate,
  paymentMethod,
  invoices,
  onChangePlan
}) => (
  <div className="space-y-6">
    <Card>
      <CardHeader>
        <CardTitle>Billing Information</CardTitle>
        <CardDescription>Your subscription billing details</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Billing Cycle</h3>
            <p className="capitalize">{billingCycle}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Amount</h3>
            <p>
              {currency} {amount.toLocaleString()}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Next Billing Date</h3>
            <p>{new Date(nextBillingDate).toLocaleDateString()}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground">Payment Method</h3>
            <p>{paymentMethod}</p>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={onChangePlan}>
            Change Plan
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>Invoice History</CardTitle>
        <CardDescription>Your past billing transactions</CardDescription>
      </CardHeader>
      <CardContent>
        {invoices.length > 0 ? (
          <div className="space-y-4">
            {invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div>
                  <p className="font-medium">Invoice #{invoice.id.substring(0, 8)}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(invoice.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-medium">
                    {currency} {invoice.amount.toLocaleString()}
                  </p>
                  <Badge
                    variant={
                      invoice.status === 'paid' ? 'default' :
                      invoice.status === 'pending' ? 'outline' :
                      'destructive'
                    }
                  >
                    {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                  </Badge>
                  <Button variant="ghost" size="sm">
                    <FileText className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-muted-foreground">No invoices found</p>
          </div>
        )}
      </CardContent>
    </Card>
  </div>
);

interface SettingsTabProps {
  email: string;
  notifications: boolean;
  autoRenew: boolean;
  onUpdateSettings: (settings: { notifications: boolean; autoRenew: boolean }) => void;
  onCancelSubscription: () => void;
}

const SettingsTab: React.FC<SettingsTabProps> = ({
  email,
  notifications,
  autoRenew,
  onUpdateSettings,
  onCancelSubscription
}) => {
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(notifications);
  const [isAutoRenewEnabled, setIsAutoRenewEnabled] = useState(autoRenew);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = () => {
    setIsSaving(true);
    
    // Simulate API call
    setTimeout(() => {
      onUpdateSettings({
        notifications: isNotificationsEnabled,
        autoRenew: isAutoRenewEnabled
      });
      setIsSaving(false);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Subscription Settings</CardTitle>
          <CardDescription>Manage your subscription preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-medium">Email Notifications</h3>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Receive email notifications about your subscription
              </p>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={isNotificationsEnabled}
                  onChange={() => setIsNotificationsEnabled(!isNotificationsEnabled)}
                  className="h-4 w-4"
                />
                <label className="text-sm">{isNotificationsEnabled ? 'Enabled' : 'Disabled'}</label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-medium">Auto-Renew</h3>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Automatically renew your subscription when it expires
              </p>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={isAutoRenewEnabled}
                  onChange={() => setIsAutoRenewEnabled(!isAutoRenewEnabled)}
                  className="h-4 w-4"
                />
                <label className="text-sm">{isAutoRenewEnabled ? 'Enabled' : 'Disabled'}</label>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <Button onClick={handleSaveSettings} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Settings'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cancel Subscription</CardTitle>
          <CardDescription>End your current subscription</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Canceling your subscription will stop future billing. You'll still have access to the service until the end of your current billing period.
          </p>
          <Button variant="destructive" onClick={onCancelSubscription}>
            Cancel Subscription
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

interface ServiceManagementProps {
  service: {
    name: string;
    description: string;
    status: 'active' | 'pending' | 'expired' | 'suspended';
    subscriptionId: string;
    startDate: string;
    endDate: string;
    features: string[];
    contactEmail?: string;
    billingInfo: {
      billingCycle: string;
      amount: number;
      currency: string;
      nextBillingDate: string;
      paymentMethod: string;
    };
    invoices: Array<{
      id: string;
      date: string;
      amount: number;
      status: 'paid' | 'pending' | 'failed';
    }>;
    notifications: boolean;
    autoRenew: boolean;
  };
  onUpdateSettings: (settings: { notifications: boolean; autoRenew: boolean }) => void;
  onChangePlan: () => void;
  onCancelSubscription: () => void;
}

const ServiceManagement: React.FC<ServiceManagementProps> = ({
  service,
  onUpdateSettings,
  onChangePlan,
  onCancelSubscription
}) => {
  return (
    <Tabs defaultValue="details" className="w-full space-y-6">
      <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto">
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>

      <TabsContent value="details" className="space-y-4">
        <ServiceDetails
          serviceName={service.name}
          serviceDescription={service.description}
          status={service.status}
          subscriptionId={service.subscriptionId}
          startDate={service.startDate}
          endDate={service.endDate}
          features={service.features}
          contactEmail={service.contactEmail}
        />
      </TabsContent>

      <TabsContent value="billing" className="space-y-4">
        <BillingTab
          subscriptionId={service.subscriptionId}
          billingCycle={service.billingInfo.billingCycle}
          amount={service.billingInfo.amount}
          currency={service.billingInfo.currency}
          nextBillingDate={service.billingInfo.nextBillingDate}
          paymentMethod={service.billingInfo.paymentMethod}
          invoices={service.invoices}
          onChangePlan={onChangePlan}
        />
      </TabsContent>

      <TabsContent value="settings" className="space-y-4">
        <SettingsTab
          email={service.contactEmail || ''}
          notifications={service.notifications}
          autoRenew={service.autoRenew}
          onUpdateSettings={onUpdateSettings}
          onCancelSubscription={onCancelSubscription}
        />
      </TabsContent>
    </Tabs>
  );
};

export default ServiceManagement;
