import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { 
  FileDown, 
  Play, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Building2,
  Users,
  DollarSign,
  FileSpreadsheet,
  Download,
  Send,
  Eye
} from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface PayrollBatch {
  id: string;
  batch_reference: string;
  pay_period_start: string;
  pay_period_end: string;
  payment_date: string;
  status: string;
  total_employees: number;
  total_gross: number;
  total_deductions: number;
  total_net: number;
  currency: string;
  bank_file_format: string;
  created_at: string;
}

interface PayrollBatchItem {
  id: string;
  batch_id: string;
  employee_id: string;
  employee_name: string;
  bank_name: string;
  bank_code: string;
  account_number: string;
  base_salary: number;
  allowances: number;
  deductions: number;
  tax_amount: number;
  net_pay: number;
  payment_status: string;
}

const NIGERIAN_BANKS = [
  { code: '044', name: 'Access Bank' },
  { code: '063', name: 'Diamond Bank' },
  { code: '050', name: 'Ecobank' },
  { code: '070', name: 'Fidelity Bank' },
  { code: '011', name: 'First Bank' },
  { code: '214', name: 'FCMB' },
  { code: '058', name: 'GTBank' },
  { code: '030', name: 'Heritage Bank' },
  { code: '301', name: 'Jaiz Bank' },
  { code: '082', name: 'Keystone Bank' },
  { code: '526', name: 'Parallex Bank' },
  { code: '076', name: 'Polaris Bank' },
  { code: '101', name: 'Providus Bank' },
  { code: '221', name: 'Stanbic IBTC' },
  { code: '068', name: 'Standard Chartered' },
  { code: '232', name: 'Sterling Bank' },
  { code: '100', name: 'Suntrust Bank' },
  { code: '032', name: 'Union Bank' },
  { code: '033', name: 'UBA' },
  { code: '215', name: 'Unity Bank' },
  { code: '035', name: 'Wema Bank' },
  { code: '057', name: 'Zenith Bank' },
];

const PayrollBatchProcessor: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedBatch, setSelectedBatch] = useState<string | null>(null);
  const [newBatchData, setNewBatchData] = useState({
    pay_period_start: '',
    pay_period_end: '',
    payment_date: '',
    bank_file_format: 'nibss',
  });

  // Fetch payroll batches
  const { data: batches = [], isLoading: batchesLoading } = useQuery({
    queryKey: ['payroll_batches'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payroll_batches')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as PayrollBatch[];
    },
  });

  // Fetch batch items for selected batch
  const { data: batchItems = [] } = useQuery({
    queryKey: ['payroll_batch_items', selectedBatch],
    queryFn: async () => {
      if (!selectedBatch) return [];
      const { data, error } = await supabase
        .from('payroll_batch_items')
        .select('*')
        .eq('batch_id', selectedBatch);
      if (error) throw error;
      return data as PayrollBatchItem[];
    },
    enabled: !!selectedBatch,
  });

  // Fetch employees for batch creation
  const { data: employees = [] } = useQuery({
    queryKey: ['employees_for_payroll'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .in('employment_status', ['full_time', 'part_time', 'contract', 'intern']);
      if (error) throw error;
      return data;
    },
  });

  // Create batch mutation
  const createBatchMutation = useMutation({
    mutationFn: async () => {
      const batchReference = `PAY-${new Date().getFullYear()}-${String(batches.length + 1).padStart(4, '0')}`;
      
      // Get workspace from profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();

      // Create batch
      const { data: batch, error: batchError } = await supabase
        .from('payroll_batches')
        .insert({
          workspace_id: profile?.workspace_id || '',
          batch_reference: batchReference,
          pay_period_start: newBatchData.pay_period_start,
          pay_period_end: newBatchData.pay_period_end,
          payment_date: newBatchData.payment_date,
          bank_file_format: newBatchData.bank_file_format,
          total_employees: employees.length,
          created_by: user?.id,
        })
        .select()
        .single();

      if (batchError) throw batchError;

      // Create batch items for each employee
      const batchItems = employees.map(emp => {
        const bankDetails = emp.bank_details as Record<string, unknown> | null;
        return {
          batch_id: batch.id,
          employee_id: emp.id,
          employee_name: `${emp.first_name} ${emp.last_name}`,
          bank_name: (bankDetails?.bank_name as string) || '',
          bank_code: (bankDetails?.bank_code as string) || '',
          account_number: (bankDetails?.account_number as string) || '',
          base_salary: Number(emp.salary) || 0,
          allowances: 0,
          deductions: 0,
          tax_amount: 0,
          net_pay: Number(emp.salary) || 0,
        };
      });

      const { error: itemsError } = await supabase
        .from('payroll_batch_items')
        .insert(batchItems);

      if (itemsError) throw itemsError;

      // Update batch totals
      const totalGross = batchItems.reduce((sum, item) => sum + item.base_salary + item.allowances, 0);
      const totalDeductions = batchItems.reduce((sum, item) => sum + item.deductions + item.tax_amount, 0);
      const totalNet = batchItems.reduce((sum, item) => sum + item.net_pay, 0);

      await supabase
        .from('payroll_batches')
        .update({
          total_gross: totalGross,
          total_deductions: totalDeductions,
          total_net: totalNet,
        })
        .eq('id', batch.id);

      return batch;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll_batches'] });
      toast.success('Payroll batch created successfully');
      setNewBatchData({
        pay_period_start: '',
        pay_period_end: '',
        payment_date: '',
        bank_file_format: 'nibss',
      });
    },
    onError: (error: any) => {
      toast.error(`Failed to create batch: ${error.message}`);
    },
  });

  // Generate bank file
  const generateBankFile = (batch: PayrollBatch, items: PayrollBatchItem[]) => {
    let content = '';
    const format = batch.bank_file_format;

    if (format === 'nibss') {
      // NIBSS NIP format
      content = items.map((item, index) => {
        return [
          String(index + 1).padStart(6, '0'), // Serial
          item.bank_code.padEnd(3, '0'), // Bank Code
          item.account_number.padStart(10, '0'), // Account Number
          item.net_pay.toFixed(2).replace('.', '').padStart(15, '0'), // Amount in kobo
          item.employee_name.substring(0, 30).padEnd(30, ' '), // Beneficiary Name
          batch.batch_reference, // Narration
        ].join(',');
      }).join('\n');
    } else {
      // CSV format
      content = 'Serial,Bank Code,Bank Name,Account Number,Beneficiary Name,Amount,Narration\n';
      content += items.map((item, index) => {
        return [
          index + 1,
          item.bank_code,
          item.bank_name,
          item.account_number,
          `"${item.employee_name}"`,
          item.net_pay.toFixed(2),
          batch.batch_reference,
        ].join(',');
      }).join('\n');
    }

    // Download file
    const blob = new Blob([content], { type: format === 'nibss' ? 'text/plain' : 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${batch.batch_reference}.${format === 'nibss' ? 'txt' : 'csv'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast.success(`Bank file generated: ${batch.batch_reference}`);
  };

  // Approve batch mutation
  const approveBatchMutation = useMutation({
    mutationFn: async (batchId: string) => {
      const { error } = await supabase
        .from('payroll_batches')
        .update({
          status: 'approved',
          approved_by: user?.id,
          approved_at: new Date().toISOString(),
        })
        .eq('id', batchId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll_batches'] });
      toast.success('Batch approved');
    },
  });

  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: React.ReactNode }> = {
      draft: { variant: 'secondary', icon: <Clock className="h-3 w-3" /> },
      pending_approval: { variant: 'outline', icon: <Clock className="h-3 w-3" /> },
      approved: { variant: 'default', icon: <CheckCircle className="h-3 w-3" /> },
      processing: { variant: 'outline', icon: <Play className="h-3 w-3" /> },
      completed: { variant: 'default', icon: <CheckCircle className="h-3 w-3" /> },
      failed: { variant: 'destructive', icon: <AlertCircle className="h-3 w-3" /> },
    };
    const { variant, icon } = config[status] || config.draft;
    return (
      <Badge variant={variant} className="flex items-center gap-1">
        {icon}
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const formatCurrency = (amount: number, currency = 'NGN') => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="batches" className="space-y-6">
        <TabsList>
          <TabsTrigger value="batches">Payroll Batches</TabsTrigger>
          <TabsTrigger value="create">Create Batch</TabsTrigger>
          {selectedBatch && (
            <TabsTrigger value="details">Batch Details</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="batches" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Batches</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{batches.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending Approval</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-warning">
                  {batches.filter(b => b.status === 'pending_approval').length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-success">
                  {batches.filter(b => b.status === 'completed').length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Processed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(batches.filter(b => b.status === 'completed').reduce((sum, b) => sum + (b.total_net || 0), 0))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5" />
                Payroll Batches
              </CardTitle>
            </CardHeader>
            <CardContent>
              {batchesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : batches.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No payroll batches found. Create one to get started.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Pay Period</TableHead>
                      <TableHead>Payment Date</TableHead>
                      <TableHead>Employees</TableHead>
                      <TableHead>Net Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {batches.map((batch) => (
                      <TableRow key={batch.id}>
                        <TableCell className="font-medium">{batch.batch_reference}</TableCell>
                        <TableCell>
                          {new Date(batch.pay_period_start).toLocaleDateString()} - {new Date(batch.pay_period_end).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{new Date(batch.payment_date).toLocaleDateString()}</TableCell>
                        <TableCell>{batch.total_employees}</TableCell>
                        <TableCell>{formatCurrency(batch.total_net, batch.currency)}</TableCell>
                        <TableCell>{getStatusBadge(batch.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedBatch(batch.id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {batch.status === 'draft' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => approveBatchMutation.mutate(batch.id)}
                              >
                                <Send className="h-4 w-4" />
                              </Button>
                            )}
                            {['approved', 'completed'].includes(batch.status) && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => generateBankFile(batch, batchItems)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="create" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create New Payroll Batch</CardTitle>
              <CardDescription>
                Generate a new payroll batch for processing employee salaries
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Pay Period Start</Label>
                  <Input
                    type="date"
                    value={newBatchData.pay_period_start}
                    onChange={(e) => setNewBatchData(prev => ({ ...prev, pay_period_start: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Pay Period End</Label>
                  <Input
                    type="date"
                    value={newBatchData.pay_period_end}
                    onChange={(e) => setNewBatchData(prev => ({ ...prev, pay_period_end: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Payment Date</Label>
                  <Input
                    type="date"
                    value={newBatchData.payment_date}
                    onChange={(e) => setNewBatchData(prev => ({ ...prev, payment_date: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Bank File Format</Label>
                  <Select
                    value={newBatchData.bank_file_format}
                    onValueChange={(value) => setNewBatchData(prev => ({ ...prev, bank_file_format: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nibss">NIBSS NIP Format</SelectItem>
                      <SelectItem value="csv">CSV Format</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-4 w-4" />
                  <span className="font-medium">Employees to Include: {employees.length}</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  All active employees will be included in this batch.
                </p>
              </div>

              <Button
                className="w-full"
                onClick={() => createBatchMutation.mutate()}
                disabled={createBatchMutation.isPending || !newBatchData.pay_period_start || !newBatchData.pay_period_end || !newBatchData.payment_date}
              >
                {createBatchMutation.isPending ? 'Creating...' : 'Create Payroll Batch'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {selectedBatch && (
          <TabsContent value="details" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Batch Details</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Bank</TableHead>
                      <TableHead>Account</TableHead>
                      <TableHead className="text-right">Base Salary</TableHead>
                      <TableHead className="text-right">Allowances</TableHead>
                      <TableHead className="text-right">Deductions</TableHead>
                      <TableHead className="text-right">Net Pay</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {batchItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.employee_name}</TableCell>
                        <TableCell>{item.bank_name || 'Not set'}</TableCell>
                        <TableCell>{item.account_number || 'Not set'}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.base_salary)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.allowances)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.deductions + item.tax_amount)}</TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(item.net_pay)}</TableCell>
                        <TableCell>
                          <Badge variant={item.payment_status === 'completed' ? 'default' : 'secondary'}>
                            {item.payment_status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};

export default PayrollBatchProcessor;
