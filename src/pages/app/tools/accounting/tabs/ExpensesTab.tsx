
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import ExpenseForm from '../components/ExpenseForm';
import TransactionList, { Transaction } from '../components/TransactionList';
import ExpenseCategoryManager from '../components/ExpenseCategoryManager';
import { Plus, Filter, Download, Loader2, Settings } from 'lucide-react';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ExpenseChart from '../components/ExpenseChart';
import { useExpenses, useCreateExpense, useFinancialChartData } from '@/hooks/accounting/useAccountingData';
import { useCurrency } from '@/hooks/useCurrency';
import { useWorkspace } from '@/hooks/useWorkspace';

const ExpensesTab: React.FC = () => {
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [period, setPeriod] = useState('this-month');
  const [activeCategory, setActiveCategory] = useState('all');
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  const { data: expensesData = [], isLoading } = useExpenses();
  const createExpenseMutation = useCreateExpense();
  const { data: chartData } = useFinancialChartData();
  const { formatPrice } = useCurrency();
  const { activeWorkspace } = useWorkspace();

  // Transform database data to component format
  const allExpenses: Transaction[] = expensesData.map(expense => ({
    id: expense.id,
    date: new Date(expense.transaction_date || expense.created_at).toLocaleDateString(),
    description: expense.description || 'No description',
    category: 'General', // We'll enhance this later with metadata
    amount: Math.abs(expense.amount || 0),
    type: 'expense' as const,
    status: expense.payment_status === 'completed' ? 'completed' as const : 'pending' as const
  }));

  const filterExpenses = () => {
    let filtered = [...allExpenses];
    
    // In a real app, would filter by period and category
    if (activeCategory !== 'all') {
      filtered = filtered.filter(e => e.category.toLowerCase() === activeCategory.toLowerCase());
    }
    
    return filtered;
  };

  const handleAddExpense = async (values: any) => {
    try {
      await createExpenseMutation.mutateAsync(values);
      setIsAddExpenseOpen(false);
    } catch (error) {
      console.error('Failed to create expense:', error);
    }
  };

  const handleExportExpenses = () => {
    toast.info('Expense export is under development.');
  };

  const categories = ['All', 'Rent', 'Utilities', 'Salaries', 'Software', 'Supplies', 'Marketing'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h2 className="text-xl font-bold">Expense Management</h2>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowCategoryManager(!showCategoryManager)}>
            <Settings className="h-4 w-4 mr-2" />
            {showCategoryManager ? 'Hide Categories' : 'Manage Categories'}
          </Button>
          
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Time period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="last-3-months">Last 3 Months</SelectItem>
              <SelectItem value="year-to-date">Year to Date</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" onClick={handleExportExpenses}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          
          <Dialog open={isAddExpenseOpen} onOpenChange={setIsAddExpenseOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Add New Expense</DialogTitle>
                <DialogDescription>
                  Enter the details of your expense. Click save when you're done.
                </DialogDescription>
              </DialogHeader>
              <ExpenseForm 
                onSubmit={handleAddExpense}
                isSubmitting={createExpenseMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      {showCategoryManager && (
        <ExpenseCategoryManager
          workspaceId={activeWorkspace?.id || ''}
          onCategoryChange={() => {
            // Refresh expense data when categories change
            console.log('Categories updated');
          }}
        />
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs 
              orientation="vertical" 
              value={activeCategory.toLowerCase()} 
              onValueChange={setActiveCategory}
              className="h-[400px]"
            >
              <TabsList className="w-full flex-col h-auto bg-transparent space-y-1 p-0">
                {categories.map((category) => (
                  <TabsTrigger 
                    key={category} 
                    value={category.toLowerCase()} 
                    className="justify-start w-full"
                  >
                    {category}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>
        
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Expense Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[400px]">
              {chartData?.expenseCategoryData && chartData.expenseCategoryData.length > 0 ? (
                <ExpenseChart data={chartData.expenseCategoryData} />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No expense data available
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Expense Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionList transactions={filterExpenses()} />
        </CardContent>
      </Card>
    </div>
  );
};

export default ExpensesTab;
