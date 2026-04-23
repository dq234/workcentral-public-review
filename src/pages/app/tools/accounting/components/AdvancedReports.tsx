import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Download, TrendingUp, TrendingDown, DollarSign, FileText, BarChart3 } from 'lucide-react';
import { format, subDays, subMonths, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';

interface FinancialSummary {
  total_revenue: number;
  total_expenses: number;
  net_profit: number;
  outstanding_invoices: number;
  overdue_invoices: number;
  collection_rate: number;
}

interface RevenueData {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

interface ExpenseBreakdown {
  category: string;
  amount: number;
  percentage: number;
}

interface AdvancedReportsProps {
  workspaceId: string;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const AdvancedReports: React.FC<AdvancedReportsProps> = ({ workspaceId }) => {
  const [dateRange, setDateRange] = useState('this-month');
  const [customStartDate, setCustomStartDate] = useState<Date>();
  const [customEndDate, setCustomEndDate] = useState<Date>();
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary | null>(null);
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState<ExpenseBreakdown[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const getDateRange = () => {
    const now = new Date();
    switch (dateRange) {
      case 'today':
        return { start: now, end: now };
      case 'this-week':
        return { start: subDays(now, 7), end: now };
      case 'this-month':
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'last-month':
        const lastMonth = subMonths(now, 1);
        return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
      case 'this-year':
        return { start: startOfYear(now), end: endOfYear(now) };
      case 'custom':
        return { 
          start: customStartDate || subDays(now, 30), 
          end: customEndDate || now 
        };
      default:
        return { start: startOfMonth(now), end: endOfMonth(now) };
    }
  };

  const fetchFinancialData = async () => {
    setLoading(true);
    try {
      const { start, end } = getDateRange();
      const startDate = start.toISOString().split('T')[0];
      const endDate = end.toISOString().split('T')[0];

      // Fetch invoices data
      const { data: invoicesData, error: invoicesError } = await supabase
        .from('finance_invoices')
        .select('*')
        .eq('workspace_id', workspaceId)
        .gte('invoice_date', startDate)
        .lte('invoice_date', endDate);

      if (invoicesError) throw invoicesError;

      // Fetch expenses data
      const { data: expensesData, error: expensesError } = await supabase
        .from('finance_expenses')
        .select(`
          *,
          finance_expense_categories!category_id(name)
        `)
        .eq('workspace_id', workspaceId)
        .gte('expense_date', startDate)
        .lte('expense_date', endDate);

      if (expensesError) throw expensesError;

      // Calculate financial summary
      const totalRevenue = invoicesData?.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) || 0;
      const totalExpenses = expensesData?.reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0;
      const paidInvoices = invoicesData?.filter(inv => inv.status === 'paid').length || 0;
      const overdueInvoices = invoicesData?.filter(inv => 
        inv.status === 'sent' && new Date(inv.due_date) < new Date()
      ).length || 0;

      const summary: FinancialSummary = {
        total_revenue: totalRevenue,
        total_expenses: totalExpenses,
        net_profit: totalRevenue - totalExpenses,
        outstanding_invoices: invoicesData?.filter(inv => inv.status !== 'paid').length || 0,
        overdue_invoices: overdueInvoices,
        collection_rate: invoicesData?.length ? (paidInvoices / invoicesData.length) * 100 : 0,
      };

      setFinancialSummary(summary);

      // Generate revenue trend data (monthly)
      const monthlyData: { [key: string]: RevenueData } = {};
      
      invoicesData?.forEach(invoice => {
        const month = format(new Date(invoice.invoice_date), 'MMM yyyy');
        if (!monthlyData[month]) {
          monthlyData[month] = { month, revenue: 0, expenses: 0, profit: 0 };
        }
        monthlyData[month].revenue += invoice.total_amount || 0;
      });

      expensesData?.forEach(expense => {
        const month = format(new Date(expense.expense_date), 'MMM yyyy');
        if (!monthlyData[month]) {
          monthlyData[month] = { month, revenue: 0, expenses: 0, profit: 0 };
        }
        monthlyData[month].expenses += expense.amount || 0;
      });

      // Calculate profit for each month
      Object.values(monthlyData).forEach(data => {
        data.profit = data.revenue - data.expenses;
      });

      setRevenueData(Object.values(monthlyData).sort((a, b) => 
        new Date(a.month).getTime() - new Date(b.month).getTime()
      ));

      // Generate expense breakdown by category
      const categoryTotals: { [key: string]: number } = {};
      let totalCategoryExpenses = 0;

      expensesData?.forEach(expense => {
        const category = expense.finance_expense_categories?.name || 'Uncategorized';
        categoryTotals[category] = (categoryTotals[category] || 0) + (expense.amount || 0);
        totalCategoryExpenses += expense.amount || 0;
      });

      const breakdown: ExpenseBreakdown[] = Object.entries(categoryTotals).map(([category, amount]) => ({
        category,
        amount,
        percentage: totalCategoryExpenses > 0 ? (amount / totalCategoryExpenses) * 100 : 0,
      })).sort((a, b) => b.amount - a.amount);

      setExpenseBreakdown(breakdown);

    } catch (error) {
      console.error('Error fetching financial data:', error);
      toast({
        title: "Error",
        description: "Failed to load financial reports.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (workspaceId) {
      fetchFinancialData();
    }
  }, [workspaceId, dateRange, customStartDate, customEndDate]);

  const exportReport = (reportType: string) => {
    // Generate CSV data based on report type
    let csvData = '';
    let filename = '';

    switch (reportType) {
      case 'profit-loss':
        csvData = `Period,Revenue,Expenses,Net Profit\n`;
        revenueData.forEach(data => {
          csvData += `${data.month},${data.revenue},${data.expenses},${data.profit}\n`;
        });
        filename = 'profit-loss-report.csv';
        break;
      case 'expense-breakdown':
        csvData = `Category,Amount,Percentage\n`;
        expenseBreakdown.forEach(item => {
          csvData += `${item.category},${item.amount},${item.percentage.toFixed(2)}%\n`;
        });
        filename = 'expense-breakdown.csv';
        break;
      default:
        return;
    }

    // Create and download CSV file
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({
      title: "Report Exported",
      description: `${filename} has been downloaded.`,
    });
  };

  if (loading) {
    return <div className="p-4">Loading financial reports...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-2">Financial Reports</h2>
          <p className="text-muted-foreground">Comprehensive business intelligence and analytics</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="this-year">This Year</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>

          {dateRange === 'custom' && (
            <>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[140px]">
                    {customStartDate ? format(customStartDate, "MMM dd") : "Start Date"}
                    <CalendarIcon className="ml-2 h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={customStartDate}
                    onSelect={setCustomStartDate}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-[140px]">
                    {customEndDate ? format(customEndDate, "MMM dd") : "End Date"}
                    <CalendarIcon className="ml-2 h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={customEndDate}
                    onSelect={setCustomEndDate}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </>
          )}
        </div>
      </div>

      {/* Financial Summary Cards */}
      {financialSummary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${financialSummary.total_revenue.toFixed(2)}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3 mr-1" />
                Revenue for selected period
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${financialSummary.total_expenses.toFixed(2)}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                <TrendingDown className="h-3 w-3 mr-1" />
                Expenses for selected period
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${financialSummary.net_profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${financialSummary.net_profit.toFixed(2)}
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                {financialSummary.net_profit >= 0 ? (
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                )}
                Revenue minus expenses
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{financialSummary.collection_rate.toFixed(1)}%</div>
              <div className="text-xs text-muted-foreground">
                {financialSummary.overdue_invoices} overdue invoices
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="profit-loss" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profit-loss">Profit & Loss</TabsTrigger>
          <TabsTrigger value="cash-flow">Cash Flow</TabsTrigger>
          <TabsTrigger value="expense-analysis">Expense Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="profit-loss">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Profit & Loss Statement</CardTitle>
                  <CardDescription>Revenue, expenses, and profit trends over time</CardDescription>
                </div>
                <Button variant="outline" onClick={() => exportReport('profit-loss')}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#8884d8" 
                      strokeWidth={2}
                      name="Revenue"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="expenses" 
                      stroke="#82ca9d" 
                      strokeWidth={2}
                      name="Expenses"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="profit" 
                      stroke="#ffc658" 
                      strokeWidth={2}
                      name="Net Profit"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cash-flow">
          <Card>
            <CardHeader>
              <CardTitle>Cash Flow Analysis</CardTitle>
              <CardDescription>Monthly cash flow trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                    <Bar dataKey="revenue" fill="#8884d8" name="Revenue" />
                    <Bar dataKey="expenses" fill="#82ca9d" name="Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expense-analysis">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Expense Breakdown</CardTitle>
                    <CardDescription>Expenses by category</CardDescription>
                  </div>
                  <Button variant="outline" onClick={() => exportReport('expense-breakdown')}>
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseBreakdown}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ category, percentage }) => `${category} (${percentage.toFixed(1)}%)`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="amount"
                      >
                        {expenseBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Details</CardTitle>
                <CardDescription>Detailed expense breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Percentage</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenseBreakdown.map((item, index) => (
                      <TableRow key={item.category}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            {item.category}
                          </div>
                        </TableCell>
                        <TableCell>${item.amount.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {item.percentage.toFixed(1)}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedReports;