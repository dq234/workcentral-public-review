import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import ProductManager from './ProductManager';
import ShoppingCartComponent from './ShoppingCart';
import { Package, ShoppingBag, CreditCard, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface EcommerceManagerProps {
  websiteId: string;
}

export const EcommerceManager: React.FC<EcommerceManagerProps> = ({ websiteId }) => {
  const [activeTab, setActiveTab] = useState('products');
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async (items: any[], paymentGateway: 'paystack' | 'flutterwave' = 'paystack') => {
    setIsLoading(true);
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) {
        toast.error('Please sign in to continue');
        return;
      }

      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          items,
          paymentGateway,
          customerEmail: user.user.email,
          customerName: user.user.user_metadata?.full_name || 'Customer'
        }
      });

      if (error) throw error;

      if (data?.success && data?.url) {
        // Open payment page in new tab
        window.open(data.url, '_blank');
        toast.success(`Redirecting to ${paymentGateway} for payment`);
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Failed to initiate checkout');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">E-commerce Management</h2>
          <p className="text-muted-foreground">
            Manage products, orders, and payments for your website
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="secondary" className="gap-1">
            <CreditCard className="h-3 w-3" />
            Paystack & Flutterwave Ready
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="products" className="gap-2">
            <Package className="h-4 w-4" />
            Products
          </TabsTrigger>
          <TabsTrigger value="cart" className="gap-2">
            <ShoppingBag className="h-4 w-4" />
            Shopping Cart
          </TabsTrigger>
          <TabsTrigger value="payments" className="gap-2">
            <CreditCard className="h-4 w-4" />
            Payment Setup
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <ProductManager websiteId={websiteId} />
        </TabsContent>

        <TabsContent value="cart">
          <ShoppingCartComponent websiteId={websiteId} onCheckout={handleCheckout} />
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payment Gateway Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
                        <CreditCard className="h-4 w-4 text-primary-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Paystack</h3>
                        <p className="text-sm text-muted-foreground">
                          Popular in Nigeria & Ghana
                        </p>
                      </div>
                    </div>
                    <p className="text-sm mb-3">
                      Accept payments via cards, bank transfers, and mobile money.
                    </p>
                    <Badge variant="outline" className="text-green-600">
                      Configured ✓
                    </Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center">
                        <CreditCard className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Flutterwave</h3>
                        <p className="text-sm text-muted-foreground">
                          Pan-African payment solution
                        </p>
                      </div>
                    </div>
                    <p className="text-sm mb-3">
                      Accept payments across 34+ African countries.
                    </p>
                    <Badge variant="outline" className="text-green-600">
                      Configured ✓
                    </Badge>
                  </CardContent>
                </Card>
              </div>

              <div className="pt-4">
                <h4 className="font-semibold mb-2">Test Payment</h4>
                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleCheckout([
                      { id: 'test', name: 'Test Product', price: 1000, quantity: 1 }
                    ], 'paystack')}
                    disabled={isLoading}
                    variant="outline"
                  >
                    Test with Paystack
                  </Button>
                  <Button 
                    onClick={() => handleCheckout([
                      { id: 'test', name: 'Test Product', price: 1000, quantity: 1 }
                    ], 'flutterwave')}
                    disabled={isLoading}
                    variant="outline"
                  >
                    Test with Flutterwave
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>E-commerce Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">E-commerce Analytics</h3>
                <p className="text-muted-foreground">
                  We're building comprehensive analytics powered by your real data. Insights will appear here automatically as they become available.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};