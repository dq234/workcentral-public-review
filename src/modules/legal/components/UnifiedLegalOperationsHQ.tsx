import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import InternalLegalNavigation from '@/components/navigation/InternalLegalNavigation';
import { 
  FileText, 
  Users, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  Scale,
  FolderOpen,
  Clock,
  DollarSign,
  Plus,
  Search,
  Filter,
  Bell,
  Download,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';

import useLegalData from '../hooks/useLegalData';
import ContractManagement from './ContractManagement';
import CaseMatterTracking from './CaseMatterTracking';
import ComplianceManagement from './ComplianceManagement';
import DocumentVault from './DocumentVault';
import LitigationTracking from './LitigationTracking';
import LegalAnalytics from './LegalAnalytics';
import ApprovalWorkflowEngine from './ApprovalWorkflowEngine';

const UnifiedLegalOperationsHQ: React.FC = () => {
  const { contracts, cases, complianceItems, metrics, loading } = useLegalData();
  
  // Get initial tab from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab') || 'overview';
  
  const [activeTab, setActiveTab] = useState(initialTab);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Update URL when tab changes
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const newUrl = new URL(window.location.href);
    if (tab === 'overview') {
      newUrl.searchParams.delete('tab');
    } else {
      newUrl.searchParams.set('tab', tab);
    }
    window.history.pushState({}, '', newUrl.toString());
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Calculate KPI data
  const kpiData = {
    totalContracts: metrics?.contracts.total || 0,
    contractValue: metrics?.contracts.total_value || 0,
    expiringContracts: metrics?.contracts.expiring_soon || 0,
    activeCases: metrics?.cases.active || 0,
    complianceScore: metrics?.compliance.overall_score || 0,
    pendingApprovals: contracts.filter(c => c.status === 'under_review').length,
    legalSpend: metrics?.cases.total_legal_spend || 0,
    successRate: metrics?.cases.success_rate || 0
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card border-r">
      <div className="flex items-center justify-between h-16 px-4 border-b border-border">
        {!sidebarCollapsed && (
          <div>
            <h1 className="text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Legal Operations HQ
            </h1>
            <p className="text-xs text-muted-foreground">Unified legal platform</p>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="h-8 w-8"
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <InternalLegalNavigation collapsed={sidebarCollapsed} />
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>Legal Operations HQ | WorkCentral Internal</title>
        <meta name="description" content="Unified contract lifecycle, case management, and compliance oversight platform" />
        <link rel="canonical" href="/internal/legal" />
      </Helmet>

      <div className="flex h-screen">
        {/* Mobile Sidebar Overlay */}
        <div className={cn(
          'fixed inset-0 z-50 lg:hidden',
          mobileSidebarOpen ? 'block' : 'hidden'
        )}>
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-64">
            <div className="absolute top-4 right-4 z-10">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileSidebarOpen(false)}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <SidebarContent />
          </div>
        </div>

        {/* Desktop Sidebar */}
        <aside className={cn(
          'hidden lg:flex flex-col transition-all duration-300',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}>
          <SidebarContent />
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Mobile Header */}
          <header className="lg:hidden h-14 flex items-center px-4 border-b bg-background">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileSidebarOpen(true)}
              className="mr-3"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Legal Operations HQ
            </h1>
          </header>

          {/* Content */}
          <div className="flex-1 overflow-auto p-6">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Legal Operations HQ</h1>
                  <p className="text-muted-foreground mt-2">
                    Unified contract lifecycle, case management, and compliance oversight platform
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="outline" size="sm">
                    <Bell className="h-4 w-4 mr-2" />
                    Notifications
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export Report
                  </Button>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    New Contract
                  </Button>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => handleTabChange('contracts')}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Contracts</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{kpiData.totalContracts}</div>
                    <p className="text-xs text-muted-foreground">
                      ${(kpiData.contractValue / 1000000).toFixed(1)}M total value
                    </p>
                    {kpiData.expiringContracts > 0 && (
                      <Badge variant="outline" className="mt-2">
                        {kpiData.expiringContracts} expiring soon
                      </Badge>
                    )}
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => handleTabChange('cases')}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Cases</CardTitle>
                    <Scale className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{kpiData.activeCases}</div>
                    <p className="text-xs text-muted-foreground">
                      {kpiData.successRate}% success rate
                    </p>
                    <Badge variant="outline" className="mt-2">
                      ${(kpiData.legalSpend / 1000).toFixed(0)}K spent
                    </Badge>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => handleTabChange('compliance')}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
                    <Shield className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{kpiData.complianceScore}%</div>
                    <p className="text-xs text-muted-foreground">
                      <TrendingUp className="h-3 w-3 inline mr-1" />
                      +2% improvement
                    </p>
                    <Badge variant={kpiData.complianceScore >= 90 ? "default" : "destructive"} className="mt-2">
                      {kpiData.complianceScore >= 90 ? "Excellent" : "Needs Attention"}
                    </Badge>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => handleTabChange('approvals')}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{kpiData.pendingApprovals}</div>
                    <p className="text-xs text-muted-foreground">
                      Require attention
                    </p>
                    {kpiData.pendingApprovals > 0 && (
                      <Badge variant="outline" className="mt-2">
                        Action needed
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Main Content Tabs */}
              <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
                <TabsList className="grid w-full grid-cols-8">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="contracts">Contracts</TabsTrigger>
                  <TabsTrigger value="cases">Cases & Matters</TabsTrigger>
                  <TabsTrigger value="compliance">Compliance</TabsTrigger>
                  <TabsTrigger value="documents">Document Vault</TabsTrigger>
                  <TabsTrigger value="litigation">Litigation</TabsTrigger>
                  <TabsTrigger value="approvals">Approvals</TabsTrigger>
                  <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Activity */}
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base">Recent Legal Activity</CardTitle>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <div className="flex-1">
                              <p className="text-sm font-medium">Service Agreement with TechCorp finalized</p>
                              <p className="text-xs text-muted-foreground">2 hours ago • $250K value</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                            <div className="flex-1">
                              <p className="text-sm font-medium">Vendor contract requires compliance review</p>
                              <p className="text-xs text-muted-foreground">4 hours ago • High priority</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <FileText className="h-4 w-4 text-blue-500" />
                            <div className="flex-1">
                              <p className="text-sm font-medium">NDA template updated with new clauses</p>
                              <p className="text-xs text-muted-foreground">1 day ago • Template library</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Scale className="h-4 w-4 text-purple-500" />
                            <div className="flex-1">
                              <p className="text-sm font-medium">Commercial dispute case opened</p>
                              <p className="text-xs text-muted-foreground">2 days ago • ABC Corp litigation</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Quick Actions */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Legal Quick Actions</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                          <Button variant="outline" className="h-auto p-4 flex flex-col items-start" onClick={() => handleTabChange('contracts')}>
                            <FileText className="h-6 w-6 text-primary mb-2" />
                            <p className="text-sm font-medium">Draft Contract</p>
                            <p className="text-xs text-muted-foreground">AI-powered templates</p>
                          </Button>
                          <Button variant="outline" className="h-auto p-4 flex flex-col items-start" onClick={() => handleTabChange('cases')}>
                            <Scale className="h-6 w-6 text-primary mb-2" />
                            <p className="text-sm font-medium">New Case</p>
                            <p className="text-xs text-muted-foreground">Matter management</p>
                          </Button>
                          <Button variant="outline" className="h-auto p-4 flex flex-col items-start" onClick={() => handleTabChange('compliance')}>
                            <Shield className="h-6 w-6 text-primary mb-2" />
                            <p className="text-sm font-medium">Compliance Check</p>
                            <p className="text-xs text-muted-foreground">Regulatory review</p>
                          </Button>
                          <Button variant="outline" className="h-auto p-4 flex flex-col items-start" onClick={() => handleTabChange('documents')}>
                            <FolderOpen className="h-6 w-6 text-primary mb-2" />
                            <p className="text-sm font-medium">Upload Document</p>
                            <p className="text-xs text-muted-foreground">Secure vault</p>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Key Metrics Summary */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Legal Operations Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm">Contract Pipeline</h4>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>Active Contracts</span>
                              <span className="font-medium">{metrics?.contracts.total || 0}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Pending Renewal</span>
                              <span className="font-medium">{metrics?.contracts.renewal_pipeline || 0}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Total Value</span>
                              <span className="font-medium">${(kpiData.contractValue / 1000000).toFixed(1)}M</span>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm">Case Management</h4>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>Open Cases</span>
                              <span className="font-medium">{metrics?.cases.active || 0}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Resolution Rate</span>
                              <span className="font-medium">{metrics?.cases.success_rate || 0}%</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Legal Spend</span>
                              <span className="font-medium">${(kpiData.legalSpend / 1000).toFixed(0)}K</span>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-medium text-sm">Compliance Status</h4>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>Overall Score</span>
                              <span className="font-medium">{metrics?.compliance.overall_score || 0}%</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>High Risk Items</span>
                              <span className="font-medium">{metrics?.compliance.high_risk_items || 0}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Total Items</span>
                              <span className="font-medium">{metrics?.compliance.total_items || 0}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="contracts">
                  <ContractManagement />
                </TabsContent>

                <TabsContent value="cases">
                  <CaseMatterTracking />
                </TabsContent>

                <TabsContent value="compliance">
                  <ComplianceManagement />
                </TabsContent>

                <TabsContent value="documents">
                  <DocumentVault />
                </TabsContent>

                <TabsContent value="litigation">
                  <LitigationTracking />
                </TabsContent>

                <TabsContent value="analytics">
                  <LegalAnalytics />
                </TabsContent>

                <TabsContent value="approvals">
                  <ApprovalWorkflowEngine />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default UnifiedLegalOperationsHQ;