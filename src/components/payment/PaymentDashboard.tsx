import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import EnhancedPaymentForm from './EnhancedPaymentForm';
import PaymentStatusTracker from './PaymentStatusTracker';
import { 
  CreditCard, 
  History, 
  Receipt, 
  TrendingUp,
  DollarSign,
  Users,
  Activity
} from 'lucide-react';

interface PaymentDashboardProps {
  showForm?: boolean;
  amount?: number;
  serviceName?: string;
  serviceDescription?: string;
}

const PaymentDashboard: React.FC<PaymentDashboardProps> = ({
  showForm = false,
  amount = 1000,
  serviceName = "Premium Service",
  serviceDescription = "Access to premium features"
}) => {
  const [activeTab, setActiveTab] = useState(showForm ? 'new-payment' : 'dashboard');
  const [paymentReference, setPaymentReference] = useState<string | null>(null);
  const [recentPayments, setRecentPayments] = useState<any[]>([]);
  const [paymentStats, setPaymentStats] = useState({
    totalRevenue: 0,
    totalTransactions: 0,
    successRate: 0,
    averageAmount: 0
  });

  const handlePaymentSuccess = (reference: string) => {
    setPaymentReference(reference);
    setActiveTab('status');
    toast.success('Payment initiated successfully!');
  };

  const fetchPaymentStats = async () => {
    try {
      const { data, error } = await supabase
        .from('booking_payments')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      if (data) {
        // Calculate stats
        const completed = data.filter(p => p.status === 'paid');
        const totalRevenue = completed.reduce((sum, p) => sum + Number(p.amount || 0), 0);
        const successRate = data.length > 0 ? (completed.length / data.length) * 100 : 0;
        const averageAmount = completed.length > 0 ? totalRevenue / completed.length : 0;

        setPaymentStats({
          totalRevenue,
          totalTransactions: data.length,
          successRate: Math.round(successRate),
          averageAmount: Math.round(averageAmount)
        });

        setRecentPayments(data);
      }
    } catch (error) {
      console.error('Error fetching payment stats:', error);
    }
  };

  React.useEffect(() => {
    fetchPaymentStats();
  }, []);

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Payment Dashboard</h1>
        <p className="text-muted-foreground">
          Manage payments, track transactions, and monitor performance
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="new-payment" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            New Payment
          </TabsTrigger>
          <TabsTrigger value="status" className="flex items-center gap-2">
            <Receipt className="h-4 w-4" />
            Track Status
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₦{paymentStats.totalRevenue.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  From completed transactions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{paymentStats.totalTransactions}</div>
                <p className="text-xs text-muted-foreground">
                  Total payment attempts
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{paymentStats.successRate}%</div>
                <p className="text-xs text-muted-foreground">
                  Payment completion rate
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Amount</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₦{paymentStats.averageAmount.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  Per successful transaction
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Latest payment transactions across all gateways
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentPayments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No transactions found
                  </div>
                ) : (
                  recentPayments.map((payment: any, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          {payment.status === 'paid' ? (
                            <div className="h-2 w-2 bg-green-500 rounded-full" />
                          ) : payment.status === 'failed' ? (
                            <div className="h-2 w-2 bg-red-500 rounded-full" />
                          ) : (
                            <div className="h-2 w-2 bg-yellow-500 rounded-full" />
                          )}
                          <Badge variant="outline" className="capitalize">
                            {payment.payment_method || 'Unknown'}
                          </Badge>
                        </div>
                        <div>
                          <p className="font-medium">{payment.booking_id || 'N/A'}</p>
                          <p className="text-sm text-muted-foreground">
                            {payment.payment_reference || 'No reference'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          {payment.currency || 'NGN'} {Number(payment.amount || 0).toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(payment.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="new-payment">
          <EnhancedPaymentForm
            amount={amount}
            serviceName={serviceName}
            serviceDescription={serviceDescription}
            onSuccess={handlePaymentSuccess}
          />
        </TabsContent>

        <TabsContent value="status">
          {paymentReference ? (
            <PaymentStatusTracker reference={paymentReference} />
          ) : (
            <Card>
              <CardContent className="p-6">
                <div className="text-center text-muted-foreground">
                  No payment reference to track. Complete a payment first.
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>
                Detailed view of all payment transactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentPayments.map((payment: any, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="capitalize">
                          {payment.payment_method || 'Unknown'}
                        </Badge>
                        <Badge 
                          variant={payment.status === 'paid' ? 'default' : 
                                  payment.status === 'failed' ? 'destructive' : 'secondary'}
                        >
                          {payment.status}
                        </Badge>
                      </div>
                      <span className="font-medium">
                        {payment.currency || 'NGN'} {Number(payment.amount || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Reference:</span>
                        <span className="ml-2 font-mono">{payment.payment_reference || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Booking:</span>
                        <span className="ml-2">{payment.booking_id || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Created:</span>
                        <span className="ml-2">
                          {new Date(payment.created_at).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Type:</span>
                        <span className="ml-2">{payment.booking_type || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PaymentDashboard;