import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload, Download, CheckCircle, XCircle, AlertTriangle, Plus, FileText, DollarSign } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { formatCurrency } from '@/utils/currency';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface BankTransaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: string;
  reference?: string;
  category?: string;
}

interface ReconciliationItem {
  id: string;
  bank_transaction_id?: string;
  system_transaction_id?: string;
  date: string;
  description: string;
  bank_amount?: number;
  system_amount?: number;
  status: string;
  difference?: number;
  reconciled_by?: string;
  reconciled_at?: string;
}

export function BankReconciliation() {
  const [bankTransactions, setBankTransactions] = useState<BankTransaction[]>([]);
  const [systemTransactions, setSystemTransactions] = useState<any[]>([]);
  const [reconciliationItems, setReconciliationItems] = useState<ReconciliationItem[]>([]);
  const [selectedBankTransactions, setSelectedBankTransactions] = useState<string[]>([]);
  const [selectedSystemTransactions, setSelectedSystemTransactions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  const { activeWorkspace } = useWorkspace();
  const { toast } = useToast();

  useEffect(() => {
    if (activeWorkspace?.id) {
      fetchData();
    }
  }, [activeWorkspace?.id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch system transactions from invoices and expenses
      const { data: invoices, error: invoicesError } = await supabase
        .from('finance_invoices')
        .select('*')
        .eq('workspace_id', activeWorkspace?.id)
        .eq('status', 'paid');

      if (invoicesError) throw invoicesError;

      const { data: expenses, error: expensesError } = await supabase
        .from('finance_expenses')
        .select('*')
        .eq('workspace_id', activeWorkspace?.id);

      if (expensesError) throw expensesError;

      // Combine invoices and expenses as system transactions
      const systemTxns = [
        ...(invoices || []).map(inv => ({
          id: inv.id,
          date: inv.paid_date || inv.invoice_date,
          description: `Invoice ${inv.invoice_number}`,
          amount: inv.total_amount,
          type: 'credit' as const,
          source: 'invoice'
        })),
        ...(expenses || []).map(exp => ({
          id: exp.id,
          date: exp.expense_date,
          description: exp.description,
          amount: exp.amount,
          type: 'debit' as const,
          source: 'expense'
        }))
      ];

      setSystemTransactions(systemTxns);

      // Fetch existing bank transactions
      const { data: bankTxns, error: bankError } = await supabase
        .from('bank_transactions')
        .select('*')
        .eq('workspace_id', activeWorkspace?.id)
        .order('date', { ascending: false });

      if (bankError && bankError.code !== 'PGRST116') {
        throw bankError;
      }

      setBankTransactions(bankTxns || []);

      // Fetch reconciliation status
      const { data: reconciliation, error: reconError } = await supabase
        .from('bank_reconciliation')
        .select('*')
        .eq('workspace_id', activeWorkspace?.id);

      if (reconError && reconError.code !== 'PGRST116') {
        throw reconError;
      }

      setReconciliationItems(reconciliation || []);

    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load reconciliation data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      
      // Parse CSV file (simplified - in production, use a CSV parsing library)
      const text = await file.text();
      const lines = text.split('\n');
      const headers = lines[0].split(',');
      
      const parsedTransactions: BankTransaction[] = lines.slice(1)
        .filter(line => line.trim())
        .map((line, index) => {
          const values = line.split(',');
          return {
            id: `bank-${Date.now()}-${index}`,
            date: values[0]?.trim() || '',
            description: values[1]?.trim() || '',
            amount: parseFloat(values[2]?.trim() || '0'),
            type: parseFloat(values[2]?.trim() || '0') > 0 ? 'credit' : 'debit',
            reference: values[3]?.trim() || undefined,
          };
        });

      // Save to database
      const { error } = await supabase
        .from('bank_transactions')
        .insert(
          parsedTransactions.map(txn => ({
            ...txn,
            workspace_id: activeWorkspace?.id,
            amount: Math.abs(txn.amount), // Store as positive, type indicates debit/credit
          }))
        );

      if (error) throw error;

      setBankTransactions(prev => [...parsedTransactions, ...prev]);
      setIsUploadDialogOpen(false);
      
      toast({
        title: "Success",
        description: `Imported ${parsedTransactions.length} bank transactions`,
      });

    } catch (error) {
      console.error('Error uploading file:', error);
      toast({
        title: "Error",
        description: "Failed to import bank transactions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAutoMatch = async () => {
    try {
      setLoading(true);

      const matches: ReconciliationItem[] = [];
      const tolerance = 0.01; // 1 cent tolerance

      bankTransactions.forEach(bankTxn => {
        const potentialMatches = systemTransactions.filter(sysTxn => {
          const dateDiff = Math.abs(new Date(bankTxn.date).getTime() - new Date(sysTxn.date).getTime());
          const amountMatches = Math.abs(bankTxn.amount - sysTxn.amount) <= tolerance;
          const withinDateRange = dateDiff <= 7 * 24 * 60 * 60 * 1000; // 7 days
          
          return amountMatches && withinDateRange;
        });

        if (potentialMatches.length === 1) {
          const match = potentialMatches[0];
          matches.push({
            id: `match-${bankTxn.id}-${match.id}`,
            bank_transaction_id: bankTxn.id,
            system_transaction_id: match.id,
            date: bankTxn.date,
            description: bankTxn.description,
            bank_amount: bankTxn.amount,
            system_amount: match.amount,
            status: 'matched',
            difference: 0,
          });
        }
      });

      // Save matches to database
      if (matches.length > 0) {
        const { error } = await supabase
          .from('bank_reconciliation')
          .insert(
            matches.map(match => ({
              ...match,
              workspace_id: activeWorkspace?.id,
            }))
          );

        if (error) throw error;
      }

      setReconciliationItems(prev => [...matches, ...prev]);
      
      toast({
        title: "Success",
        description: `Auto-matched ${matches.length} transactions`,
      });

    } catch (error) {
      console.error('Error auto-matching:', error);
      toast({
        title: "Error",
        description: "Failed to auto-match transactions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleManualMatch = async () => {
    if (selectedBankTransactions.length !== 1 || selectedSystemTransactions.length !== 1) {
      toast({
        title: "Invalid Selection",
        description: "Please select exactly one bank transaction and one system transaction to match",
        variant: "destructive",
      });
      return;
    }

    try {
      const bankTxn = bankTransactions.find(t => t.id === selectedBankTransactions[0]);
      const sysTxn = systemTransactions.find(t => t.id === selectedSystemTransactions[0]);
      
      if (!bankTxn || !sysTxn) return;

      const matchItem: ReconciliationItem = {
        id: `manual-${bankTxn.id}-${sysTxn.id}`,
        bank_transaction_id: bankTxn.id,
        system_transaction_id: sysTxn.id,
        date: bankTxn.date,
        description: bankTxn.description,
        bank_amount: bankTxn.amount,
        system_amount: sysTxn.amount,
        status: Math.abs(bankTxn.amount - sysTxn.amount) <= 0.01 ? 'matched' : 'discrepancy',
        difference: bankTxn.amount - sysTxn.amount,
      };

      const { error } = await supabase
        .from('bank_reconciliation')
        .insert({
          ...matchItem,
          workspace_id: activeWorkspace?.id,
        });

      if (error) throw error;

      setReconciliationItems(prev => [matchItem, ...prev]);
      setSelectedBankTransactions([]);
      setSelectedSystemTransactions([]);
      
      toast({
        title: "Success",
        description: "Transactions matched manually",
      });

    } catch (error) {
      console.error('Error manual matching:', error);
      toast({
        title: "Error",
        description: "Failed to match transactions",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'matched':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'discrepancy':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default:
        return <XCircle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'matched':
        return 'bg-green-100 text-green-800';
      case 'discrepancy':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-red-100 text-red-800';
    }
  };

  const matchedTransactions = reconciliationItems.filter(item => item.status === 'matched');
  const unmatchedBankTransactions = bankTransactions.filter(txn => 
    !reconciliationItems.some(item => item.bank_transaction_id === txn.id)
  );
  const unmatchedSystemTransactions = systemTransactions.filter(txn => 
    !reconciliationItems.some(item => item.system_transaction_id === txn.id)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Bank Reconciliation</h2>
          <p className="text-muted-foreground">Match bank transactions with your accounting records</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Import Bank Statement
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import Bank Statement</DialogTitle>
                <DialogDescription>
                  Upload a CSV file with your bank transactions. Expected columns: Date, Description, Amount, Reference
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="bank-file">Select CSV File</Label>
                  <Input
                    id="bank-file"
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                  />
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Button onClick={handleAutoMatch} disabled={loading}>
            Auto Match
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Bank Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bankTransactions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Matched Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{matchedTransactions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Unmatched Bank</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{unmatchedBankTransactions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Unmatched System</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{unmatchedSystemTransactions.length}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="matching">Manual Matching</TabsTrigger>
          <TabsTrigger value="discrepancies">Discrepancies</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Reconciliation Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Bank Amount</TableHead>
                    <TableHead>System Amount</TableHead>
                    <TableHead>Difference</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reconciliationItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(item.status)}
                          <Badge className={getStatusColor(item.status)}>
                            {item.status.toUpperCase()}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>{format(new Date(item.date), 'MMM dd, yyyy')}</TableCell>
                      <TableCell>{item.description}</TableCell>
                      <TableCell>{formatCurrency(item.bank_amount || 0)}</TableCell>
                      <TableCell>{formatCurrency(item.system_amount || 0)}</TableCell>
                      <TableCell className={item.difference !== 0 ? 'text-red-600' : ''}>
                        {item.difference ? formatCurrency(Math.abs(item.difference)) : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="matching" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Unmatched Bank Transactions</CardTitle>
                <CardDescription>Select transactions to match</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {unmatchedBankTransactions.map((txn) => (
                    <div key={txn.id} className="flex items-center space-x-2 p-2 border rounded">
                      <Checkbox
                        checked={selectedBankTransactions.includes(txn.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedBankTransactions([txn.id]);
                          } else {
                            setSelectedBankTransactions([]);
                          }
                        }}
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{txn.description}</div>
                        <div className="text-xs text-muted-foreground">
                          {format(new Date(txn.date), 'MMM dd, yyyy')} • {formatCurrency(txn.amount)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Unmatched System Transactions</CardTitle>
                <CardDescription>Select transactions to match</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {unmatchedSystemTransactions.map((txn) => (
                    <div key={txn.id} className="flex items-center space-x-2 p-2 border rounded">
                      <Checkbox
                        checked={selectedSystemTransactions.includes(txn.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedSystemTransactions([txn.id]);
                          } else {
                            setSelectedSystemTransactions([]);
                          }
                        }}
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{txn.description}</div>
                        <div className="text-xs text-muted-foreground">
                          {format(new Date(txn.date), 'MMM dd, yyyy')} • {formatCurrency(txn.amount)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-center">
            <Button 
              onClick={handleManualMatch}
              disabled={selectedBankTransactions.length !== 1 || selectedSystemTransactions.length !== 1}
            >
              Match Selected Transactions
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="discrepancies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Transaction Discrepancies</CardTitle>
              <CardDescription>Review transactions with amount differences</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Bank Amount</TableHead>
                    <TableHead>System Amount</TableHead>
                    <TableHead>Difference</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reconciliationItems
                    .filter(item => item.status === 'discrepancy')
                    .map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{format(new Date(item.date), 'MMM dd, yyyy')}</TableCell>
                      <TableCell>{item.description}</TableCell>
                      <TableCell>{formatCurrency(item.bank_amount || 0)}</TableCell>
                      <TableCell>{formatCurrency(item.system_amount || 0)}</TableCell>
                      <TableCell className="text-red-600">
                        {formatCurrency(Math.abs(item.difference || 0))}
                      </TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm">
                          Investigate
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {reconciliationItems.filter(item => item.status === 'discrepancy').length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No discrepancies found
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}