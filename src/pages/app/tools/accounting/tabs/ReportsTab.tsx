
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, FileText, BarChart2, PieChart, TrendingUp, Calendar, Filter } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import IncomeChart from '../components/IncomeChart';
import ExpenseChart from '../components/ExpenseChart';

const ReportsTab: React.FC = () => {
  const [reportType, setReportType] = useState('financials');
  const [timeRange, setTimeRange] = useState('thisMonth');
  
  // Sample income/expense data by month for the chart
  const incomeData = [
    { month: 'Jan', income: 12500, expenses: 9800 },
    { month: 'Feb', income: 13200, expenses: 10100 },
    { month: 'Mar', income: 14100, expenses: 9700 },
    { month: 'Apr', income: 14800, expenses: 10500 },
    { month: 'May', income: 15500, expenses: 10800 },
    { month: 'Jun', income: 16200, expenses: 11200 },
    { month: 'Jul', income: 17100, expenses: 11500 },
    { month: 'Aug', income: 17800, expenses: 12100 },
    { month: 'Sep', income: 18500, expenses: 12400 },
    { month: 'Oct', income: 19200, expenses: 12800 },
    { month: 'Nov', income: 19900, expenses: 13100 },
    { month: 'Dec', income: 21000, expenses: 14000 },
  ];
  
  // Sample expense categories for the pie chart
  const expenseCategories = [
    { name: 'Rent', value: 3500, color: '#4ade80' },
    { name: 'Salaries', value: 7500, color: '#f87171' },
    { name: 'Utilities', value: 850, color: '#60a5fa' },
    { name: 'Marketing', value: 1200, color: '#fbbf24' },
    { name: 'Software', value: 780, color: '#a78bfa' },
    { name: 'Office Supplies', value: 450, color: '#94a3b8' },
  ];
  
  // Sample available reports
  const availableReports = [
    { id: 'income-statement', name: 'Income Statement', icon: <BarChart2 className="h-5 w-5" />, type: 'financials' },
    { id: 'balance-sheet', name: 'Balance Sheet', icon: <FileText className="h-5 w-5" />, type: 'financials' },
    { id: 'cash-flow', name: 'Cash Flow Statement', icon: <TrendingUp className="h-5 w-5" />, type: 'financials' },
    { id: 'expense-report', name: 'Expense Report', icon: <PieChart className="h-5 w-5" />, type: 'expenses' },
    { id: 'tax-summary', name: 'Tax Summary', icon: <FileText className="h-5 w-5" />, type: 'taxes' },
    { id: 'sales-tax', name: 'Sales Tax Report', icon: <FileText className="h-5 w-5" />, type: 'taxes' },
    { id: 'profit-loss', name: 'Profit & Loss', icon: <BarChart2 className="h-5 w-5" />, type: 'financials' },
    { id: 'accounts-receivable', name: 'Accounts Receivable', icon: <FileText className="h-5 w-5" />, type: 'receivables' },
    { id: 'accounts-payable', name: 'Accounts Payable', icon: <FileText className="h-5 w-5" />, type: 'payables' },
  ];
  
  // Filter reports by type
  const getFilteredReports = () => {
    if (reportType === 'all') {
      return availableReports;
    }
    return availableReports.filter(report => report.type === reportType);
  };
  
  const handleGenerateReport = (reportId: string) => {
    console.log(`Generating report: ${reportId} for time range: ${timeRange}`);
    // In a real implementation, this would generate the report
    alert(`Generating ${reportId} report for ${timeRange}`);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-xl font-bold">Financial Reports</h2>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="thisWeek">This Week</SelectItem>
              <SelectItem value="thisMonth">This Month</SelectItem>
              <SelectItem value="lastMonth">Last Month</SelectItem>
              <SelectItem value="thisQuarter">This Quarter</SelectItem>
              <SelectItem value="lastQuarter">Last Quarter</SelectItem>
              <SelectItem value="thisYear">This Year</SelectItem>
              <SelectItem value="lastYear">Last Year</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" className="gap-2">
            <Calendar className="h-4 w-4" />
            <span>Custom Date Range</span>
          </Button>
        </div>
      </div>
      
      <Tabs value={reportType} onValueChange={setReportType}>
        <TabsList className="mb-6">
          <TabsTrigger value="all">All Reports</TabsTrigger>
          <TabsTrigger value="financials">Financial Statements</TabsTrigger>
          <TabsTrigger value="expenses">Expense Reports</TabsTrigger>
          <TabsTrigger value="taxes">Tax Reports</TabsTrigger>
          <TabsTrigger value="receivables">Receivables</TabsTrigger>
          <TabsTrigger value="payables">Payables</TabsTrigger>
        </TabsList>
      </Tabs>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {getFilteredReports().map((report) => (
          <Card key={report.id} className="hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-primary/10 rounded-full">
                  {report.icon}
                </div>
                <CardTitle className="text-lg">{report.name}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                View and download your {report.name.toLowerCase()} for the selected time period.
              </p>
              <div className="flex justify-between">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-xs" 
                  onClick={() => handleGenerateReport(report.id)}
                >
                  Generate
                </Button>
                <Button variant="ghost" size="sm" className="text-xs gap-1">
                  <Download className="h-3 w-3" />
                  PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4">Report Visualizations</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <IncomeChart data={incomeData} />
          <ExpenseChart data={expenseCategories} />
        </div>
      </div>
    </div>
  );
};

export default ReportsTab;
