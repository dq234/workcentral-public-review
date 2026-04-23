import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Download, FileText, Printer, Loader2 } from 'lucide-react';
import { PayStubData } from '../types/payroll';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface PayStubViewerProps {
  employeeId: string;
  runId: string;
  onClose: () => void;
}

const PayStubViewer: React.FC<PayStubViewerProps> = ({
  employeeId,
  runId,
  onClose
}) => {
  // Fetch pay stub data from payroll_records canonical table
  const { data: payStubData, isLoading, error } = useQuery({
    queryKey: ['pay-stub', employeeId, runId],
    queryFn: async () => {
      // Fetch employee info
      const { data: empData, error: empError } = await supabase
        .from('employees')
        .select('id, first_name, last_name, email, department, position_title, salary_amount')
        .eq('id', employeeId)
        .single();

      if (empError) {
        console.error('Error fetching employee:', empError);
        throw empError;
      }

      // Fetch payroll record if exists
      const { data: payrollRecord } = await supabase
        .from('payroll_records')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      // Build pay stub data from employee and payroll records
      const baseSalary = empData?.salary_amount ? Number(empData.salary_amount) : 0;
      const monthlySalary = baseSalary / 12;

      const payStub: PayStubData = {
        employee: {
          id: employeeId,
          name: empData ? `${empData.first_name} ${empData.last_name}`.trim() : 'Unknown',
          employee_id: employeeId.slice(0, 8).toUpperCase(),
          address: 'Address on file',
        },
        company: {
          name: 'WorkCentral',
          address: 'Company Address',
          tax_id: 'On file',
        },
        pay_period: {
          start_date: payrollRecord?.pay_period_start || new Date().toISOString().split('T')[0],
          end_date: payrollRecord?.pay_period_end || new Date().toISOString().split('T')[0],
          pay_date: payrollRecord?.pay_date || new Date().toISOString().split('T')[0],
        },
        earnings: {
          regular_hours: 160,
          regular_rate: monthlySalary / 160,
          regular_pay: payrollRecord?.gross_pay || monthlySalary,
          overtime_hours: payrollRecord?.overtime_hours || 0,
          overtime_rate: 0,
          overtime_pay: 0,
          sick_hours: 0,
          sick_pay: 0,
          vacation_hours: 0,
          vacation_pay: 0,
          bonus_pay: payrollRecord?.bonuses || 0,
          commission_pay: 0,
          gross_pay: payrollRecord?.gross_pay || monthlySalary,
        },
        taxes: {
          federal_tax: payrollRecord?.tax_deductions ? Number(payrollRecord.tax_deductions) * 0.6 : 0,
          state_tax: payrollRecord?.tax_deductions ? Number(payrollRecord.tax_deductions) * 0.2 : 0,
          social_security_tax: payrollRecord?.tax_deductions ? Number(payrollRecord.tax_deductions) * 0.15 : 0,
          medicare_tax: payrollRecord?.tax_deductions ? Number(payrollRecord.tax_deductions) * 0.05 : 0,
          total_taxes: payrollRecord?.tax_deductions || 0,
        },
        deductions: payrollRecord?.deductions 
          ? [{ name: 'Total Deductions', amount: Number(payrollRecord.deductions), is_pre_tax: true }]
          : [],
        net_pay: payrollRecord?.net_pay || monthlySalary,
        ytd_totals: {
          gross_pay: (payrollRecord?.gross_pay || monthlySalary) * new Date().getMonth() + 1,
          total_taxes: (payrollRecord?.tax_deductions || 0) * new Date().getMonth() + 1,
          total_deductions: (payrollRecord?.deductions || 0) * new Date().getMonth() + 1,
          net_pay: (payrollRecord?.net_pay || monthlySalary) * new Date().getMonth() + 1,
        },
      };

      return payStub;
    },
  });

  const handleDownloadPDF = () => {
    console.log('Downloading pay stub PDF...');
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (error || !payStubData) {
    return (
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Pay Stub</DialogTitle>
          </DialogHeader>
          <div className="text-center py-8">
            <p className="text-muted-foreground">Unable to load pay stub data</p>
          </div>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogContent>
      </Dialog>
    );
  }

  const totalDeductions = payStubData.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Pay Stub - {payStubData.employee.name}
          </DialogTitle>
          <DialogDescription>
            Pay period: {payStubData.pay_period.start_date} to {payStubData.pay_period.end_date}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 print:space-y-4">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold">{payStubData.company.name}</h1>
              <p className="text-muted-foreground">{payStubData.company.address}</p>
              <p className="text-muted-foreground">Tax ID: {payStubData.company.tax_id}</p>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-semibold">EARNINGS STATEMENT</h2>
              <p className="text-muted-foreground">Pay Date: {payStubData.pay_period.pay_date}</p>
            </div>
          </div>

          <Separator />

          {/* Employee Information */}
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Employee Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Name:</span>
                  <span>{payStubData.employee.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Employee ID:</span>
                  <span>{payStubData.employee.employee_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Address:</span>
                  <span className="text-right">{payStubData.employee.address}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Pay Period</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Start Date:</span>
                  <span>{payStubData.pay_period.start_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">End Date:</span>
                  <span>{payStubData.pay_period.end_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Pay Date:</span>
                  <span>{payStubData.pay_period.pay_date}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Earnings */}
          <Card>
            <CardHeader>
              <CardTitle>Earnings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div className="font-medium">Description</div>
                <div className="font-medium text-right">Hours</div>
                <div className="font-medium text-right">Rate</div>
                <div className="font-medium text-right">Amount</div>
              </div>
              <Separator className="my-2" />

              <div className="space-y-2 text-sm">
                <div className="grid grid-cols-4 gap-4">
                  <div>Regular Pay</div>
                  <div className="text-right">{payStubData.earnings.regular_hours}</div>
                  <div className="text-right">${payStubData.earnings.regular_rate.toFixed(2)}</div>
                  <div className="text-right">${payStubData.earnings.regular_pay.toFixed(2)}</div>
                </div>

                {payStubData.earnings.overtime_hours > 0 && (
                  <div className="grid grid-cols-4 gap-4">
                    <div>Overtime Pay</div>
                    <div className="text-right">{payStubData.earnings.overtime_hours}</div>
                    <div className="text-right">${payStubData.earnings.overtime_rate.toFixed(2)}</div>
                    <div className="text-right">${payStubData.earnings.overtime_pay.toFixed(2)}</div>
                  </div>
                )}

                {payStubData.earnings.bonus_pay > 0 && (
                  <div className="grid grid-cols-4 gap-4">
                    <div>Bonus</div>
                    <div className="text-right">-</div>
                    <div className="text-right">-</div>
                    <div className="text-right">${payStubData.earnings.bonus_pay.toFixed(2)}</div>
                  </div>
                )}

                {payStubData.earnings.commission_pay > 0 && (
                  <div className="grid grid-cols-4 gap-4">
                    <div>Commission</div>
                    <div className="text-right">-</div>
                    <div className="text-right">-</div>
                    <div className="text-right">${payStubData.earnings.commission_pay.toFixed(2)}</div>
                  </div>
                )}
              </div>

              <Separator className="my-3" />
              <div className="grid grid-cols-4 gap-4 font-semibold">
                <div>Gross Pay</div>
                <div></div>
                <div></div>
                <div className="text-right">${payStubData.earnings.gross_pay.toFixed(2)}</div>
              </div>
            </CardContent>
          </Card>

          {/* Taxes and Deductions */}
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Taxes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Federal Income Tax</span>
                  <span>${payStubData.taxes.federal_tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>State Income Tax</span>
                  <span>${payStubData.taxes.state_tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Social Security</span>
                  <span>${payStubData.taxes.social_security_tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Medicare</span>
                  <span>${payStubData.taxes.medicare_tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total Taxes</span>
                  <span>${payStubData.taxes.total_taxes.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Deductions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {payStubData.deductions.length > 0 ? (
                  payStubData.deductions.map((deduction, index) => (
                    <div key={index} className="flex justify-between">
                      <span>{deduction.name} {deduction.is_pre_tax && '(Pre-tax)'}</span>
                      <span>${deduction.amount.toFixed(2)}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">No deductions</p>
                )}
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total Deductions</span>
                  <span>${totalDeductions.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Net Pay */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex justify-between items-center">
                <span className="text-xl font-semibold">NET PAY</span>
                <span className="text-3xl font-bold text-primary">
                  ${payStubData.net_pay.toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Year-to-Date Totals */}
          <Card>
            <CardHeader>
              <CardTitle>Year-to-Date Totals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Gross Pay</span>
                  <span>${payStubData.ytd_totals.gross_pay.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Total Taxes</span>
                  <span>${payStubData.ytd_totals.total_taxes.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Total Deductions</span>
                  <span>${payStubData.ytd_totals.total_deductions.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Net Pay</span>
                  <span className="font-semibold">${payStubData.ytd_totals.net_pay.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mt-6 print:hidden">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <div className="space-x-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button onClick={handleDownloadPDF}>
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PayStubViewer;
