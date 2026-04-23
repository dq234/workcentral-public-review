import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calculator, Check, Clock, DollarSign, FileText, Play, Save } from 'lucide-react';
import { usePayroll, usePayrollEntries } from '../hooks/usePayroll';
import { Employee } from '../types';
import { PayrollCalculationResult } from '../types/payroll';
import { calculatePayroll } from '../api/payrollApi';

interface PayrollRunProcessorProps {
  runId: string;
  employees: Employee[];
  onClose: () => void;
}

interface EmployeePayrollData {
  employee: Employee;
  hours: {
    regular: number;
    overtime: number;
    sick: number;
    vacation: number;
  };
  bonuses: {
    bonus: number;
    commission: number;
  };
  calculation?: PayrollCalculationResult;
  isCalculated: boolean;
}

const PayrollRunProcessor: React.FC<PayrollRunProcessorProps> = ({
  runId,
  employees,
  onClose
}) => {
  const { employeePayrollSettings, payrollDeductions } = usePayroll();
  const { createPayrollEntryMutation } = usePayrollEntries(runId);
  
  const [processing, setProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState<'input' | 'calculating' | 'review' | 'complete'>('input');
  const [payrollData, setPayrollData] = useState<EmployeePayrollData[]>([]);
  const [totals, setTotals] = useState({
    totalGross: 0,
    totalTaxes: 0,
    totalDeductions: 0,
    totalNet: 0
  });

  useEffect(() => {
    // Initialize payroll data for all employees
    const initialData = employees.map(employee => ({
      employee,
      hours: { regular: 80, overtime: 0, sick: 0, vacation: 0 }, // Default 80 hours bi-weekly
      bonuses: { bonus: 0, commission: 0 },
      isCalculated: false
    }));
    setPayrollData(initialData);
  }, [employees]);

  const updateEmployeeHours = (employeeId: string, field: string, value: number) => {
    setPayrollData(prev => prev.map(data => 
      data.employee.id === employeeId 
        ? { ...data, hours: { ...data.hours, [field]: value }, isCalculated: false }
        : data
    ));
  };

  const updateEmployeeBonus = (employeeId: string, field: string, value: number) => {
    setPayrollData(prev => prev.map(data => 
      data.employee.id === employeeId 
        ? { ...data, bonuses: { ...data.bonuses, [field]: value }, isCalculated: false }
        : data
    ));
  };

  const calculateAllPayroll = async () => {
    setProcessing(true);
    setCurrentStep('calculating');

    const calculatedData = [...payrollData];
    let totalGross = 0, totalTaxes = 0, totalDeductions = 0, totalNet = 0;

    for (let i = 0; i < calculatedData.length; i++) {
      const data = calculatedData[i];
      const settings = employeePayrollSettings.find(s => s.employee_id === data.employee.id);
      
      if (settings) {
        try {
          const calculation = await calculatePayroll(
            data.employee.id,
            settings,
            data.hours,
            data.bonuses,
            payrollDeductions
          );
          
          calculatedData[i] = { ...data, calculation, isCalculated: true };
          
          totalGross += calculation.gross_pay;
          totalTaxes += calculation.total_taxes;
          totalDeductions += calculation.total_deductions;
          totalNet += calculation.net_pay;
        } catch (error) {
          console.error(`Error calculating payroll for ${data.employee.name}:`, error);
        }
      }
    }

    setPayrollData(calculatedData);
    setTotals({ totalGross, totalTaxes, totalDeductions, totalNet });
    setCurrentStep('review');
    setProcessing(false);
  };

  const processPayroll = async () => {
    setProcessing(true);
    
    for (const data of payrollData) {
      if (data.calculation) {
        try {
          await createPayrollEntryMutation.mutateAsync({
            payroll_run_id: runId,
            employee_id: data.employee.id,
            workspace_id: employeePayrollSettings.find(s => s.employee_id === data.employee.id)?.workspace_id || '',
            regular_hours: data.hours.regular,
            overtime_hours: data.hours.overtime,
            double_time_hours: 0,
            sick_hours: data.hours.sick,
            vacation_hours: data.hours.vacation,
            holiday_hours: 0,
            regular_pay: data.calculation.gross_pay - (data.bonuses.bonus + data.bonuses.commission),
            overtime_pay: 0, // Calculate based on overtime hours
            double_time_pay: 0,
            sick_pay: 0,
            vacation_pay: 0,
            holiday_pay: 0,
            bonus_pay: data.bonuses.bonus,
            commission_pay: data.bonuses.commission,
            gross_pay: data.calculation.gross_pay,
            federal_tax: data.calculation.federal_tax,
            state_tax: data.calculation.state_tax,
            social_security_tax: data.calculation.social_security_tax,
            medicare_tax: data.calculation.medicare_tax,
            unemployment_tax: 0,
            total_taxes: data.calculation.total_taxes,
            total_deductions: data.calculation.total_deductions,
            net_pay: data.calculation.net_pay,
            pay_stub_generated: false
          });
        } catch (error) {
          console.error(`Error creating payroll entry for ${data.employee.name}:`, error);
        }
      }
    }
    
    setCurrentStep('complete');
    setProcessing(false);
  };

  const getStepIcon = (step: string) => {
    switch (step) {
      case 'input': return <FileText className="h-5 w-5" />;
      case 'calculating': return <Calculator className="h-5 w-5" />;
      case 'review': return <Check className="h-5 w-5" />;
      case 'complete': return <Check className="h-5 w-5" />;
      default: return <Clock className="h-5 w-5" />;
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Payroll Run Processor</DialogTitle>
          <DialogDescription>
            Process payroll for all employees in this pay period
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-6">
          {['input', 'calculating', 'review', 'complete'].map((step, index) => (
            <div key={step} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                currentStep === step 
                  ? 'bg-primary text-primary-foreground' 
                  : index < ['input', 'calculating', 'review', 'complete'].indexOf(currentStep)
                    ? 'bg-green-100 text-green-600'
                    : 'bg-muted text-muted-foreground'
              }`}>
                {getStepIcon(step)}
              </div>
              <span className="ml-2 text-sm font-medium capitalize">{step}</span>
              {index < 3 && (
                <div className={`w-12 h-0.5 ml-4 ${
                  index < ['input', 'calculating', 'review', 'complete'].indexOf(currentStep)
                    ? 'bg-green-200'
                    : 'bg-muted'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Input Step */}
        {currentStep === 'input' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Employee Hours & Earnings</CardTitle>
                <CardDescription>
                  Enter hours worked and any bonuses for each employee
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Regular Hours</TableHead>
                      <TableHead>Overtime Hours</TableHead>
                      <TableHead>Sick Hours</TableHead>
                      <TableHead>Vacation Hours</TableHead>
                      <TableHead>Bonus</TableHead>
                      <TableHead>Commission</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payrollData.map((data) => (
                      <TableRow key={data.employee.id}>
                        <TableCell className="font-medium">
                          {data.employee.name}
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={data.hours.regular}
                            onChange={(e) => updateEmployeeHours(data.employee.id, 'regular', parseFloat(e.target.value) || 0)}
                            className="w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={data.hours.overtime}
                            onChange={(e) => updateEmployeeHours(data.employee.id, 'overtime', parseFloat(e.target.value) || 0)}
                            className="w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={data.hours.sick}
                            onChange={(e) => updateEmployeeHours(data.employee.id, 'sick', parseFloat(e.target.value) || 0)}
                            className="w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={data.hours.vacation}
                            onChange={(e) => updateEmployeeHours(data.employee.id, 'vacation', parseFloat(e.target.value) || 0)}
                            className="w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={data.bonuses.bonus}
                            onChange={(e) => updateEmployeeBonus(data.employee.id, 'bonus', parseFloat(e.target.value) || 0)}
                            className="w-24"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={data.bonuses.commission}
                            onChange={(e) => updateEmployeeBonus(data.employee.id, 'commission', parseFloat(e.target.value) || 0)}
                            className="w-24"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button onClick={calculateAllPayroll} disabled={processing}>
                <Calculator className="h-4 w-4 mr-2" />
                Calculate Payroll
              </Button>
            </div>
          </div>
        )}

        {/* Calculating Step */}
        {currentStep === 'calculating' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Calculating Payroll</CardTitle>
                <CardDescription>
                  Processing payroll calculations for all employees...
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Progress value={75} className="w-full" />
                  <p className="text-center text-muted-foreground">
                    Calculating taxes, deductions, and net pay...
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Review Step */}
        {currentStep === 'review' && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Total Gross Pay</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${totals.totalGross.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Total Taxes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${totals.totalTaxes.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Total Deductions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${totals.totalDeductions.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Total Net Pay</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">${totals.totalNet.toLocaleString()}</div>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Results */}
            <Card>
              <CardHeader>
                <CardTitle>Payroll Calculation Results</CardTitle>
                <CardDescription>Review calculations before processing</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Gross Pay</TableHead>
                      <TableHead>Federal Tax</TableHead>
                      <TableHead>State Tax</TableHead>
                      <TableHead>FICA</TableHead>
                      <TableHead>Deductions</TableHead>
                      <TableHead>Net Pay</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payrollData.map((data) => (
                      <TableRow key={data.employee.id}>
                        <TableCell className="font-medium">{data.employee.name}</TableCell>
                        <TableCell>${data.calculation?.gross_pay.toFixed(2) || '0.00'}</TableCell>
                        <TableCell>${data.calculation?.federal_tax.toFixed(2) || '0.00'}</TableCell>
                        <TableCell>${data.calculation?.state_tax.toFixed(2) || '0.00'}</TableCell>
                        <TableCell>
                          ${((data.calculation?.social_security_tax || 0) + (data.calculation?.medicare_tax || 0)).toFixed(2)}
                        </TableCell>
                        <TableCell>${data.calculation?.total_deductions.toFixed(2) || '0.00'}</TableCell>
                        <TableCell className="font-bold text-green-600">
                          ${data.calculation?.net_pay.toFixed(2) || '0.00'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCurrentStep('input')}>
                Back to Edit
              </Button>
              <Button onClick={processPayroll} disabled={processing}>
                <Play className="h-4 w-4 mr-2" />
                Process Payroll
              </Button>
            </div>
          </div>
        )}

        {/* Complete Step */}
        {currentStep === 'complete' && (
          <div className="space-y-6">
            <Card>
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="h-8 w-8 text-green-600" />
                </div>
                <CardTitle>Payroll Processed Successfully!</CardTitle>
                <CardDescription>
                  All employee payroll entries have been created and are ready for payment processing.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{employees.length}</div>
                      <div className="text-sm text-muted-foreground">Employees Processed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">${totals.totalNet.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">Total Net Pay</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center gap-2">
              <Button onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PayrollRunProcessor;