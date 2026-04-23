import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  FileText, 
  Calculator, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Receipt,
  RefreshCw
} from 'lucide-react';

interface VATBillingDashboardProps {
  workspaceId: string;
}

export const VATBillingDashboard: React.FC<VATBillingDashboardProps> = ({ workspaceId }) => {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data - replace with actual data fetching
  const vatSummary = {
    totalVATCollected: 45750.00,
    totalVATOwed: 45750.00,
    monthlyVATRate: 7.5,
    complianceStatus: 'compliant',
    nextFilingDue: '2024-02-15'
  };

  const invoiceSummary = {
    totalInvoiced: 652000.00,
    totalPaid: 487500.00,
    totalOutstanding: 164500.00,
    overdueAmount: 23400.00,
    invoiceCount: 28
  };

  const recentInvoices = [
    {
      id: 'INV-202401-0001',
      customer: 'TechCorp Ltd',
      amount: 25000.00,
      vatAmount: 1875.00,
      status: 'paid',
      dueDate: '2024-01-30'
    },
    {
      id: 'INV-202401-0002',
      customer: 'StartupHub Nigeria',
      amount: 15000.00,
      vatAmount: 1125.00,
      status: 'sent',
      dueDate: '2024-02-10'
    },
    {
      id: 'INV-202401-0003',
      customer: 'Business Center Lagos',
      amount: 35000.00,
      vatAmount: 2625.00,
      status: 'overdue',
      dueDate: '2024-01-25'
    }
  ];

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'paid': return 'default';
      case 'sent': return 'secondary';
      case 'overdue': return 'destructive';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-4 w-4" />;
      case 'sent': return <Clock className="h-4 w-4" />;
      case 'overdue': return <AlertTriangle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">VAT & Billing Management</h1>
          <p className="text-muted-foreground">
            Nigerian VAT compliance and billing automation
          </p>
        </div>
        <Button>
          <RefreshCw className="h-4 w-4 mr-2" />
          Sync Data
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">VAT Collected</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{vatSummary.totalVATCollected.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              At {vatSummary.monthlyVATRate}% rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoiced</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{invoiceSummary.totalInvoiced.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {invoiceSummary.invoiceCount} invoices this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{invoiceSummary.totalOutstanding.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              ₦{invoiceSummary.overdueAmount.toLocaleString()} overdue
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Compliant</div>
            <p className="text-xs text-muted-foreground">
              Next filing: {vatSummary.nextFilingDue}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="vat-compliance">VAT Compliance</TabsTrigger>
          <TabsTrigger value="payment-retries">Payment Retries</TabsTrigger>
          <TabsTrigger value="proration">Proration</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Collection Progress</CardTitle>
                <CardDescription>Monthly collection vs target</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Collected</span>
                    <span>₦{invoiceSummary.totalPaid.toLocaleString()}</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>VAT Compliance</span>
                    <span className="text-green-600">100%</span>
                  </div>
                  <Progress value={100} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest billing events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">Invoice INV-202401-0001 paid</p>
                      <p className="text-xs text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">VAT return filed</p>
                      <p className="text-xs text-muted-foreground">1 day ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="h-2 w-2 bg-orange-500 rounded-full"></div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">Payment retry initiated</p>
                      <p className="text-xs text-muted-foreground">3 days ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Recent Invoices</h2>
            <Button>Create Invoice</Button>
          </div>
          
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {recentInvoices.map((invoice) => (
                  <div key={invoice.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(invoice.status)}
                      <div>
                        <p className="font-medium">{invoice.id}</p>
                        <p className="text-sm text-muted-foreground">{invoice.customer}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">₦{invoice.amount.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">
                        VAT: ₦{invoice.vatAmount.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant={getStatusBadgeVariant(invoice.status)}>
                        {invoice.status}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        Due: {invoice.dueDate}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vat-compliance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>VAT Compliance Report</CardTitle>
              <CardDescription>7.5% Nigerian VAT tracking and reporting</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">₦45,750</div>
                  <p className="text-sm text-muted-foreground">VAT Collected</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">₦45,750</div>
                  <p className="text-sm text-muted-foreground">VAT Payable</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">100%</div>
                  <p className="text-sm text-muted-foreground">Compliance Rate</p>
                </div>
              </div>
              <Button className="w-full">Generate VAT Return</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment-retries" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Payment Retry System</CardTitle>
              <CardDescription>Automated payment failure handling</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 border rounded">
                  <div>
                    <p className="font-medium">Retry Schedule</p>
                    <p className="text-sm text-muted-foreground">
                      1hr → 6hr → 1day → 2days → 3days
                    </p>
                  </div>
                  <Badge variant="outline">5 Attempts</Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-xl font-bold">23</div>
                    <p className="text-xs text-muted-foreground">Pending</p>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-green-600">156</div>
                    <p className="text-xs text-muted-foreground">Successful</p>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-red-600">8</div>
                    <p className="text-xs text-muted-foreground">Failed</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="proration" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Proration Calculator</CardTitle>
              <CardDescription>Mid-cycle billing adjustments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Current Plan</label>
                    <div className="p-2 border rounded text-sm">₦25,000/month</div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">New Plan</label>
                    <div className="p-2 border rounded text-sm">₦45,000/month</div>
                  </div>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex justify-between items-center">
                    <span>Prorated Charge</span>
                    <span className="font-bold">₦12,500</span>
                  </div>
                  <div className="flex justify-between items-center text-sm text-muted-foreground">
                    <span>VAT (7.5%)</span>
                    <span>₦937.50</span>
                  </div>
                  <div className="flex justify-between items-center font-medium border-t pt-2 mt-2">
                    <span>Total</span>
                    <span>₦13,437.50</span>
                  </div>
                </div>
                <Button className="w-full">Apply Proration</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};