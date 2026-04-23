import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Download, AlertCircle } from 'lucide-react';

const BillingPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Billing | WorkCentral</title>
        <meta name="description" content="Manage your billing and subscription" />
      </Helmet>
      
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-3">
          <CreditCard className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Billing & Subscription</h1>
            <p className="text-muted-foreground">
              Manage your subscription and billing information
            </p>
          </div>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Current Plan
                <Badge variant="secondary">Premium</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-2xl font-bold">$99/month</p>
                <p className="text-muted-foreground">Billed monthly</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm">✓ All business tools included</p>
                <p className="text-sm">✓ Unlimited team members</p>
                <p className="text-sm">✓ 24/7 priority support</p>
                <p className="text-sm">✓ Advanced analytics</p>
              </div>
              <Button className="w-full">Manage Subscription</Button>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Billing Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Payment Method</p>
                <p className="font-medium">•••• •••• •••• 4242</p>
                <p className="text-sm text-muted-foreground">Expires 12/25</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Next Billing Date</p>
                <p className="font-medium">January 15, 2024</p>
              </div>
              <Button variant="outline" className="w-full">
                Update Payment Method
              </Button>
            </CardContent>
          </Card>
          
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Billing History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b">
                  <div>
                    <p className="font-medium">December 2023</p>
                    <p className="text-sm text-muted-foreground">Premium Plan</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$99.00</p>
                    <Button variant="ghost" size="sm">
                      Download
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <div>
                    <p className="font-medium">November 2023</p>
                    <p className="text-sm text-muted-foreground">Premium Plan</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">$99.00</p>
                    <Button variant="ghost" size="sm">
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default BillingPage;