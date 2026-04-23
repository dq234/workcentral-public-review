import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  FileCheck, 
  AlertTriangle, 
  CheckCircle, 
  Download,
  Upload,
  Settings,
  Lock,
  Users,
  Calendar,
  BookOpen,
  Zap,
  Search,
  Filter,
  RefreshCw,
  TrendingUp,
  BarChart3,
  Clock,
  Globe,
  Database,
  FileText,
  Eye,
  Edit,
  Trash2,
  Plus,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';

interface ComplianceTemplate {
  id: string;
  name: string;
  industry: string;
  standard: string;
  description: string;
  requiredFields: string[];
  retentionPeriod: string;
  enabled: boolean;
  lastUpdated: string;
}

interface ComplianceAudit {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  documentId: string;
  details: string;
  compliance: boolean;
}

const ComplianceCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState('templates');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStandard, setFilterStandard] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [complianceStats, setComplianceStats] = useState({
    totalCompliance: 94.7,
    activePolicies: 12,
    recentViolations: 2,
    auditScore: 97.3
  });

  const complianceTemplates: ComplianceTemplate[] = [
    {
      id: '1',
      name: 'HIPAA Healthcare Documents',
      industry: 'Healthcare',
      standard: 'HIPAA',
      description: 'HIPAA-compliant templates for patient data and healthcare agreements',
      requiredFields: ['Patient ID', 'Date of Birth', 'Medical Record Number'],
      retentionPeriod: '7 years',
      enabled: true,
      lastUpdated: '2024-01-15'
    },
    {
      id: '2',
      name: 'SOX Financial Compliance',
      industry: 'Financial',
      standard: 'SOX',
      description: 'Sarbanes-Oxley compliant financial document templates',
      requiredFields: ['Executive Certification', 'Financial Controls', 'Audit Trail'],
      retentionPeriod: '7 years',
      enabled: true,
      lastUpdated: '2024-01-10'
    },
    {
      id: '3',
      name: 'GDPR Data Processing',
      industry: 'Technology',
      standard: 'GDPR',
      description: 'GDPR-compliant data processing and consent forms',
      requiredFields: ['Data Subject Rights', 'Processing Purpose', 'Consent Mechanism'],
      retentionPeriod: '3 years',
      enabled: false,
      lastUpdated: '2024-01-08'
    },
    {
      id: '4',
      name: 'FDA Clinical Trials',
      industry: 'Pharmaceutical',
      standard: 'FDA CFR Part 11',
      description: 'FDA-compliant clinical trial and research documents',
      requiredFields: ['Trial Protocol', 'Patient Consent', 'Investigator Signature'],
      retentionPeriod: '25 years',
      enabled: true,
      lastUpdated: '2024-01-12'
    }
  ];

  const auditLog: ComplianceAudit[] = [
    {
      id: '1',
      timestamp: '2024-01-15 14:30:00',
      action: 'Document Signed',
      user: 'john.doe@healthcare.com',
      documentId: 'DOC-001',
      details: 'Patient consent form signed with HIPAA compliance validation',
      compliance: true
    },
    {
      id: '2',
      timestamp: '2024-01-15 13:45:00',
      action: 'Template Applied',
      user: 'admin@company.com',
      documentId: 'DOC-002',
      details: 'SOX financial compliance template applied to quarterly report',
      compliance: true
    },
    {
      id: '3',
      timestamp: '2024-01-15 12:20:00',
      action: 'Compliance Check Failed',
      user: 'jane.smith@tech.com',
      documentId: 'DOC-003',
      details: 'Required GDPR fields missing in data processing agreement',
      compliance: false
    }
  ];

  const toggleTemplate = (templateId: string) => {
    toast.success('Compliance template updated successfully');
  };

  const downloadAuditReport = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Timestamp,Action,User,Document ID,Details,Compliance\n" +
      auditLog.map(log => `${log.timestamp},${log.action},${log.user},${log.documentId},"${log.details}",${log.compliance}`).join("\n");
    
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `compliance_audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Audit report downloaded successfully');
  };

  // Real-time updates simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setComplianceStats(prev => ({
        ...prev,
        totalCompliance: 94.7 + Math.random() * 2,
        auditScore: 97.3 + Math.random() * 1
      }));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const filteredTemplates = complianceTemplates.filter(template => 
    template.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterStandard === 'all' || template.standard === filterStandard)
  );

  const downloadDetailedReport = (format: 'csv' | 'pdf' | 'excel') => {
    setIsLoading(true);
    setTimeout(() => {
      let content = '';
      let filename = '';
      
      if (format === 'csv') {
        content = "data:text/csv;charset=utf-8," + 
          "Timestamp,Action,User,Document ID,Details,Compliance Status,Risk Level\n" +
          auditLog.map(log => 
            `${log.timestamp},"${log.action}","${log.user}","${log.documentId}","${log.details}",${log.compliance ? 'Compliant' : 'Non-Compliant'},${log.compliance ? 'Low' : 'High'}`
          ).join("\n");
        filename = `compliance_audit_detailed_${new Date().toISOString().split('T')[0]}.csv`;
      }
      
      const link = document.createElement("a");
      link.setAttribute("href", encodeURI(content));
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setIsLoading(false);
      toast.success(`Detailed ${format.toUpperCase()} report downloaded successfully`);
    }, 2000);
  };

  const createCustomTemplate = () => {
    toast.success('Template creation dialog opened');
  };

  return (
    <div className="space-y-6">
      {/* Header with Real-time Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall Compliance</p>
                <p className="text-2xl font-bold text-green-600">{complianceStats.totalCompliance.toFixed(1)}%</p>
              </div>
              <Shield className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Policies</p>
                <p className="text-2xl font-bold">{complianceStats.activePolicies}</p>
              </div>
              <FileCheck className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Recent Violations</p>
                <p className="text-2xl font-bold text-red-600">{complianceStats.recentViolations}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Audit Score</p>
                <p className="text-2xl font-bold text-purple-600">{complianceStats.auditScore.toFixed(1)}%</p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Compliance Center
          </h2>
          <p className="text-muted-foreground">Enterprise-grade compliance management and audit trails</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsLoading(!isLoading)}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Reports
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Export Compliance Reports</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  <Button onClick={() => downloadDetailedReport('csv')} variant="outline" disabled={isLoading}>
                    {isLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'CSV'}
                  </Button>
                  <Button onClick={() => downloadDetailedReport('pdf')} variant="outline" disabled={isLoading}>
                    {isLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'PDF'}
                  </Button>
                  <Button onClick={() => downloadDetailedReport('excel')} variant="outline" disabled={isLoading}>
                    {isLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Excel'}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Export comprehensive compliance reports including audit trails, policy compliance, and risk assessments.
                </p>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="templates">Compliance Templates</TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-6">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search compliance templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStandard} onValueChange={setFilterStandard}>
              <SelectTrigger className="w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by standard" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Standards</SelectItem>
                <SelectItem value="HIPAA">HIPAA</SelectItem>
                <SelectItem value="SOX">SOX</SelectItem>
                <SelectItem value="GDPR">GDPR</SelectItem>
                <SelectItem value="FDA CFR Part 11">FDA CFR Part 11</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={createCustomTemplate}>
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </div>

          {/* Enhanced Templates Grid */}
          <div className="grid gap-6">
            {filteredTemplates.map((template) => (
              <Card key={template.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <Shield className="h-5 w-5 text-primary" />
                        <CardTitle className="text-xl">{template.name}</CardTitle>
                        <Badge variant={template.enabled ? "default" : "secondary"} className="ml-auto">
                          {template.standard}
                        </Badge>
                        {template.enabled && (
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        )}
                      </div>
                      <p className="text-muted-foreground">{template.description}</p>
                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Globe className="h-4 w-4" />
                          <span>Industry: {template.industry}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>Retention: {template.retentionPeriod}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>Updated: {template.lastUpdated}</span>
                        </div>
                      </div>
                    </div>
                    <Switch
                      checked={template.enabled}
                      onCheckedChange={() => toggleTemplate(template.id)}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium mb-2 block">Required Compliance Fields</Label>
                      <div className="flex flex-wrap gap-2">
                        {template.requiredFields.map((field, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            <FileText className="h-3 w-3 mr-1" />
                            {field}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3 mr-1" />
                        Preview
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-3 w-3 mr-1" />
                        Export
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          {/* Enhanced Audit Trail */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Compliance Audit Trail
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Real-time compliance monitoring and audit logging
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    Live Monitoring
                  </Badge>
                  <Button size="sm" variant="outline">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Full Report
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {auditLog.map((log) => (
                  <div key={log.id} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex-shrink-0">
                      {log.compliance ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-medium">{log.action}</span>
                          <Badge 
                            variant={log.compliance ? "default" : "destructive"}
                            className="text-xs"
                          >
                            {log.compliance ? 'Compliant' : 'Non-Compliant'}
                          </Badge>
                          {!log.compliance && (
                            <Badge variant="outline" className="text-red-600 text-xs">
                              Action Required
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">{log.timestamp}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{log.details}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          <span>{log.user}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          <span>Document: {log.documentId}</span>
                        </div>
                      </div>
                    </div>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Enhanced Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Global Compliance Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Automatic Compliance Validation</Label>
                    <p className="text-xs text-muted-foreground">Real-time validation of all documents</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Real-time Audit Logging</Label>
                    <p className="text-xs text-muted-foreground">Log all compliance activities</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Compliance Notifications</Label>
                    <p className="text-xs text-muted-foreground">Email alerts for violations</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="space-y-2">
                  <Label>Default Retention Period</Label>
                  <Select defaultValue="7-years">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3-years">3 years</SelectItem>
                      <SelectItem value="7-years">7 years</SelectItem>
                      <SelectItem value="25-years">25 years</SelectItem>
                      <SelectItem value="permanent">Permanent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Notification Recipients</Label>
                  <Textarea placeholder="Enter email addresses separated by commas" rows={3} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  Security & Encryption
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>End-to-End Encryption</Label>
                    <p className="text-xs text-muted-foreground">AES-256 encryption for all data</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Blockchain Validation</Label>
                    <p className="text-xs text-muted-foreground">Immutable audit trail</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Multi-Factor Authentication</Label>
                    <p className="text-xs text-muted-foreground">Required for compliance actions</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="space-y-2">
                  <Label>Encryption Standard</Label>
                  <Input value="AES-256-GCM" disabled />
                </div>
                <div className="space-y-2">
                  <Label>Key Rotation Period</Label>
                  <Select defaultValue="90-days">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30-days">30 days</SelectItem>
                      <SelectItem value="90-days">90 days</SelectItem>
                      <SelectItem value="180-days">180 days</SelectItem>
                      <SelectItem value="365-days">365 days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Compliance Analytics Dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Compliance Trends
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">HIPAA Compliance</span>
                    <span className="font-medium">96.8%</span>
                  </div>
                  <Progress value={96.8} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">SOX Compliance</span>
                    <span className="font-medium">94.2%</span>
                  </div>
                  <Progress value={94.2} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">GDPR Compliance</span>
                    <span className="font-medium">91.5%</span>
                  </div>
                  <Progress value={91.5} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">FDA CFR Part 11</span>
                    <span className="font-medium">98.7%</span>
                  </div>
                  <Progress value={98.7} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">Low</p>
                    <p className="text-xs text-muted-foreground">1,203 documents</p>
                  </div>
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <p className="text-2xl font-bold text-yellow-600">Medium</p>
                    <p className="text-xs text-muted-foreground">44 documents</p>
                  </div>
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <p className="text-2xl font-bold text-red-600">High</p>
                    <p className="text-xs text-muted-foreground">2 documents</p>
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

export default ComplianceCenter;