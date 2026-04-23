import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import { 
  Download, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  FileText, 
  Calendar,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  LineChartIcon
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { formatCurrency, convertCurrency } from '@/utils/currency';
import { useToast } from '@/hooks/use-toast';
import { format, subDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { DateRange } from 'react-day-picker';

interface ReportData {
  profitLoss: {
    revenue: number;
    expenses: number;
    grossProfit: number;
    netProfit: number;
    profitMargin: number;
  };
  cashFlow: {
    cashIn: number;
    cashOut: number;
    netCashFlow: number;
    openingBalance: number;
    closingBalance: number;
  };
  agingReport: {
    current: number;
    thirtyDays: number;
    sixtyDays: number;
    ninetyDays: number;
    overNinety: number;
  };
  expenseBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
    expenses: number;
    profit: number;
  }>;
}

export function EnhancedReporting() {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });
  const [reportType, setReportType] = useState('profit-loss');
  const [currency, setCurrency] = useState('USD');
  const [comparisonPeriod, setComparisonPeriod] = useState<DateRange | undefined>();
  
  const { activeWorkspace } = useWorkspace();
  const { toast } = useToast();

  useEffect(() => {
    if (activeWorkspace?.id && dateRange?.from && dateRange?.to) {
      generateReport();
    }
  }, [activeWorkspace?.id, dateRange, currency]);

  const generateReport = async () => {
    if (!dateRange?.from || !dateRange?.to) return;

    try {
      setLoading(true);

      // Fetch invoices data
      const { data: invoices, error: invoicesError } = await supabase
        .from('finance_invoices')
        .select('*')
        .eq('workspace_id', activeWorkspace?.id)
        .gte('invoice_date', dateRange.from.toISOString().split('T')[0])
        .lte('invoice_date', dateRange.to.toISOString().split('T')[0]);

      if (invoicesError) throw invoicesError;

      // Fetch expenses data
      const { data: expenses, error: expensesError } = await supabase
        .from('finance_expenses')
        .select('*')
        .eq('workspace_id', activeWorkspace?.id)
        .gte('expense_date', dateRange.from.toISOString().split('T')[0])
        .lte('expense_date', dateRange.to.toISOString().split('T')[0]);

      if (expensesError) throw expensesError;

      // Calculate revenue
      const totalRevenue = (invoices || []).reduce((sum, inv) => {
        return sum + (inv.total_amount || 0);
      }, 0);

      // Calculate expenses
      const totalExpenses = (expenses || []).reduce((sum, exp) => {
        return sum + (exp.amount || 0);
      }, 0);

      // Calculate profit metrics
      const grossProfit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

      // Calculate cash flow (simplified)
      const paidInvoices = (invoices || []).filter(inv => inv.status === 'paid');
      const cashIn = paidInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
      const cashOut = totalExpenses;
      const netCashFlow = cashIn - cashOut;

      // Calculate aging report (invoices older than 30, 60, 90 days)
      const now = new Date();
      const unpaidInvoices = (invoices || []).filter(inv => inv.status !== 'paid');
      
      const agingReport = {
        current: 0,
        thirtyDays: 0,
        sixtyDays: 0,
        ninetyDays: 0,
        overNinety: 0,
      };

      unpaidInvoices.forEach(inv => {
        const dueDate = new Date(inv.due_date);
        const daysPastDue = Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
        const amount = inv.total_amount || 0;

        if (daysPastDue <= 0) {
          agingReport.current += amount;
        } else if (daysPastDue <= 30) {
          agingReport.thirtyDays += amount;
        } else if (daysPastDue <= 60) {
          agingReport.sixtyDays += amount;
        } else if (daysPastDue <= 90) {
          agingReport.ninetyDays += amount;
        } else {
          agingReport.overNinety += amount;
        }
      });

      // Expense breakdown by category
      const expenseCategories = (expenses || []).reduce((acc, exp) => {
        const category = exp.category_id || 'Uncategorized';
        acc[category] = (acc[category] || 0) + (exp.amount || 0);
        return acc;
      }, {} as Record<string, number>);

      const expenseBreakdown = Object.entries(expenseCategories).map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      }));

      // Revenue by month (last 6 months)
      const revenueByMonth = [];
      for (let i = 5; i >= 0; i--) {
        const monthStart = startOfMonth(subMonths(new Date(), i));
        const monthEnd = endOfMonth(subMonths(new Date(), i));
        
        const monthInvoices = (invoices || []).filter(inv => {
          const invDate = new Date(inv.invoice_date);
          return invDate >= monthStart && invDate <= monthEnd;
        });

        const monthExpenses = (expenses || []).filter(exp => {
          const expDate = new Date(exp.expense_date);
          return expDate >= monthStart && expDate <= monthEnd;
        });

        const monthRevenue = monthInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
        const monthExpenseTotal = monthExpenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

        revenueByMonth.push({
          month: format(monthStart, 'MMM yyyy'),
          revenue: monthRevenue,
          expenses: monthExpenseTotal,
          profit: monthRevenue - monthExpenseTotal,
        });
      }

      const reportData: ReportData = {
        profitLoss: {
          revenue: totalRevenue,
          expenses: totalExpenses,
          grossProfit,
          netProfit: grossProfit,
          profitMargin,
        },
        cashFlow: {
          cashIn,
          cashOut,
          netCashFlow,
          openingBalance: 0, // Simplified
          closingBalance: netCashFlow,
        },
        agingReport,
        expenseBreakdown,
        revenueByMonth,
      };

      setReportData(reportData);

    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        title: "Error",
        description: "Failed to generate financial report",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async () => {
    if (!reportData) return;

    try {
      // Create CSV content
      let csvContent = `Financial Report - ${format(dateRange?.from || new Date(), 'MMM dd, yyyy')} to ${format(dateRange?.to || new Date(), 'MMM dd, yyyy')}\n\n`;
      
      csvContent += "PROFIT & LOSS STATEMENT\n";
      csvContent += `Revenue,${formatCurrency(reportData.profitLoss.revenue, currency)}\n`;
      csvContent += `Expenses,${formatCurrency(reportData.profitLoss.expenses, currency)}\n`;
      csvContent += `Gross Profit,${formatCurrency(reportData.profitLoss.grossProfit, currency)}\n`;
      csvContent += `Profit Margin,${reportData.profitLoss.profitMargin.toFixed(2)}%\n\n`;

      csvContent += "CASH FLOW STATEMENT\n";
      csvContent += `Cash In,${formatCurrency(reportData.cashFlow.cashIn, currency)}\n`;
      csvContent += `Cash Out,${formatCurrency(reportData.cashFlow.cashOut, currency)}\n`;
      csvContent += `Net Cash Flow,${formatCurrency(reportData.cashFlow.netCashFlow, currency)}\n\n`;

      csvContent += "AGING REPORT\n";
      csvContent += `Current,${formatCurrency(reportData.agingReport.current, currency)}\n`;
      csvContent += `1-30 Days,${formatCurrency(reportData.agingReport.thirtyDays, currency)}\n`;
      csvContent += `31-60 Days,${formatCurrency(reportData.agingReport.sixtyDays, currency)}\n`;
      csvContent += `61-90 Days,${formatCurrency(reportData.agingReport.ninetyDays, currency)}\n`;
      csvContent += `90+ Days,${formatCurrency(reportData.agingReport.overNinety, currency)}\n`;

      // Download CSV file
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `financial-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success",
        description: "Financial report exported to CSV",
      });

    } catch (error) {
      console.error('Error exporting report:', error);
      toast({
        title: "Error",
        description: "Failed to export report",
        variant: "destructive",
      });
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading && !reportData) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Generating financial reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Financial Reports</h2>
          <p className="text-muted-foreground">Comprehensive financial insights and analytics</p>
        </div>
        <div className="flex gap-2">
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
              <SelectItem value="GBP">GBP</SelectItem>
              <SelectItem value="NGN">NGN</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportReport} disabled={!reportData}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Date Range Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Report Parameters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-center">
            <div>
              <label className="text-sm font-medium">Date Range</label>
              <DatePickerWithRange
                date={dateRange}
                onDateChange={setDateRange}
              />
            </div>
            <Button onClick={generateReport} disabled={loading}>
              {loading ? 'Generating...' : 'Generate Report'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {reportData && (
        <Tabs defaultValue="profit-loss" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="profit-loss">P&L Statement</TabsTrigger>
            <TabsTrigger value="cash-flow">Cash Flow</TabsTrigger>
            <TabsTrigger value="aging">Aging Report</TabsTrigger>
            <TabsTrigger value="expenses">Expense Analysis</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
          </TabsList>

          <TabsContent value="profit-loss" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(reportData.profitLoss.revenue, currency)}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {formatCurrency(reportData.profitLoss.expenses, currency)}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${reportData.profitLoss.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(reportData.profitLoss.netProfit, currency)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {reportData.profitLoss.profitMargin.toFixed(2)}% margin
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Profit & Loss Statement</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Revenue</TableCell>
                      <TableCell className="text-right text-green-600">
                        {formatCurrency(reportData.profitLoss.revenue, currency)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Expenses</TableCell>
                      <TableCell className="text-right text-red-600">
                        ({formatCurrency(reportData.profitLoss.expenses, currency)})
                      </TableCell>
                    </TableRow>
                    <TableRow className="border-t font-bold">
                      <TableCell>Gross Profit</TableCell>
                      <TableCell className={`text-right ${reportData.profitLoss.grossProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(reportData.profitLoss.grossProfit, currency)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Profit Margin</TableCell>
                      <TableCell className="text-right">
                        {reportData.profitLoss.profitMargin.toFixed(2)}%
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cash-flow" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Cash In</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(reportData.cashFlow.cashIn, currency)}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Cash Out</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {formatCurrency(reportData.cashFlow.cashOut, currency)}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Net Cash Flow</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${reportData.cashFlow.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(reportData.cashFlow.netCashFlow, currency)}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Cash Flow Statement</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Opening Balance</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(reportData.cashFlow.openingBalance, currency)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Cash Inflows</TableCell>
                      <TableCell className="text-right text-green-600">
                        +{formatCurrency(reportData.cashFlow.cashIn, currency)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Cash Outflows</TableCell>
                      <TableCell className="text-right text-red-600">
                        -{formatCurrency(reportData.cashFlow.cashOut, currency)}
                      </TableCell>
                    </TableRow>
                    <TableRow className="border-t font-bold">
                      <TableCell>Closing Balance</TableCell>
                      <TableCell className={`text-right ${reportData.cashFlow.closingBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(reportData.cashFlow.closingBalance, currency)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="aging" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Accounts Receivable Aging</CardTitle>
                <CardDescription>Outstanding invoices by age</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(reportData.agingReport.current, currency)}
                      </div>
                      <p className="text-sm text-muted-foreground">Current</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">
                        {formatCurrency(reportData.agingReport.thirtyDays, currency)}
                      </div>
                      <p className="text-sm text-muted-foreground">1-30 Days</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">
                        {formatCurrency(reportData.agingReport.sixtyDays, currency)}
                      </div>
                      <p className="text-sm text-muted-foreground">31-60 Days</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">
                        {formatCurrency(reportData.agingReport.ninetyDays, currency)}
                      </div>
                      <p className="text-sm text-muted-foreground">61-90 Days</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-800">
                        {formatCurrency(reportData.agingReport.overNinety, currency)}
                      </div>
                      <p className="text-sm text-muted-foreground">90+ Days</p>
                    </div>
                  </div>

                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={[
                      { name: 'Current', amount: reportData.agingReport.current },
                      { name: '1-30 Days', amount: reportData.agingReport.thirtyDays },
                      { name: '31-60 Days', amount: reportData.agingReport.sixtyDays },
                      { name: '61-90 Days', amount: reportData.agingReport.ninetyDays },
                      { name: '90+ Days', amount: reportData.agingReport.overNinety },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(Number(value), currency)} />
                      <Bar dataKey="amount" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="expenses" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Expense Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={reportData.expenseBreakdown}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="amount"
                      >
                        {reportData.expenseBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(Number(value), currency)} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Expense Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {reportData.expenseBreakdown.map((item, index) => (
                      <div key={item.category} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="font-medium">{item.category}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{formatCurrency(item.amount, currency)}</div>
                          <div className="text-sm text-muted-foreground">{item.percentage.toFixed(1)}%</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Revenue & Expense Trends</CardTitle>
                <CardDescription>Monthly financial performance over the last 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={reportData.revenueByMonth}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value), currency)} />
                    <Area type="monotone" dataKey="revenue" stackId="1" stroke="#8884d8" fill="#8884d8" />
                    <Area type="monotone" dataKey="expenses" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Profit Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={reportData.revenueByMonth}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value), currency)} />
                    <Line type="monotone" dataKey="profit" stroke="#8884d8" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}