import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, XCircle, AlertTriangle, Clock, FileText, Shield, Gavel, Settings } from 'lucide-react';

interface ComplianceFramework {
  id: string;
  name: string;
  description: string;
  score: number;
  status: 'compliant' | 'non-compliant' | 'partial' | 'pending';
  lastAssessment: string;
  controls: number;
  violations: number;
}

interface ComplianceRule {
  id: string;
  framework: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pass' | 'fail' | 'warning' | 'pending';
  automated: boolean;
  lastCheck: string;
  evidence?: string;
}

interface PolicyViolation {
  id: string;
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  detected: string;
  affected: string;
  status: 'open' | 'investigating' | 'resolved';
}

const ComplianceAutomation: React.FC = () => {
  const [frameworks, setFrameworks] = useState<ComplianceFramework[]>([]);
  const [rules, setRules] = useState<ComplianceRule[]>([]);
  const [violations, setViolations] = useState<PolicyViolation[]>([]);
  const [selectedFramework, setSelectedFramework] = useState('all');

  useEffect(() => {
    // Mock data
    setFrameworks([
      {
        id: 'gdpr',
        name: 'GDPR',
        description: 'General Data Protection Regulation',
        score: 92,
        status: 'compliant',
        lastAssessment: '2024-01-15',
        controls: 25,
        violations: 2
      },
      {
        id: 'soc2',
        name: 'SOC 2',
        description: 'Service Organization Control 2',
        score: 87,
        status: 'partial',
        lastAssessment: '2024-01-10',
        controls: 18,
        violations: 3
      },
      {
        id: 'iso27001',
        name: 'ISO 27001',
        description: 'Information Security Management',
        score: 95,
        status: 'compliant',
        lastAssessment: '2024-01-12',
        controls: 32,
        violations: 1
      },
      {
        id: 'hipaa',
        name: 'HIPAA',
        description: 'Health Insurance Portability and Accountability Act',
        score: 78,
        status: 'non-compliant',
        lastAssessment: '2024-01-08',
        controls: 22,
        violations: 5
      }
    ]);

    setRules([
      {
        id: '1',
        framework: 'gdpr',
        title: 'Data Encryption at Rest',
        description: 'All personal data must be encrypted when stored',
        severity: 'high',
        status: 'pass',
        automated: true,
        lastCheck: '2024-01-15T10:30:00Z'
      },
      {
        id: '2',
        framework: 'soc2',
        title: 'Access Control Review',
        description: 'Regular review of user access permissions',
        severity: 'medium',
        status: 'warning',
        automated: false,
        lastCheck: '2024-01-14T15:45:00Z'
      },
      {
        id: '3',
        framework: 'iso27001',
        title: 'Incident Response Procedures',
        description: 'Documented incident response procedures must be in place',
        severity: 'critical',
        status: 'pass',
        automated: true,
        lastCheck: '2024-01-15T09:15:00Z'
      },
      {
        id: '4',
        framework: 'hipaa',
        title: 'Audit Logging',
        description: 'All access to PHI must be logged and monitored',
        severity: 'high',
        status: 'fail',
        automated: true,
        lastCheck: '2024-01-15T11:20:00Z'
      }
    ]);

    setViolations([
      {
        id: '1',
        type: 'Data Access',
        description: 'Unauthorized access to customer data detected',
        severity: 'high',
        detected: '2024-01-15T08:30:00Z',
        affected: 'Customer Database',
        status: 'investigating'
      },
      {
        id: '2',
        type: 'Password Policy',
        description: 'Weak password detected for admin account',
        severity: 'medium',
        detected: '2024-01-14T16:45:00Z',
        affected: 'Admin System',
        status: 'resolved'
      }
    ]);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
      case 'compliant':
      case 'resolved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'fail':
      case 'non-compliant':
        return <XCircle className="h-4 w-4 text-destructive" />;
      case 'warning':
      case 'partial':
      case 'investigating':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'pending':
      case 'open':
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass':
      case 'compliant':
      case 'resolved':
        return 'default';
      case 'fail':
      case 'non-compliant':
        return 'destructive';
      case 'warning':
      case 'partial':
      case 'investigating':
        return 'default';
      case 'pending':
      case 'open':
        return 'secondary';
      default:
        return 'default';
    }
  };

  const filteredRules = selectedFramework === 'all' 
    ? rules 
    : rules.filter(rule => rule.framework === selectedFramework);

  const overallScore = Math.round(frameworks.reduce((acc, f) => acc + f.score, 0) / frameworks.length);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Compliance Automation</h2>
          <p className="text-muted-foreground">Automated compliance monitoring and policy enforcement</p>
        </div>
        <div className="flex gap-2">
          <Button>
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Configure Policies
          </Button>
        </div>
      </div>

      {/* Overall Compliance Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Overall Compliance Score
          </CardTitle>
          <CardDescription>Aggregate compliance score across all frameworks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="text-4xl font-bold">{overallScore}%</div>
            <Progress value={overallScore} className="flex-1" />
            <Badge variant={overallScore >= 90 ? "default" : overallScore >= 75 ? "secondary" : "destructive"}>
              {overallScore >= 90 ? "Excellent" : overallScore >= 75 ? "Good" : "Needs Improvement"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Frameworks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {frameworks.map((framework) => (
          <Card key={framework.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center justify-between">
                {framework.name}
                {getStatusIcon(framework.status)}
              </CardTitle>
              <CardDescription className="text-sm">{framework.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Score</span>
                  <span className="font-semibold">{framework.score}%</span>
                </div>
                <Progress value={framework.score} className="h-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{framework.controls} controls</span>
                  <span>{framework.violations} violations</span>
                </div>
                <Badge variant={getStatusColor(framework.status) as any} className="w-full justify-center">
                  {framework.status.replace('-', ' ').toUpperCase()}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="rules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rules">Compliance Rules</TabsTrigger>
          <TabsTrigger value="violations">Policy Violations</TabsTrigger>
          <TabsTrigger value="automation">Automation Settings</TabsTrigger>
          <TabsTrigger value="reports">Audit Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-4">
          <div className="flex items-center gap-4">
            <Select value={selectedFramework} onValueChange={setSelectedFramework}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select framework" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Frameworks</SelectItem>
                {frameworks.map((framework) => (
                  <SelectItem key={framework.id} value={framework.id}>
                    {framework.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline">Run All Checks</Button>
          </div>

          <div className="space-y-3">
            {filteredRules.map((rule) => (
              <Card key={rule.id}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusIcon(rule.status)}
                        <h4 className="font-semibold">{rule.title}</h4>
                        <Badge variant="outline">{rule.framework.toUpperCase()}</Badge>
                        <Badge variant={rule.severity === 'critical' ? 'destructive' : 'secondary'}>
                          {rule.severity}
                        </Badge>
                        {rule.automated && <Badge variant="outline">Automated</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{rule.description}</p>
                      <p className="text-xs text-muted-foreground">
                        Last checked: {new Date(rule.lastCheck).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">Check Now</Button>
                      <Button size="sm" variant="outline">View Details</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="violations" className="space-y-4">
          <div className="space-y-3">
            {violations.map((violation) => (
              <Alert key={violation.id}>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle className="flex items-center justify-between">
                  <span>{violation.type} - {violation.description}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={violation.severity === 'high' ? 'destructive' : 'secondary'}>
                      {violation.severity.toUpperCase()}
                    </Badge>
                    <Badge variant={getStatusColor(violation.status) as any}>
                      {violation.status.toUpperCase()}
                    </Badge>
                  </div>
                </AlertTitle>
                <AlertDescription>
                  <div className="mt-2">
                    <p><strong>Detected:</strong> {new Date(violation.detected).toLocaleString()}</p>
                    <p><strong>Affected:</strong> {violation.affected}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline">Investigate</Button>
                    <Button size="sm" variant="outline">Remediate</Button>
                    <Button size="sm" variant="outline">Mark Resolved</Button>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Automation Configuration</CardTitle>
              <CardDescription>Configure automated compliance checking and remediation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium">Automated Checks</h4>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Daily compliance scans</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Real-time policy enforcement</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" />
                      <span className="text-sm">Automated remediation</span>
                    </label>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Notification Settings</h4>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Email alerts for violations</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked />
                      <span className="text-sm">Slack notifications</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" />
                      <span className="text-sm">SMS for critical issues</span>
                    </label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gavel className="h-5 w-5" />
                Compliance Audit Reports
              </CardTitle>
              <CardDescription>Generate and manage compliance audit reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Button variant="outline" className="h-auto p-4 justify-start">
                  <div className="text-left">
                    <p className="font-medium">GDPR Compliance Report</p>
                    <p className="text-sm text-muted-foreground">Generated: Jan 15, 2024</p>
                  </div>
                </Button>
                <Button variant="outline" className="h-auto p-4 justify-start">
                  <div className="text-left">
                    <p className="font-medium">SOC 2 Assessment</p>
                    <p className="text-sm text-muted-foreground">Generated: Jan 10, 2024</p>
                  </div>
                </Button>
                <Button variant="outline" className="h-auto p-4 justify-start">
                  <div className="text-left">
                    <p className="font-medium">ISO 27001 Audit</p>
                    <p className="text-sm text-muted-foreground">Generated: Jan 12, 2024</p>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ComplianceAutomation;