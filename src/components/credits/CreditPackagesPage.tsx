import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Clock, History, Package } from 'lucide-react';
import { useMeetingRoomCredits } from '@/hooks/useMeetingRoomCredits';
import { CreditPackageCard } from './CreditPackageCard';
import { CreditBalanceWidget } from './CreditBalanceWidget';
import { formatDistanceToNow } from 'date-fns';

export const CreditPackagesPage: React.FC = () => {
  const {
    packages,
    balance,
    purchaseHistory,
    usageHistory,
    isLoadingPackages,
    isLoadingBalance,
    purchaseCredits,
    isPurchasing,
  } = useMeetingRoomCredits();

  const [selectedTab, setSelectedTab] = useState('packages');

  const handlePurchase = (packageId: string) => {
    purchaseCredits({ packageId });
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Meeting Room Credits</h1>
          <p className="text-muted-foreground">Purchase credit packages for discounted meeting room bookings</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Balance Widget */}
        <div className="lg:col-span-1">
          <CreditBalanceWidget balance={balance} isLoading={isLoadingBalance} />
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="packages" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Packages
              </TabsTrigger>
              <TabsTrigger value="purchases" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Purchases
              </TabsTrigger>
              <TabsTrigger value="usage" className="flex items-center gap-2">
                <History className="h-4 w-4" />
                Usage History
              </TabsTrigger>
            </TabsList>

            <TabsContent value="packages" className="mt-6">
              {isLoadingPackages ? (
                <div className="text-center py-8 text-muted-foreground">Loading packages...</div>
              ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {packages.map((pkg, index) => (
                    <CreditPackageCard
                      key={pkg.id}
                      package_={pkg}
                      onPurchase={handlePurchase}
                      isPurchasing={isPurchasing}
                      isPopular={index === 1} // Professional Pack
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="purchases" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Purchase History</CardTitle>
                </CardHeader>
                <CardContent>
                  {purchaseHistory.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No purchases yet. Buy a credit package to get started!
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {purchaseHistory.map((purchase) => (
                        <div key={purchase.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <Package className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium text-foreground">
                                {purchase.total_credits_added} Hours Added
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {formatDistanceToNow(new Date(purchase.created_at), { addSuffix: true })}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-foreground">₦{purchase.amount_paid_ngn.toLocaleString()}</p>
                            <Badge variant={purchase.payment_status === 'completed' ? 'default' : 'secondary'}>
                              {purchase.payment_status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="usage" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Credit Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  {usageHistory.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No usage history yet. Use your credits to book meeting rooms!
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {usageHistory.map((usage) => (
                        <div key={usage.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                              <Clock className="h-5 w-5 text-orange-600" />
                            </div>
                            <div>
                              <p className="font-medium text-foreground">
                                {usage.usage_description || 'Meeting Room Booking'}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {formatDistanceToNow(new Date(usage.created_at), { addSuffix: true })}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-destructive">-{usage.credits_used} hrs</p>
                            {usage.room_type && (
                              <Badge variant="outline">{usage.room_type}</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};
