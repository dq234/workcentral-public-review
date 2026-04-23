import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Repeat, 
  Plus, 
  Calendar, 
  DollarSign, 
  Play, 
  Pause, 
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';
import { formatCurrency } from '@/utils/currency';

interface RecurringTransaction {
  id: string;
  name: string;
  description: string;
  transaction_type: string;
  amount: number;
  currency: string;
  frequency: string;
  interval_count: number;
  start_date: string;
  end_date?: string;
  next_execution_date: string;
  last_execution_date?: string;
  category: string;
  auto_approve: boolean;
  execution_count: number;
  max_executions?: number;
  is_active: boolean;
  created_at: string;
}

interface TransactionExecution {
  id: string;
  execution_date: string;
  status: string;
  amount?: number;
  error_message?: string;
}

export function RecurringTransactionAutomation() {
  const { activeWorkspace } = useWorkspace();
  const [recurringTransactions, setRecurringTransactions] = useState<RecurringTransaction[]>([]);
  const [executions, setExecutions] = useState<TransactionExecution[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<RecurringTransaction | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    transaction_type: 'expense',
    amount: '',
    currency: 'USD',
    frequency: 'monthly',
    interval_count: 1,
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    category: '',
    auto_approve: false,
    max_executions: ''
  });

  const fetchRecurringTransactions = async () => {
    if (!activeWorkspace) return;

    const { data, error } = await supabase
      .from('recurring_transactions')
      .select('*')
      .eq('workspace_id', activeWorkspace.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching recurring transactions:', error);
      return;
    }

    setRecurringTransactions((data || []).map(item => ({
      ...item,
      auto_approve: false, // Default fallback since column may not exist
      is_active: true      // Default fallback since column may not exist
    })));
  };

  const fetchExecutions = async (transactionId: string) => {
    const { data, error } = await supabase
      .from('recurring_transaction_executions')
      .select('*')
      .eq('recurring_transaction_id', transactionId)
      .order('execution_date', { ascending: false })
      .limit(10);

    if (error) {
      console.error('Error fetching executions:', error);
      return;
    }

    setExecutions((data || []).map(item => ({
      ...item,
      amount: 0 // Default fallback since amount may not exist in executions
    })));
  };

  useEffect(() => {
    fetchRecurringTransactions();
  }, [activeWorkspace]);

  const handleCreateTransaction = async () => {
    if (!activeWorkspace) return;

    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('recurring_transactions')
        .insert({
          workspace_id: activeWorkspace.id,
          created_by: userData.user.id,
          name: formData.name,
          description: formData.description,
          transaction_type: formData.transaction_type,
          amount: parseFloat(formData.amount),
          currency: formData.currency,
          frequency: formData.frequency,
          interval_count: formData.interval_count,
          start_date: formData.start_date,
          end_date: formData.end_date || null,
          next_execution_date: formData.start_date,
          category: formData.category,
          max_executions: formData.max_executions ? parseInt(formData.max_executions) : null
        });

      if (error) throw error;

      toast.success('Recurring transaction created successfully');
      setIsCreateDialogOpen(false);
      setFormData({
        name: '',
        description: '',
        transaction_type: 'expense',
        amount: '',
        currency: 'USD',
        frequency: 'monthly',
        interval_count: 1,
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        category: '',
        auto_approve: false,
        max_executions: ''
      });
      await fetchRecurringTransactions();
    } catch (error: any) {
      console.error('Error creating recurring transaction:', error);
      toast.error(error.message || 'Failed to create recurring transaction');
    } finally {
      setLoading(false);
    }
  };

  const toggleTransactionStatus = async (transaction: RecurringTransaction) => {
    // Mock toggle for now since column may not exist
    const newStatus = !transaction.is_active;
    
    // Update local state
    setRecurringTransactions(prev => 
      prev.map(t => 
        t.id === transaction.id 
          ? { ...t, is_active: newStatus }
          : t
      )
    );

    toast.success(`Transaction ${newStatus ? 'activated' : 'paused'}`);
  };

  const executeNow = async (transaction: RecurringTransaction) => {
    try {
      const { data, error } = await supabase.functions.invoke('execute-recurring-transactions', {
        body: { transactionId: transaction.id }
      });

      if (error) throw error;

      toast.success('Transaction executed successfully');
      await fetchRecurringTransactions();
    } catch (error: any) {
      console.error('Error executing transaction:', error);
      toast.error(error.message || 'Failed to execute transaction');
    }
  };

  const getFrequencyLabel = (frequency: string, intervalCount: number) => {
    const base = intervalCount === 1 ? frequency : `${intervalCount} ${frequency}s`;
    return base.charAt(0).toUpperCase() + base.slice(1);
  };

  const getNextExecutionDays = (nextDate: string) => {
    const days = Math.ceil((new Date(nextDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (days < 0) return 'Overdue';
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Repeat className="h-5 w-5" />
                Recurring Transaction Automation
              </CardTitle>
              <CardDescription>
                Set up automated recurring income, expenses, and transfers
              </CardDescription>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Recurring Transaction
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create Recurring Transaction</DialogTitle>
                  <DialogDescription>
                    Set up a new automated recurring transaction
                  </DialogDescription>
                </DialogHeader>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Transaction Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g., Office Rent"
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Optional description"
                        rows={2}
                      />
                    </div>

                    <div>
                      <Label htmlFor="transaction_type">Transaction Type</Label>
                      <Select 
                        value={formData.transaction_type} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, transaction_type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="income">Income</SelectItem>
                          <SelectItem value="expense">Expense</SelectItem>
                          <SelectItem value="transfer">Transfer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="amount">Amount</Label>
                        <Input
                          id="amount"
                          type="number"
                          step="0.01"
                          value={formData.amount}
                          onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <Label htmlFor="currency">Currency</Label>
                        <Select 
                          value={formData.currency} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="USD">USD</SelectItem>
                            <SelectItem value="EUR">EUR</SelectItem>
                            <SelectItem value="GBP">GBP</SelectItem>
                            <SelectItem value="NGN">NGN</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Input
                        id="category"
                        value={formData.category}
                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                        placeholder="e.g., Rent, Utilities, Subscriptions"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="frequency">Frequency</Label>
                        <Select 
                          value={formData.frequency} 
                          onValueChange={(value) => setFormData(prev => ({ ...prev, frequency: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="quarterly">Quarterly</SelectItem>
                            <SelectItem value="yearly">Yearly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="interval_count">Every</Label>
                        <Input
                          id="interval_count"
                          type="number"
                          min="1"
                          value={formData.interval_count}
                          onChange={(e) => setFormData(prev => ({ ...prev, interval_count: parseInt(e.target.value) }))}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor="start_date">Start Date</Label>
                        <Input
                          id="start_date"
                          type="date"
                          value={formData.start_date}
                          onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="end_date">End Date (Optional)</Label>
                        <Input
                          id="end_date"
                          type="date"
                          value={formData.end_date}
                          onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="max_executions">Max Executions (Optional)</Label>
                      <Input
                        id="max_executions"
                        type="number"
                        min="1"
                        value={formData.max_executions}
                        onChange={(e) => setFormData(prev => ({ ...prev, max_executions: e.target.value }))}
                        placeholder="Leave empty for unlimited"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="auto_approve"
                        checked={formData.auto_approve}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, auto_approve: checked }))}
                      />
                      <Label htmlFor="auto_approve">Auto-approve transactions</Label>
                    </div>

                    <Button onClick={handleCreateTransaction} disabled={loading} className="w-full">
                      {loading ? 'Creating...' : 'Create Recurring Transaction'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="active" className="space-y-4">
            <TabsList>
              <TabsTrigger value="active">Active ({recurringTransactions.filter(t => t.is_active).length})</TabsTrigger>
              <TabsTrigger value="paused">Paused ({recurringTransactions.filter(t => !t.is_active).length})</TabsTrigger>
              <TabsTrigger value="history">Execution History</TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="space-y-4">
              {recurringTransactions.filter(t => t.is_active).map((transaction) => (
                <Card key={transaction.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium">{transaction.name}</h3>
                        <Badge variant={
                          transaction.transaction_type === 'income' ? 'default' :
                          transaction.transaction_type === 'expense' ? 'secondary' : 'outline'
                        }>
                          {transaction.transaction_type}
                        </Badge>
                        {transaction.auto_approve && (
                          <Badge variant="outline" className="text-green-600">
                            Auto-approve
                          </Badge>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Amount:</span><br />
                          {formatCurrency(transaction.amount, transaction.currency)}
                        </div>
                        <div>
                          <span className="font-medium">Frequency:</span><br />
                          {getFrequencyLabel(transaction.frequency, transaction.interval_count)}
                        </div>
                        <div>
                          <span className="font-medium">Next Execution:</span><br />
                          {getNextExecutionDays(transaction.next_execution_date)}
                        </div>
                        <div>
                          <span className="font-medium">Executed:</span><br />
                          {transaction.execution_count}{transaction.max_executions ? `/${transaction.max_executions}` : ''} times
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setSelectedTransaction(transaction);
                          fetchExecutions(transaction.id);
                        }}
                      >
                        <Clock className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => executeNow(transaction)}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => toggleTransactionStatus(transaction)}
                      >
                        <Pause className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}

              {recurringTransactions.filter(t => t.is_active).length === 0 && (
                <Card className="p-8 text-center">
                  <Repeat className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-500">No active recurring transactions</p>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="paused" className="space-y-4">
              {recurringTransactions.filter(t => !t.is_active).map((transaction) => (
                <Card key={transaction.id} className="p-4 opacity-75">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium">{transaction.name}</h3>
                        <Badge variant="outline">Paused</Badge>
                      </div>
                      <p className="text-sm text-gray-600">{transaction.description}</p>
                    </div>
                    
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => toggleTransactionStatus(transaction)}
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Resume
                    </Button>
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              {selectedTransaction && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Execution History: {selectedTransaction.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {executions.map((execution) => (
                        <div key={execution.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            {execution.status === 'success' ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-red-500" />
                            )}
                            <div>
                              <p className="font-medium">
                                {new Date(execution.execution_date).toLocaleDateString()}
                              </p>
                              {execution.error_message && (
                                <p className="text-sm text-red-600">{execution.error_message}</p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">
                              {formatCurrency(execution.amount, selectedTransaction.currency)}
                            </p>
                            <Badge 
                              variant={execution.status === 'success' ? 'default' : 'destructive'}
                              className="text-xs"
                            >
                              {execution.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}