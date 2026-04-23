import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Scale, 
  FileText, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  Shield,
  TrendingUp,
  Calendar,
  DollarSign,
  Users,
  BookOpen,
  Briefcase
} from 'lucide-react';
import { useComprehensiveLegal } from '@/hooks/legal/useComprehensiveLegal';
import { formatCurrency } from '@/utils/currency';

export const ComprehensiveLegalDashboard: React.FC = () => {
  const { 
    metrics,
    contracts, 
    complianceItems,
    isLoading,
    getContractsByStatus,
    getComplianceByCategory,
    getExpiringContracts,
    getHighRiskItems
  } = useComprehensiveLegal();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading legal data...</p>
        </div>
      </div>
    );
  }

  const expiringContracts = getExpiringContracts();
  const highRiskItems = getHighRiskItems();
  const pendingReviews = getContractsByStatus('pending_review');
  const nonCompliantItems = complianceItems.filter(item => item.compliance_status === 'non_compliant');

  const contractsByType = contracts.reduce((acc, contract) => {
    acc[contract.contract_type] = (acc[contract.contract_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const complianceByCategory = complianceItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = { compliant: 0, total: 0 };
    }
    acc[item.category].total++;
    if (item.compliance_status === 'compliant') {
      acc[item.category].compliant++;
    }
    return acc;
  }, {} as Record<string, { compliant: number; total: number }>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Legal & Compliance</h2>
          <p className="text-muted-foreground">Contract management and regulatory compliance</p>
        </div>
        <div className="flex gap-2">
          <Button>
            <FileText className="h-4 w-4 mr-2" />
            New Contract
          </Button>
          <Button variant="outline">
            <Shield className="h-4 w-4 mr-2" />
            Compliance Review
          </Button>
        </div>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Contracts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.total_contracts}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.active_contracts} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contract Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.total_contract_value)}</div>
            <p className="text-xs text-muted-foreground">
              Total active value
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.compliance_score}%</div>
            <Progress value={metrics.compliance_score} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Risk Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.high_risk_items}</div>
            <p className="text-xs text-muted-foreground">
              Require attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Section */}
      {(expiringContracts.length > 0 || nonCompliantItems.length > 0 || pendingReviews.length > 0) && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Action Required
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {expiringContracts.length > 0 && (
              <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                <p className="font-medium text-orange-900 dark:text-orange-100">
                  {expiringContracts.length} contracts expiring within 30 days
                </p>
                <div className="mt-2 space-y-1">
                  {expiringContracts.slice(0, 3).map(contract => (
                    <p key={contract.id} className="text-sm text-orange-700 dark:text-orange-300">
                      • {contract.title} - expires {new Date(contract.end_date!).toLocaleDateString()}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {nonCompliantItems.length > 0 && (
              <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
                <p className="font-medium text-red-900 dark:text-red-100">
                  {nonCompliantItems.length} non-compliant items
                </p>
                <div className="mt-2 space-y-1">
                  {nonCompliantItems.slice(0, 3).map(item => (
                    <p key={item.id} className="text-sm text-red-700 dark:text-red-300">
                      • {item.regulation_name}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {pendingReviews.length > 0 && (
              <div className="p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
                <p className="font-medium text-yellow-900 dark:text-yellow-100">
                  {pendingReviews.length} contracts pending review
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="contracts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="contracts">Contract Management</TabsTrigger>
          <TabsTrigger value="compliance">Compliance Tracking</TabsTrigger>
          <TabsTrigger value="analytics">Legal Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="contracts" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Contract Overview</CardTitle>
                <CardDescription>Current contract portfolio status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Active Contracts</span>
                    <Badge variant="default">{getContractsByStatus('active').length}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Draft Contracts</span>
                    <Badge variant="secondary">{getContractsByStatus('draft').length}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Pending Review</span>
                    <Badge variant="outline">{getContractsByStatus('pending_review').length}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Expired</span>
                    <Badge variant="destructive">{getContractsByStatus('expired').length}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contract Types</CardTitle>
                <CardDescription>Distribution by contract type</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {Object.entries(contractsByType).map(([type, count]) => (
                    <div key={type} className="flex justify-between items-center">
                      <span className="text-sm capitalize">{type.replace('_', ' ')}</span>
                      <Badge variant="outline">{count}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Contracts</CardTitle>
              <CardDescription>Latest contract activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {contracts.slice(0, 5).map(contract => (
                  <div key={contract.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <FileText className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{contract.title}</p>
                        <p className="text-sm text-muted-foreground">{contract.counterparty}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={
                          contract.status === 'active' ? 'default' : 
                          contract.status === 'pending_review' ? 'secondary' : 
                          'outline'
                        }
                      >
                        {contract.status.replace('_', ' ')}
                      </Badge>
                      {contract.contract_value && (
                        <span className="text-sm font-medium">{formatCurrency(contract.contract_value)}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Compliance by Category</CardTitle>
                <CardDescription>Regulatory compliance status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(complianceByCategory).map(([category, stats]) => {
                  const percentage = stats.total > 0 ? (stats.compliant / stats.total) * 100 : 0;
                  return (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm capitalize">{category.replace('_', ' ')}</span>
                        <span className="text-sm text-muted-foreground">
                          {stats.compliant}/{stats.total}
                        </span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance Status</CardTitle>
                <CardDescription>Overall compliance health</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary">{metrics.compliance_score}%</div>
                  <p className="text-muted-foreground">Overall Compliance Score</p>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Compliant</span>
                    <Badge variant="default">
                      {complianceItems.filter(item => item.compliance_status === 'compliant').length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Pending</span>
                    <Badge variant="secondary">
                      {complianceItems.filter(item => item.compliance_status === 'pending').length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Non-Compliant</span>
                    <Badge variant="destructive">
                      {nonCompliantItems.length}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Compliance Items</CardTitle>
              <CardDescription>Regulatory requirements and status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complianceItems.slice(0, 5).map(item => (
                  <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Shield className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{item.regulation_name}</p>
                        <p className="text-sm text-muted-foreground capitalize">
                          {item.category.replace('_', ' ')} • {item.priority} priority
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={
                          item.compliance_status === 'compliant' ? 'default' :
                          item.compliance_status === 'pending' ? 'secondary' :
                          'destructive'
                        }
                      >
                        {item.compliance_status.replace('_', ' ')}
                      </Badge>
                      {item.due_date && (
                        <span className="text-sm text-muted-foreground">
                          Due: {new Date(item.due_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Key Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Contract Success Rate</span>
                    <span className="font-medium">94%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Avg Contract Duration</span>
                    <span className="font-medium">18 months</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Review Turnaround</span>
                    <span className="font-medium">3.2 days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Compliance Rate</span>
                    <span className="font-medium">{metrics.compliance_score}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Upcoming Deadlines
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {expiringContracts.slice(0, 4).map(contract => (
                    <div key={contract.id} className="flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium">{contract.title}</p>
                        <p className="text-xs text-muted-foreground">{contract.counterparty}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          {new Date(contract.end_date!).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Low Risk</span>
                    <Badge variant="outline">
                      {contracts.filter(c => c.risk_level === 'low').length}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Medium Risk</span>
                    <Badge variant="secondary">
                      {contracts.filter(c => c.risk_level === 'medium').length}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">High Risk</span>
                    <Badge variant="destructive">
                      {contracts.filter(c => c.risk_level === 'high').length}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Critical Risk</span>
                    <Badge variant="destructive">
                      {contracts.filter(c => c.risk_level === 'critical').length}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};