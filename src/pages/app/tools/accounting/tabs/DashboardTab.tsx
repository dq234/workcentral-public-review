import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Receipt, 
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  BarChart3,
  Loader2
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import IncomeChart from '../components/IncomeChart';
import ExpenseChart from '../components/ExpenseChart';
import { useCurrency } from '@/hooks/useCurrency';
import { useAccountingMetrics, useFinancialChartData } from '@/hooks/accounting/useAccountingData';
import { useTransactionsAPI } from '@/services/transactionsApi';

const DashboardTab: React.FC = () => {
  const { formatPrice } = useCurrency();
  const { data: metrics, isLoading: metricsLoading } = useAccountingMetrics();
  const { data: chartData, isLoading: chartLoading } = useFinancialChartData();
  const { fetchTransactions } = useTransactionsAPI();
  
  // Get recent transactions
  const { data: recentTransactionsData, isLoading: transactionsLoading } = useQuery({
    queryKey: ['recent-transactions'],
    queryFn: fetchTransactions,
  });

  const recentTransactions = recentTransactionsData?.slice(0, 5) || [];

  if (metricsLoading || chartLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(metrics?.totalRevenue || 0, 2, 2)}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              {metrics?.invoicesCount || 0} invoices
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(metrics?.totalExpenses || 0, 2, 2)}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingDown className="inline h-3 w-3 mr-1" />
              {metrics?.expensesCount || 0} expenses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatPrice(metrics?.profit || 0, 2, 2)}</div>
            <p className="text-xs text-muted-foreground">
              {metrics?.profitMargin?.toFixed(1) || 0}% profit margin
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Invoices</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.invoicesCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              Total invoices issued
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {chartData?.incomeData && <IncomeChart data={chartData.incomeData} />}
        {chartData?.expenseCategoryData && <ExpenseChart data={chartData.expenseCategoryData} />}
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {transactionsLoading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : recentTransactions.length > 0 ? (
              recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className={`p-1 rounded-full ${transaction.type === 'income' ? 'bg-green-100' : 'bg-red-100'}`}>
                      {transaction.type === 'income' ? (
                        <ArrowUpRight className="h-4 w-4 text-green-600" />
                      ) : (
                        <ArrowDownLeft className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(transaction.transaction_date || transaction.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className={`font-medium text-sm ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {transaction.type === 'income' ? '+' : ''}{formatPrice(transaction.amount || 0, 2, 2)}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center p-8 text-muted-foreground">
                No recent transactions
                <p className="text-xs mt-2">Add some transactions to see them here</p>
              </div>
            )}
          </div>
          <div className="mt-4">
            <Button variant="outline" className="w-full">View All Transactions</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardTab;