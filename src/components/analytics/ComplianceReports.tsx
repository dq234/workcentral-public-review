import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { 
  Shield, CheckCircle, AlertTriangle, XCircle, Download, 
  FileCheck, Clock, Users, Globe, Lock
} from 'lucide-react';

interface ComplianceReportsProps {
  dateRange: string;
}

export const ComplianceReports: React.FC<ComplianceReportsProps> = ({ dateRange }) => {
  const [selectedFramework, setSelectedFramework] = useState('gdpr');

  const complianceOverview = [
    { 
      framework: 'GDPR', 
      score: 94, 
      status: 'Compliant', 
      lastAudit: '2024-01-15',
      nextReview: '2024-04-15',
      criticalIssues: 0,
      warnings: 2
    },
    { 
      framework: 'SOX', 
      score: 87, 
      status: 'Compliant', 
      lastAudit: '2024-01-10',
      nextReview: '2024-04-10',
      criticalIssues: 0,
      warnings: 4
    },
    { 
      framework: 'HIPAA', 
      score: 91, 
      status: 'Compliant', 
      lastAudit: '2024-01-20',
      nextReview: '2024-04-20',
      criticalIssues: 0,
      warnings: 3
    },
    { 
      framework: 'PCI DSS', 
      score: 78, 
      status: 'At Risk', 
      lastAudit: '2024-01-05',
      nextReview: '2024-04-05',
      criticalIssues: 1,
      warnings: 5
    }
  ];

  const auditTrailData = [
    { month: 'Jan', documents: 245, signatures: 238, violations: 2 },
    { month: 'Feb', documents: 267, signatures: 265, violations: 1 },
    { month: 'Mar', documents: 298, signatures: 295, violations: 0 },
    { month: 'Apr', documents: 276, signatures: 274, violations: 1 },
    { month: 'May', documents: 312, signatures: 310, violations: 0 },
    { month: 'Jun', documents: 334, signatures: 332, violations: 1 }
  ];

  const dataRetentionData = [
    { category: 'Contracts', retained: 1247, expired: 23, total: 1270, retention: '7 years' },
    { category: 'NDAs', retained: 567, expired: 12, total: 579, retention: '5 years' },
    { category: 'Employee Records', retained: 234, expired: 5, total: 239, retention: '10 years' },
    { category: 'Financial Documents', retained: 892, expired: 18, total: 910, retention: '7 years' }
  ];

  const accessControlData = [
    { role: 'Admin', users: 5, permissions: 'Full Access', lastReview: '2024-01-15' },
    { role: 'Manager', users: 12, permissions: 'Read/Write', lastReview: '2024-01-10' },
    { role: 'Employee', users: 156, permissions: 'Read Only', lastReview: '2024-01-08' },
    { role: 'Contractor', users: 34, permissions: 'Limited', lastReview: '2024-01-12' }
  ];

  const complianceMetrics = [
    { 
      title: 'Overall Compliance Score', 
      value: '87.5%', 
      change: '+2.3%', 
      icon: Shield, 
      color: 'text-green-600' 
    },
    { 
      title: 'Active Policies', 
      value: '24', 
      change: '+1', 
      icon: FileCheck, 
      color: 'text-blue-600' 
    },
    { 
      title: 'Pending Reviews', 
      value: '7', 
      change: '-2', 
      icon: Clock, 
      color: 'text-orange-600' 
    },
    { 
      title: 'Certified Users', 
      value: '207', 
      change: '+12', 
      icon: Users, 
      color: 'text-purple-600' 
    }
  ];

  const getComplianceColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Compliant':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Compliant</Badge>;
      case 'At Risk':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">At Risk</Badge>;
      case 'Non-Compliant':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Non-Compliant</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Compliance Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {complianceMetrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                  <p className="text-2xl font-bold">{metric.value}</p>
                  <Badge variant="secondary" className="mt-1">
                    {metric.change}
                  </Badge>
                </div>
                <metric.icon className={`h-8 w-8 ${metric.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Compliance Framework Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Compliance Framework Status</CardTitle>
          <CardDescription>Current compliance status across all frameworks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {complianceOverview.map((framework, index) => (
              <div key={index} className="p-4 border rounded-lg space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold">{framework.framework}</h4>
                  {getStatusBadge(framework.status)}
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Score</span>
                    <span className={`font-semibold ${getComplianceColor(framework.score)}`}>
                      {framework.score}%
                    </span>
                  </div>
                  <Progress value={framework.score} className="h-2" />
                </div>

                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Last Audit:</span>
                    <span>{framework.lastAudit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Next Review:</span>
                    <span>{framework.nextReview}</span>
                  </div>
                </div>

                <div className="flex justify-between text-xs">
                  <div className="flex items-center gap-1">
                    <XCircle className="h-3 w-3 text-red-500" />
                    <span>{framework.criticalIssues} Critical</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3 text-yellow-500" />
                    <span>{framework.warnings} Warnings</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Compliance Reports */}
      <Tabs defaultValue="audit-trail" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="audit-trail">Audit Trail</TabsTrigger>
          <TabsTrigger value="data-retention">Data Retention</TabsTrigger>
          <TabsTrigger value="access-control">Access Control</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="audit-trail" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Document Audit Trail</CardTitle>
              <CardDescription>Monthly document processing and compliance violations</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={auditTrailData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="documents" fill="#3B82F6" name="Documents Processed" />
                  <Bar dataKey="signatures" fill="#10B981" name="Signatures Completed" />
                  <Bar dataKey="violations" fill="#EF4444" name="Compliance Violations" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data-retention" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Retention Compliance</CardTitle>
              <CardDescription>Document retention status by category</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dataRetentionData.map((category, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-semibold">{category.category}</h4>
                      <Badge variant="outline">{category.retention} retention</Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Active</p>
                        <p className="font-semibold text-green-600">{category.retained}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Expired</p>
                        <p className="font-semibold text-red-600">{category.expired}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Total</p>
                        <p className="font-semibold">{category.total}</p>
                      </div>
                    </div>
                    
                    <Progress 
                      value={(category.retained / category.total) * 100} 
                      className="h-2 mt-2" 
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access-control" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Access Control Matrix</CardTitle>
              <CardDescription>User roles and permission management</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {accessControlData.map((role, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{role.role}</h4>
                        <p className="text-sm text-muted-foreground">{role.users} users</p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <Badge variant="outline">{role.permissions}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        Last review: {role.lastReview}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Reports</CardTitle>
              <CardDescription>Generate and download compliance documentation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <Globe className="h-5 w-5 text-blue-600" />
                    <h4 className="font-semibold">GDPR Compliance Report</h4>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Comprehensive GDPR compliance status and data processing activities
                  </p>
                  <Button size="sm" className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Generate Report
                  </Button>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <Lock className="h-5 w-5 text-green-600" />
                    <h4 className="font-semibold">SOX Audit Report</h4>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Financial controls and audit trail documentation
                  </p>
                  <Button size="sm" className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Generate Report
                  </Button>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <Shield className="h-5 w-5 text-purple-600" />
                    <h4 className="font-semibold">Security Assessment</h4>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Comprehensive security posture and vulnerability assessment
                  </p>
                  <Button size="sm" className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Generate Report
                  </Button>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <FileCheck className="h-5 w-5 text-orange-600" />
                    <h4 className="font-semibold">Custom Compliance Report</h4>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Build custom reports based on specific compliance requirements
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Build Custom Report
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};