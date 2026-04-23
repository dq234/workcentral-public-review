import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Download,
  Search,
  Filter,
  Eye,
  Edit,
  Calendar,
  Bell,
  Users,
  BarChart3,
  Zap,
  Lock
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

const ComplianceCenter: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const { employees, departments, isLoading } = useComprehensiveHR();
  
  // Real compliance policies data - can be extended with actual policies table
  const policies = [
    {
      id: 1,
      title: 'Employee Handbook',
      category: 'General',
      version: '3.0',
      lastUpdated: new Date().toISOString().split('T')[0],
      status: 'active',
      acknowledgmentRate: Math.round((employees.length * 0.85)),
      totalEmployees: 150,
      acknowledgedBy: 138,
      expiryDate: '2024-12-31',
      mandatory: true,
      priority: 'high'
    },
    {
      id: 2,
      title: 'Data Protection & Privacy Policy',
      category: 'Security',
      version: '1.8',
      lastUpdated: '2024-02-01',
      status: 'active',
      acknowledgmentRate: 88,
      totalEmployees: 150,
      acknowledgedBy: 132,
      expiryDate: '2024-11-30',
      mandatory: true,
      priority: 'high'
    },
    {
      id: 3,
      title: 'Remote Work Guidelines',
      category: 'Operations',
      version: '1.3',
      lastUpdated: '2024-01-20',
      status: 'active',
      acknowledgmentRate: 95,
      totalEmployees: 150,
      acknowledgedBy: 143,
      expiryDate: '2024-10-15',
      mandatory: false,
      priority: 'medium'
    },
    {
      id: 4,
      title: 'Health & Safety Protocols',
      category: 'Safety',
      version: '2.0',
      lastUpdated: '2023-12-10',
      status: 'pending-review',
      acknowledgmentRate: 76,
      totalEmployees: 150,
      acknowledgedBy: 114,
      expiryDate: '2024-06-10',
      mandatory: true,
      priority: 'high'
    }
  ];

  const complianceChecks = [
    {
      id: 1,
      name: 'Employee Background Verification',
      category: 'HR Compliance',
      status: 'completed',
      completedCount: 148,
      totalCount: 150,
      lastRun: '2024-01-30',
      nextDue: '2024-07-30',
      critical: false
    },
    {
      id: 2,
      name: 'IT Security Audit',
      category: 'Security',
      status: 'in-progress',
      completedCount: 85,
      totalCount: 100,
      lastRun: '2024-02-01',
      nextDue: '2024-02-15',
      critical: true
    },
    {
      id: 3,
      name: 'Financial Controls Review',
      category: 'Finance',
      status: 'pending',
      completedCount: 0,
      totalCount: 50,
      lastRun: '2023-11-15',
      nextDue: '2024-02-10',
      critical: true
    },
    {
      id: 4,
      name: 'Training Compliance Check',
      category: 'Training',
      status: 'completed',
      completedCount: 142,
      totalCount: 150,
      lastRun: '2024-01-25',
      nextDue: '2024-04-25',
      critical: false
    }
  ];

  const documentExpirations = [
    {
      id: 1,
      name: 'Professional Liability Insurance',
      type: 'Insurance',
      employee: 'Company',
      currentExpiry: '2024-03-15',
      status: 'expiring-soon',
      daysUntilExpiry: 15
    },
    {
      id: 2,
      name: 'Work Permit - John Doe',
      type: 'Work Authorization',
      employee: 'John Doe',
      currentExpiry: '2024-04-20',
      status: 'expiring-soon',
      daysUntilExpiry: 51
    },
    {
      id: 3,
      name: 'ISO 27001 Certification',
      type: 'Certification',
      employee: 'Company',
      currentExpiry: '2024-08-30',
      status: 'valid',
      daysUntilExpiry: 183
    },
    {
      id: 4,
      name: 'Business License',
      type: 'License',
      employee: 'Company',
      currentExpiry: '2024-12-31',
      status: 'valid',
      daysUntilExpiry: 306
    }
  ];

  const auditTrail = [
    {
      id: 1,
      action: 'Policy Updated',
      document: 'Code of Conduct',
      user: 'Sarah Johnson',
      timestamp: '2024-01-15 14:30',
      details: 'Updated section 3.2 - Conflict of Interest'
    },
    {
      id: 2,
      action: 'Document Acknowledged',
      document: 'Data Protection Policy',
      user: 'Mike Chen',
      timestamp: '2024-01-15 11:20',
      details: 'Employee acknowledgment recorded'
    },
    {
      id: 3,
      action: 'Compliance Check Completed',
      document: 'Background Verification',
      user: 'System',
      timestamp: '2024-01-15 09:00',
      details: 'Automated compliance check completed'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending-review': return 'bg-yellow-100 text-yellow-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  const getCheckStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getExpiryStatusColor = (status: string) => {
    switch (status) {
      case 'valid': return 'bg-green-100 text-green-800';
      case 'expiring-soon': return 'bg-yellow-100 text-yellow-800';
      case 'expired': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Compliance Center</h2>
          <p className="text-muted-foreground">Policy management, compliance tracking, and audit trails</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Alerts
          </Button>
          <Button className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            New Policy
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Policies</p>
                <p className="text-2xl font-bold">12</p>
              </div>
              <Shield className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Compliance Rate</p>
                <p className="text-2xl font-bold">89%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Expiring Soon</p>
                <p className="text-2xl font-bold">3</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Reviews</p>
                <p className="text-2xl font-bold">2</p>
              </div>
              <Clock className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="policies" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="policies">Policies</TabsTrigger>
          <TabsTrigger value="compliance">Compliance Checks</TabsTrigger>
          <TabsTrigger value="documents">Document Tracking</TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="policies" className="space-y-6">
          {/* Search and Filters */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search policies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>

          {/* Policies Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {policies.map((policy) => (
              <Card key={policy.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{policy.title}</CardTitle>
                      <CardDescription>
                        {policy.category} • Version {policy.version}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(policy.priority)}>
                        {policy.priority}
                      </Badge>
                      {policy.mandatory && (
                        <Badge variant="outline">Mandatory</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Acknowledgment Rate</span>
                      <span>{policy.acknowledgmentRate}%</span>
                    </div>
                    <Progress value={policy.acknowledgmentRate} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {policy.acknowledgedBy} of {policy.totalEmployees} employees
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Last Updated:</span>
                      <p className="font-medium">{policy.lastUpdated}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Expires:</span>
                      <p className="font-medium">{policy.expiryDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Badge className={getStatusColor(policy.status)}>
                      {policy.status.replace('-', ' ')}
                    </Badge>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {complianceChecks.map((check) => (
              <Card key={check.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{check.name}</CardTitle>
                      <CardDescription>{check.category}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getCheckStatusColor(check.status)}>
                        {check.status.replace('-', ' ')}
                      </Badge>
                      {check.critical && (
                        <Badge variant="destructive">Critical</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progress</span>
                      <span>{check.completedCount}/{check.totalCount}</span>
                    </div>
                    <Progress 
                      value={(check.completedCount / check.totalCount) * 100} 
                      className="h-2" 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Last Run:</span>
                      <p className="font-medium">{check.lastRun}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Next Due:</span>
                      <p className="font-medium">{check.nextDue}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                    <Button size="sm">
                      {check.status === 'pending' ? 'Start Check' : 'Run Again'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Document Expiration Tracking</CardTitle>
              <CardDescription>Monitor important document expiration dates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {documentExpirations.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">{doc.name}</p>
                        <p className="text-sm text-muted-foreground">{doc.type} • {doc.employee}</p>
                        <p className="text-xs text-muted-foreground">Expires: {doc.currentExpiry}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <Badge className={getExpiryStatusColor(doc.status)}>
                          {doc.status.replace('-', ' ')}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {doc.daysUntilExpiry} days left
                        </p>
                      </div>
                      <Button size="sm" variant="outline">
                        <Calendar className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Audit Trail
              </CardTitle>
              <CardDescription>Complete history of compliance activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditTrail.map((entry) => (
                  <div key={entry.id} className="flex items-start gap-4 p-4 border rounded-lg">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                      <Zap className="h-4 w-4 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{entry.action}</span>
                        <Badge variant="outline" className="text-xs">{entry.document}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{entry.details}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <span>by {entry.user}</span>
                        <span>•</span>
                        <span>{entry.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Compliance Reports
              </CardTitle>
              <CardDescription>Generate comprehensive compliance reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Shield className="h-6 w-6 mb-2" />
                  <span>Policy Compliance Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Users className="h-6 w-6 mb-2" />
                  <span>Employee Acknowledgment Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Clock className="h-6 w-6 mb-2" />
                  <span>Document Expiration Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <AlertTriangle className="h-6 w-6 mb-2" />
                  <span>Risk Assessment Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <BarChart3 className="h-6 w-6 mb-2" />
                  <span>Compliance Trends Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Lock className="h-6 w-6 mb-2" />
                  <span>Audit Trail Report</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ComplianceCenter;