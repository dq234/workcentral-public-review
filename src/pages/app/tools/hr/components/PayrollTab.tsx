import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, CalendarCheck, DollarSign, FileText, Plus, Calculator, Download, Eye } from 'lucide-react';
import { usePayroll, usePayrollEntries } from '../hooks/usePayroll';
import { useAuth } from '@/hooks/useAuth';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import PayrollRunProcessor from './PayrollRunProcessor';
import PayStubViewer from './PayStubViewer';
import { Employee } from '../types';

interface PayrollTabProps {
  employees: Employee[];
}

const PayrollTab: React.FC<PayrollTabProps> = ({ employees }) => {
  const { user } = useAuth();
  const { activeWorkspaceId } = useTenantIsolation();
  const {
    payrollPeriods,
    employeePayrollSettings,
    payrollDeductions,
    payrollRuns,
    isLoading,
    createPayrollPeriodMutation,
    createEmployeePayrollSettingsMutation,
    createPayrollDeductionMutation,
    createPayrollRunMutation
  } = usePayroll();

  const [activePayrollTab, setActivePayrollTab] = useState('overview');
  const [showCreatePeriodDialog, setShowCreatePeriodDialog] = useState(false);
  const [showCreateDeductionDialog, setShowCreateDeductionDialog] = useState(false);
  const [showRunProcessorDialog, setShowRunProcessorDialog] = useState(false);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [showPayStubViewer, setShowPayStubViewer] = useState(false);

  // Form states
  const [newPeriod, setNewPeriod] = useState({
    period_start: '',
    period_end: '',
    pay_date: ''
  });

  const [newDeduction, setNewDeduction] = useState({
    name: '',
    code: '',
    deduction_type: 'health_insurance' as const,
    calculation_method: 'fixed_amount' as const,
    amount: 0,
    percentage: 0,
    is_pre_tax: false,
    is_mandatory: false
  });

  const handleCreatePeriod = () => {
    if (!activeWorkspaceId || !user) return;

    createPayrollPeriodMutation.mutate({
      workspace_id: activeWorkspaceId,
      created_by: user.id,
      status: 'draft' as const,
      ...newPeriod
    });

    setNewPeriod({ period_start: '', period_end: '', pay_date: '' });
    setShowCreatePeriodDialog(false);
  };

  const handleCreateDeduction = () => {
    if (!activeWorkspaceId) return;

    createPayrollDeductionMutation.mutate({
      workspace_id: activeWorkspaceId,
      ...newDeduction
    });

    setNewDeduction({
      name: '',
      code: '',
      deduction_type: 'health_insurance',
      calculation_method: 'fixed_amount',
      amount: 0,
      percentage: 0,
      is_pre_tax: false,
      is_mandatory: false
    });
    setShowCreateDeductionDialog(false);
  };

  const handleCreatePayrollRun = (periodId: string) => {
    if (!activeWorkspaceId) return;

    const period = payrollPeriods.find(p => p.id === periodId);
    if (!period) return;

    createPayrollRunMutation.mutate({
      pay_period_start: period.period_start,
      pay_period_end: period.period_end,
      workspace_id: activeWorkspaceId,
      total_gross: 0,
      total_net: 0,
      total_deductions: 0,
      status: 'draft'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'approved': return 'bg-blue-100 text-blue-800';
      case 'processed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Payroll Management</h2>
          <p className="text-muted-foreground">Automated payroll processing and calculations</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showCreatePeriodDialog} onOpenChange={setShowCreatePeriodDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Pay Period
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Pay Period</DialogTitle>
                <DialogDescription>
                  Set up a new payroll period for processing employee payments.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="period_start">Period Start</Label>
                    <Input
                      id="period_start"
                      type="date"
                      value={newPeriod.period_start}
                      onChange={(e) => setNewPeriod(prev => ({ ...prev, period_start: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="period_end">Period End</Label>
                    <Input
                      id="period_end"
                      type="date"
                      value={newPeriod.period_end}
                      onChange={(e) => setNewPeriod(prev => ({ ...prev, period_end: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="pay_date">Pay Date</Label>
                  <Input
                    id="pay_date"
                    type="date"
                    value={newPeriod.pay_date}
                    onChange={(e) => setNewPeriod(prev => ({ ...prev, pay_date: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreatePeriodDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreatePeriod}>Create Period</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activePayrollTab} onValueChange={setActivePayrollTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="periods">Pay Periods</TabsTrigger>
          <TabsTrigger value="runs">Payroll Runs</TabsTrigger>
          <TabsTrigger value="deductions">Deductions</TabsTrigger>
          <TabsTrigger value="settings">Employee Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{employees.length}</div>
                <p className="text-xs text-muted-foreground">Active employees</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Period</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{payrollPeriods.length > 0 ? 'Active' : 'None'}</div>
                <p className="text-xs text-muted-foreground">
                  {payrollPeriods.length > 0
                    ? `${payrollPeriods[0].period_start} - ${payrollPeriods[0].period_end}`
                    : 'Create a pay period'
                  }
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Payroll Runs</CardTitle>
                <CalendarCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{payrollRuns.length}</div>
                <p className="text-xs text-muted-foreground">Total runs processed</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Deductions</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{payrollDeductions.length}</div>
                <p className="text-xs text-muted-foreground">Active deductions</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Payroll Activity</CardTitle>
              <CardDescription>Latest payroll runs and updates</CardDescription>
            </CardHeader>
            <CardContent>
              {payrollRuns.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Period</TableHead>
                      <TableHead>Employees</TableHead>
                      <TableHead>Total Gross</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                  {payrollRuns.slice(0, 5).map((run) => (
                      <TableRow key={run.id}>
                        <TableCell>{new Date(run.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          {`${run.pay_period_start} - ${run.pay_period_end}`}
                        </TableCell>
                        <TableCell>{employees.length}</TableCell>
                        <TableCell>${run.total_gross.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(run.status)}>
                            {run.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Calculator className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Payroll Runs Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create a pay period and run payroll to get started.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="periods" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pay Periods</CardTitle>
              <CardDescription>Manage payroll periods and schedules</CardDescription>
            </CardHeader>
            <CardContent>
              {payrollPeriods.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Period Start</TableHead>
                      <TableHead>Period End</TableHead>
                      <TableHead>Pay Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payrollPeriods.map((period) => (
                      <TableRow key={period.id}>
                        <TableCell>{period.period_start}</TableCell>
                        <TableCell>{period.period_end}</TableCell>
                        <TableCell>{period.pay_date}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(period.status)}>
                            {period.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleCreatePayrollRun(period.id)}
                            disabled={period.status === 'completed'}
                          >
                            <Calculator className="h-4 w-4 mr-2" />
                            Run Payroll
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Pay Periods</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first pay period to start processing payroll.
                  </p>
                  <Button onClick={() => setShowCreatePeriodDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Pay Period
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deductions" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Payroll Deductions</CardTitle>
                <CardDescription>Manage employee deductions and benefits</CardDescription>
              </div>
              <Dialog open={showCreateDeductionDialog} onOpenChange={setShowCreateDeductionDialog}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Deduction
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Deduction</DialogTitle>
                    <DialogDescription>
                      Set up a new payroll deduction for employees.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Name</Label>
                        <Input
                          id="name"
                          value={newDeduction.name}
                          onChange={(e) => setNewDeduction(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Health Insurance"
                        />
                      </div>
                      <div>
                        <Label htmlFor="code">Code</Label>
                        <Input
                          id="code"
                          value={newDeduction.code}
                          onChange={(e) => setNewDeduction(prev => ({ ...prev, code: e.target.value }))}
                          placeholder="HEALTH"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="deduction_type">Type</Label>
                      <Select
                        value={newDeduction.deduction_type}
                        onValueChange={(value: any) => setNewDeduction(prev => ({ ...prev, deduction_type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="health_insurance">Health Insurance</SelectItem>
                          <SelectItem value="dental_insurance">Dental Insurance</SelectItem>
                          <SelectItem value="vision_insurance">Vision Insurance</SelectItem>
                          <SelectItem value="retirement_401k">401(k) Retirement</SelectItem>
                          <SelectItem value="life_insurance">Life Insurance</SelectItem>
                          <SelectItem value="parking">Parking</SelectItem>
                          <SelectItem value="union_dues">Union Dues</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="calculation_method">Calculation Method</Label>
                      <Select
                        value={newDeduction.calculation_method}
                        onValueChange={(value: any) => setNewDeduction(prev => ({ ...prev, calculation_method: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
                          <SelectItem value="percentage">Percentage of Gross</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {newDeduction.calculation_method === 'fixed_amount' ? (
                      <div>
                        <Label htmlFor="amount">Amount ($)</Label>
                        <Input
                          id="amount"
                          type="number"
                          value={newDeduction.amount}
                          onChange={(e) => setNewDeduction(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                        />
                      </div>
                    ) : (
                      <div>
                        <Label htmlFor="percentage">Percentage (%)</Label>
                        <Input
                          id="percentage"
                          type="number"
                          step="0.01"
                          value={newDeduction.percentage}
                          onChange={(e) => setNewDeduction(prev => ({ ...prev, percentage: parseFloat(e.target.value) || 0 }))}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateDeductionDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateDeduction}>Create Deduction</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {payrollDeductions.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Pre-Tax</TableHead>
                      <TableHead>Mandatory</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payrollDeductions.map((deduction) => (
                      <TableRow key={deduction.id}>
                        <TableCell className="font-medium">{deduction.name}</TableCell>
                        <TableCell>{deduction.code}</TableCell>
                        <TableCell className="capitalize">{deduction.deduction_type.replace('_', ' ')}</TableCell>
                        <TableCell className="capitalize">{deduction.calculation_method.replace('_', ' ')}</TableCell>
                        <TableCell>
                          {deduction.calculation_method === 'fixed_amount' 
                            ? `$${deduction.amount?.toFixed(2) || '0.00'}`
                            : `${(deduction.percentage || 0) * 100}%`
                          }
                        </TableCell>
                        <TableCell>
                          <Badge variant={deduction.is_pre_tax ? 'default' : 'secondary'}>
                            {deduction.is_pre_tax ? 'Yes' : 'No'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={deduction.is_mandatory ? 'destructive' : 'outline'}>
                            {deduction.is_mandatory ? 'Yes' : 'No'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Deductions</h3>
                  <p className="text-muted-foreground mb-4">
                    Create payroll deductions to automatically calculate employee benefits and withholdings.
                  </p>
                  <Button onClick={() => setShowCreateDeductionDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Deduction
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ... rest of the tab content */}
        
      </Tabs>

      {/* Dialogs */}
      {showRunProcessorDialog && selectedRunId && (
        <PayrollRunProcessor
          runId={selectedRunId}
          employees={employees}
          onClose={() => {
            setShowRunProcessorDialog(false);
            setSelectedRunId(null);
          }}
        />
      )}

      {showPayStubViewer && selectedEmployee && selectedRunId && (
        <PayStubViewer
          employeeId={selectedEmployee}
          runId={selectedRunId}
          onClose={() => {
            setShowPayStubViewer(false);
            setSelectedEmployee(null);
          }}
        />
      )}
    </div>
  );
};

export default PayrollTab;
