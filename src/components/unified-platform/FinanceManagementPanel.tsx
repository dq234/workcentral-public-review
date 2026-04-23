import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  DollarSign, 
  FileText, 
  CreditCard, 
  TrendingUp,
  PlusCircle,
  Filter,
  Download,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { useFinanceManagement, type FinanceOverview, type Invoice } from '@/hooks/useFinanceManagement';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FinanceManagementPanelProps {
  selectedLocationId: string;
}

export const FinanceManagementPanel: React.FC<FinanceManagementPanelProps> = ({ 
  selectedLocationId 
}) => {
  const { hasRoleOrHigher, appRole } = useUnifiedRoleAccess();
  const { 
    loading, 
    getFinancialOverview, 
    getInvoices 
  } = useFinanceManagement();
  
  const [selectedPeriod, setSelectedPeriod] = useState('current-month');
  const [overview, setOverview] = useState<FinanceOverview | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  // Check if user has finance access
  const hasFinanceAccess = hasRoleOrHigher('manager');

  // Load data when location changes
  useEffect(() => {
    if (hasFinanceAccess && selectedLocationId) {
      loadFinanceData();
    }
  }, [selectedLocationId, hasFinanceAccess]);

  const loadFinanceData = async () => {
    try {
      const [overviewData, invoiceData] = await Promise.all([
        getFinancialOverview(selectedLocationId),
        getInvoices(selectedLocationId)
      ]);
      setOverview(overviewData);
      setInvoices(invoiceData);
    } catch (error) {
      console.error('Failed to load finance data:', error);
    }
  };

  if (!hasFinanceAccess) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Access Restricted</h3>
            <p className="text-muted-foreground">
              You need manager-level access or higher to view finance management.
            </p>
            <Badge variant="outline" className="mt-2">
              Current Role: {appRole}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Finance Overview */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <DollarSign className="h-6 w-6" />
            Finance Management
          </h2>
          <p className="text-muted-foreground">
            Complete financial operations and reporting
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current-month">Current Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="current-quarter">Current Quarter</SelectItem>
              <SelectItem value="current-year">Current Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Finance KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-green-200 bg-green-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-green-700">
              <TrendingUp className="h-4 w-4" />
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading...</span>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-green-700">
                  ₦{overview?.revenue?.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-green-600">Current period</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-blue-700">
              <FileText className="h-4 w-4" />
              Outstanding Invoices
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading...</span>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-blue-700">
                  {overview?.outstandingCount || 0}
                </div>
                <p className="text-xs text-blue-600">
                  ₦{overview?.outstanding?.toLocaleString() || '0'} total
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-orange-700">
              <CreditCard className="h-4 w-4" />
              Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading...</span>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-orange-700">
                  ₦{overview?.expenses?.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-orange-600">Current period</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-purple-700">
              <DollarSign className="h-4 w-4" />
              Net Profit
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading...</span>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-purple-700">
                  ₦{overview?.profit?.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-purple-600">Current period</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Finance Management Tabs */}
      <Tabs defaultValue="invoices" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="invoices">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Invoice Management</CardTitle>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                  <Button size="sm">
                    <PlusCircle className="h-4 w-4 mr-2" />
                    New Invoice
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                    <span>Loading invoices...</span>
                  </div>
                ) : invoices.length > 0 ? (
                  invoices.slice(0, 5).map((invoice) => (
                    <div key={invoice.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h4 className="font-medium">{invoice.invoice_number}</h4>
                          <p className="text-sm text-muted-foreground">
                            {invoice.customers?.name || 'Unknown Customer'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">₦{invoice.total_amount?.toLocaleString()}</p>
                          <Badge 
                            variant={
                              invoice.status === 'paid' ? 'default' : 
                              invoice.status === 'overdue' ? 'destructive' : 'secondary'
                            }
                          >
                            {invoice.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No Invoices Found</h3>
                    <p className="text-muted-foreground">
                      No invoices have been created for this location yet.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Expense Tracking</CardTitle>
                <Button size="sm">
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Expense
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Expense Management</h3>
                <p className="text-muted-foreground">
                  Track and categorize business expenses across all locations
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="budgets">
          <Card>
            <CardHeader>
              <CardTitle>Budget Planning</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Budget Management</h3>
                <p className="text-muted-foreground">
                  Set and monitor budgets for different departments and projects
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payment Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <CreditCard className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Payment Management</h3>
                <p className="text-muted-foreground">
                  Process payments, manage payment methods, and track transactions
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Financial Reports</CardTitle>
                <Button size="sm" variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export Report
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-dashed">
                  <CardContent className="flex items-center justify-center py-8">
                    <div className="text-center">
                      <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <h4 className="font-medium">Profit & Loss</h4>
                      <p className="text-sm text-muted-foreground">Monthly P&L statement</p>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="border-dashed">
                  <CardContent className="flex items-center justify-center py-8">
                    <div className="text-center">
                      <TrendingUp className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <h4 className="font-medium">Cash Flow</h4>
                      <p className="text-sm text-muted-foreground">Cash flow analysis</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};