import React, { useState } from 'react'; // cache-bust v2
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { CreditCard, TrendingUp, AlertCircle, CheckCircle, XCircle, DollarSign } from 'lucide-react';
import { usePaymentMetrics, usePaymentMethodMetrics, useRevenueTimeSeries } from '@/hooks/dashboard/useFinancialData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
// Local currency formatter (NGN) — avoids HMR resolution errors
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
};

// Local utility functions to avoid module resolution issues
const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num);
};

const formatPercentage = (num: number): string => {
  return `${num.toFixed(1)}%`;
};

const PaymentAnalytics: React.FC = () => {
  const { data: paymentMetrics, isLoading } = usePaymentMetrics();
  const { data: paymentMethodData, isLoading: methodsLoading } = usePaymentMethodMetrics();
  const { data: dailyTransactionData, isLoading: timeSeriesLoading } = useRevenueTimeSeries('30d');

  if (isLoading || methodsLoading || timeSeriesLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
        <span className="ml-2">Loading payment analytics...</span>
      </div>
    );
  }

  const paymentKPIs = [
    {
      title: 'Total Transaction Volume',
      value: formatCurrency(paymentMetrics?.total_volume || 0),
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      title: 'Success Rate',
      value: formatPercentage(paymentMetrics?.payment_success_rate || 0),
      icon: CheckCircle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      title: 'Total Transactions',
      value: formatNumber(paymentMetrics?.total_transactions || 0),
      icon: CreditCard,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      title: 'Average Transaction Size',
      value: formatCurrency(paymentMetrics?.average_transaction_size || 0),
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Payment Analytics</h2>
        <p className="text-muted-foreground">Monitor payment performance and transaction metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {paymentKPIs.map((kpi, index) => (
          <Card key={index} className={`${kpi.bgColor} ${kpi.borderColor} border`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                  <p className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</p>
                </div>
                <div className={`${kpi.color} p-3 rounded-full bg-white`}>
                  <kpi.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Payment Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-5 w-5" />
              Successful Payments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {formatNumber(paymentMetrics?.successful_payments || 0)}
            </div>
            <p className="text-sm text-green-600 mt-1">
              {formatPercentage(paymentMetrics?.payment_success_rate || 0)} success rate
            </p>
          </CardContent>
        </Card>

        <Card className="bg-red-50 border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <XCircle className="h-5 w-5" />
              Failed Payments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              {formatNumber(paymentMetrics?.failed_payments || 0)}
            </div>
            <p className="text-sm text-red-600 mt-1">
              Requires investigation
            </p>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <AlertCircle className="h-5 w-5" />
              Refunds
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              {formatCurrency(paymentMetrics?.refunds_total || 0)}
            </div>
            <p className="text-sm text-orange-600 mt-1">
              {formatPercentage(paymentMetrics?.refund_rate || 0)} refund rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transaction Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Transaction Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyTransactionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <Line type="monotone" dataKey="successful" stroke="#10B981" strokeWidth={2} name="Successful" />
                  <Line type="monotone" dataKey="failed" stroke="#EF4444" strokeWidth={2} name="Failed" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Method Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentMethodData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="method" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      name === 'volume' ? formatCurrency(value) : formatNumber(value),
                      name === 'volume' ? 'Volume' : 'Transactions'
                    ]}
                  />
                  <Bar dataKey="transactions" fill="#3B82F6" name="Transactions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Method Details */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Method Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {paymentMethodData && paymentMethodData.length > 0 ? (
              paymentMethodData.map((method, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <CreditCard className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium">{method.method}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatNumber(method.transactions)} transactions • {method.success_rate || 0}% success rate
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatCurrency(method.volume)}</div>
                    <div className="text-sm text-muted-foreground">{method.percentage}% of total</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No payment method data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentAnalytics;