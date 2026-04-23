import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { 
  DollarSign, 
  Calculator, 
  FileText, 
  Download,
  CreditCard,
  TrendingUp,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  Building,
  Percent,
  PiggyBank,
  Receipt
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

const PayrollManagement: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('march-2024');
  const [payrollStatus, setPayrollStatus] = useState('processed');

  const { employees, metrics, isLoading } = useComprehensiveHR();
  
  // Calculate real payroll data from employees
  const totalSalary = employees.reduce((sum, emp) => sum + (emp.salary || 0), 0);
  const payrollSummary = {
    totalEmployees: employees.length,
    totalGrossPay: totalSalary,
    totalNetPay: totalSalary * 0.8,   // Assuming 20% deductions
    totalTax: totalSalary * 0.15,     // Assuming 15% tax
    totalBenefits: totalSalary * 0.1, // Assuming 10% benefits
    averaceSalary: employees.length > 0 ? totalSalary / employees.length : 0,
    payrollBudget: totalSalary * 1.2, // 20% buffer
    utilizationRate: employees.length > 0 ? (totalSalary / (totalSalary * 1.2)) * 100 : 0
  };

  const payrollBreakdown = [
    {
      department: 'Engineering',
      employees: 45,
      grossPay: 15450000,
      netPay: 12867000,
      averageSalary: 3433333,
      percentage: 33.8
    },
    {
      department: 'Sales',
      employees: 32,
      grossPay: 8960000,
      netPay: 7462400,
      averageSalary: 2800000,
      percentage: 19.6
    },
    {
      department: 'Product',
      employees: 24,
      grossPay: 8640000,
      netPay: 7200000,
      averageSalary: 3600000,
      percentage: 18.9
    },
    {
      department: 'Marketing',
      employees: 22,
      grossPay: 5720000,
      netPay: 4764000,
      averageSalary: 2600000,
      percentage: 12.5
    },
    {
      department: 'Operations',
      employees: 18,
      grossPay: 3960000,
      netPay: 3300000,
      averageSalary: 2200000,
      percentage: 8.7
    },
    {
      department: 'HR',
      employees: 15,
      grossPay: 2950000,
      netPay: 2457500,
      averageSalary: 1966667,
      percentage: 6.5
    }
  ];

  const employeePayslips = [
    {
      id: 1,
      employeeId: 'EMP001',
      name: 'John Doe',
      department: 'Engineering',
      position: 'Senior Software Engineer',
      basicSalary: 500000,
      allowances: 150000,
      grossPay: 650000,
      tax: 97500,
      pension: 39000,
      netPay: 513500,
      status: 'paid'
    },
    {
      id: 2,
      employeeId: 'EMP002',
      name: 'Sarah Johnson',
      department: 'Product',
      position: 'Product Manager',
      basicSalary: 600000,
      allowances: 200000,
      grossPay: 800000,
      tax: 120000,
      pension: 48000,
      netPay: 632000,
      status: 'paid'
    },
    {
      id: 3,
      employeeId: 'EMP003',
      name: 'Michael Chen',
      department: 'Design',
      position: 'UI/UX Designer',
      basicSalary: 400000,
      allowances: 100000,
      grossPay: 500000,
      tax: 75000,
      pension: 30000,
      netPay: 395000,
      status: 'pending'
    },
    {
      id: 4,
      employeeId: 'EMP004',
      name: 'Aisha Oladipo',
      department: 'Marketing',
      position: 'Marketing Specialist',
      basicSalary: 350000,
      allowances: 80000,
      grossPay: 430000,
      tax: 64500,
      pension: 25800,
      netPay: 339700,
      status: 'paid'
    }
  ];

  const taxComponents = [
    { name: 'Personal Income Tax', rate: 15, amount: 6844800, description: 'PAYE deductions' },
    { name: 'Pension Contribution', rate: 6, amount: 2740800, description: 'Employee pension fund' },
    { name: 'NHF Contribution', rate: 2.5, amount: 1142000, description: 'National Housing Fund' },
    { name: 'NSITF Contribution', rate: 1, amount: 456800, description: 'Industrial Training Fund' }
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'failed': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Payroll Management</h2>
          <p className="text-muted-foreground">Comprehensive payroll processing and management system</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="march-2024">March 2024</SelectItem>
              <SelectItem value="february-2024">February 2024</SelectItem>
              <SelectItem value="january-2024">January 2024</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
          <Button className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            Process Payroll
          </Button>
        </div>
      </div>

      {/* Payroll Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Gross Pay</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(payrollSummary.totalGrossPay)}</div>
            <p className="text-xs text-muted-foreground">
              {payrollSummary.totalEmployees} employees
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Net Pay</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(payrollSummary.totalNetPay)}</div>
            <p className="text-xs text-muted-foreground">
              After deductions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deductions</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(payrollSummary.totalTax)}</div>
            <p className="text-xs text-muted-foreground">
              Tax & statutory deductions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Utilization</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{payrollSummary.utilizationRate}%</div>
            <Progress value={payrollSummary.utilizationRate} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="payslips">Employee Payslips</TabsTrigger>
          <TabsTrigger value="departments">Department Analysis</TabsTrigger>
          <TabsTrigger value="taxes">Tax & Deductions</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Payroll Status */}
            <Card>
              <CardHeader>
                <CardTitle>Payroll Status</CardTitle>
                <CardDescription>Current payroll processing status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                    <div>
                      <p className="font-medium">March 2024 Payroll</p>
                      <p className="text-sm text-muted-foreground">Processed on March 28, 2024</p>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Completed</Badge>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Clock className="h-8 w-8 text-yellow-600" />
                    <div>
                      <p className="font-medium">April 2024 Payroll</p>
                      <p className="text-sm text-muted-foreground">Due on April 30, 2024</p>
                    </div>
                  </div>
                  <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Statistics</CardTitle>
                <CardDescription>Key payroll metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Average Salary</span>
                  <span className="font-bold">{formatCurrency(payrollSummary.averaceSalary)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Highest Department</span>
                  <span className="font-bold">Engineering</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Payroll Frequency</span>
                  <span className="font-bold">Monthly</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Next Pay Date</span>
                  <span className="font-bold">April 30, 2024</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payslips" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Employee Payslips</CardTitle>
              <CardDescription>Individual employee payroll details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {employeePayslips.map((payslip) => (
                  <div key={payslip.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {payslip.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-semibold">{payslip.name}</p>
                        <p className="text-sm text-muted-foreground">{payslip.employeeId} • {payslip.position}</p>
                        <p className="text-xs text-muted-foreground">{payslip.department}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-6 text-center">
                      <div>
                        <p className="text-sm text-muted-foreground">Basic</p>
                        <p className="font-medium">{formatCurrency(payslip.basicSalary)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Gross</p>
                        <p className="font-medium">{formatCurrency(payslip.grossPay)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Deductions</p>
                        <p className="font-medium">{formatCurrency(payslip.tax + payslip.pension)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Net Pay</p>
                        <p className="font-bold text-green-600">{formatCurrency(payslip.netPay)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(payslip.status)}>
                        {getStatusIcon(payslip.status)}
                        <span className="ml-1 capitalize">{payslip.status}</span>
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <Receipt className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="departments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Department-wise Payroll Breakdown</CardTitle>
              <CardDescription>Payroll distribution across departments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {payrollBreakdown.map((dept, index) => (
                  <div key={dept.department} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold" 
                             style={{backgroundColor: `hsl(${index * 60}, 70%, 50%)`}}>
                          {dept.employees}
                        </div>
                        <div>
                          <p className="font-medium">{dept.department}</p>
                          <p className="text-sm text-muted-foreground">{dept.employees} employees</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(dept.grossPay)}</p>
                        <p className="text-sm text-muted-foreground">Avg: {formatCurrency(dept.averageSalary)}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>Budget allocation</span>
                        <span>{dept.percentage}%</span>
                      </div>
                      <Progress value={dept.percentage} className="h-2" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="taxes" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tax & Statutory Deductions</CardTitle>
              <CardDescription>Breakdown of all deductions and contributions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {taxComponents.map((tax) => (
                  <Card key={tax.name} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{tax.name}</h4>
                      <Badge variant="outline">{tax.rate}%</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Total Amount</span>
                        <span className="font-bold">{formatCurrency(tax.amount)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{tax.description}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Payroll Reports</CardTitle>
                <CardDescription>Generate and download payroll reports</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  Monthly Payroll Summary
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Receipt className="h-4 w-4 mr-2" />
                  Individual Payslips
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Calculator className="h-4 w-4 mr-2" />
                  Tax Computation Report
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Building className="h-4 w-4 mr-2" />
                  Department-wise Analysis
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance Reports</CardTitle>
                <CardDescription>Statutory and regulatory reports</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  PAYE Tax Report
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  Pension Remittance
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  NHF Contributions
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  ITF Levy Report
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PayrollManagement;