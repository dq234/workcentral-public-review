
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownRight, DollarSign, TrendingUp, Percent } from 'lucide-react';
import { useCurrency } from '@/hooks/useCurrency';

interface FinancialSummaryProps {
  income: number;
  expenses: number;
  profit: number;
  previousIncome?: number;
  previousExpenses?: number;
  previousProfit?: number;
}

const FinancialSummary: React.FC<FinancialSummaryProps> = ({ 
  income, 
  expenses, 
  profit,
  previousIncome,
  previousExpenses,
  previousProfit
}) => {
  const { formatPrice, isLoading, currencySymbol } = useCurrency();
  
  const getProfitColor = () => {
    if (profit > 0) return 'text-green-600';
    if (profit < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getProfitIcon = () => {
    if (profit > 0) return <ArrowUpRight className="h-4 w-4 text-green-600" />;
    if (profit < 0) return <ArrowDownRight className="h-4 w-4 text-red-600" />;
    return null;
  };
  
  const calculatePercentChange = (current: number, previous?: number) => {
    if (!previous) return null;
    const change = ((current - previous) / previous) * 100;
    return change.toFixed(1);
  };
  
  const getChangeIndicator = (current: number, previous?: number) => {
    if (!previous) return null;
    const change = current - previous;
    const percentChange = calculatePercentChange(current, previous);
    
    if (change > 0) {
      return (
        <div className="flex items-center text-green-600 text-xs">
          <TrendingUp className="h-3 w-3 mr-1" />
          <span>{percentChange}%</span>
        </div>
      );
    } else if (change < 0) {
      return (
        <div className="flex items-center text-red-600 text-xs">
          <ArrowDownRight className="h-3 w-3 mr-1" />
          <span>{percentChange}%</span>
        </div>
      );
    }
    return <div className="text-xs text-gray-500">No change</div>;
  };

  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Income</CardTitle>
          <ArrowUpRight className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatPrice(income, 2, 2)}</div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Monthly revenue</p>
            {getChangeIndicator(income, previousIncome)}
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          <ArrowDownRight className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatPrice(expenses, 2, 2)}</div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Monthly outflow</p>
            {getChangeIndicator(expenses, previousExpenses)}
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
          {getProfitIcon()}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${getProfitColor()}`}>
            {formatPrice(profit, 2, 2)}
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Current balance</p>
            {getChangeIndicator(profit, previousProfit)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FinancialSummary;
