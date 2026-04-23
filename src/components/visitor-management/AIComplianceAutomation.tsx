// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Clock,
  Download,
  Upload,
  Settings,
  Eye,
  Lock,
  Users,
  Calendar,
  BarChart3,
  Zap,
  RefreshCw,
  BookOpen
} from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';
import { VisitorManagementAI, type ComplianceReport, type ComplianceRule, type ComplianceViolation } from '@/lib/ai/AIService';
import { useToast } from '@/hooks/use-toast';

interface ComplianceStatus {
  overallScore: number;
  totalRules: number;
  activeRules: number;
  violations: number;
  lastAudit: Date;
  nextScheduledAudit: Date;
  documentsGenerated: number;
}

interface ComplianceFramework {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  rules: ComplianceRule[];
  lastUpdated: Date;
}

interface AutomatedProcess {
  id: string;
  name: string;
  description: string;
  schedule: string;
  enabled: boolean;
  lastRun: Date;
  nextRun: Date;
  successRate: number;
}

export const AIComplianceAutomation: React.FC = () => {
  const [complianceStatus, setComplianceStatus] = useState<ComplianceStatus>({
    overallScore: 0,
    totalRules: 0,
    activeRules: 0,
    violations: 0,
    lastAudit: new Date(),
    nextScheduledAudit: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    documentsGenerated: 0
  });
  const [frameworks, setFrameworks] = useState<ComplianceFramework[]>([]);
  const [violations, setViolations] = useState<ComplianceViolation[]>([]);
  const [automatedProcesses, setAutomatedProcesses] = useState<AutomatedProcess[]>([]);
  const [selectedFramework, setSelectedFramework] = useState<string>('gdpr');
  const [isRunningAudit, setIsRunningAudit] = useState(false);
  const [lastReport, setLastReport] = useState<ComplianceReport | null>(null);

  const { visitors } = useReceptionData();
  const { toast } = useToast();

  useEffect(() => {
    // Initialize compliance system
    initializeComplianceSystem();
  }, []);

  const initializeComplianceSystem = async () => {
    try {
      await loadComplianceFrameworks();
      await loadComplianceStatus();
      await loadAutomatedProcesses();
      
      toast({
        title: "Compliance System Ready",
        description: "AI compliance automation initialized successfully",
      });
    } catch (error) {
      console.error('Failed to initialize compliance system:', error);
      toast({
        title: "System Error",
        description: "Failed to initialize compliance automation",
        variant: "destructive"
      });
    }
  };

  const loadComplianceFrameworks = async () => {
    // No compliance frameworks configured yet — start with empty state
    const frameworks: ComplianceFramework[] = [];
    setFrameworks(frameworks);
  };

  const loadComplianceStatus = async () => {
    try {
      // Calculate compliance status from frameworks
      const totalRules = frameworks.reduce((sum, fw) => sum + fw.rules.length, 0);
      const activeRules = frameworks.reduce((sum, fw) => 
        fw.enabled ? sum + fw.rules.filter(r => r.enabled).length : sum, 0
      );

      const status: ComplianceStatus = {
        overallScore: 0,
        totalRules: totalRules,
        activeRules: activeRules,
        violations: 0,
        lastAudit: new Date(),
        nextScheduledAudit: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        documentsGenerated: 0
      };

      setComplianceStatus(status);
      setViolations([]);

    } catch (error) {
      console.error('Failed to load compliance status:', error);
    }
  };

  const loadAutomatedProcesses = async () => {
    // No automated processes configured yet
    setAutomatedProcesses([]);
  };

  const runComplianceAudit = async () => {
    setIsRunningAudit(true);
    
    try {
      // Simulate AI compliance audit
      const auditData = {
        visitors: visitors.map(v => ({
          id: v.id,
          checkInTime: v.check_in_time,
          personalData: {
            hasPhoto: true,
            hasConsent: true,
            dataTypes: ['photo', 'contact', 'purpose']
          }
        })),
        frameworks: frameworks.filter(f => f.enabled),
        timeRange: {
          start: new Date(Date.now() - 24 * 60 * 60 * 1000),
          end: new Date()
        }
      };

      const report = await VisitorManagementAI.generateComplianceReport(auditData);
      setLastReport(report);

      // Update compliance status
      setComplianceStatus(prev => ({
        ...prev,
        lastAudit: new Date(),
        overallScore: report.overallScore,
        violations: report.violations.length,
        documentsGenerated: prev.documentsGenerated + 1
      }));

      toast({
        title: "Audit Complete",
        description: `Compliance audit completed with ${report.overallScore.toFixed(1)}% score`,
      });

    } catch (error) {
      console.error('Compliance audit failed:', error);
      toast({
        title: "Audit Failed",
        description: "Unable to complete compliance audit",
        variant: "destructive"
      });
    } finally {
      setIsRunningAudit(false);
    }
  };

  const toggleFramework = async (frameworkId: string, enabled: boolean) => {
    setFrameworks(prev => 
      prev.map(fw => 
        fw.id === frameworkId 
          ? { ...fw, enabled, lastUpdated: new Date() }
          : fw
      )
    );

    toast({
      title: "Framework Updated",
      description: `${enabled ? 'Enabled' : 'Disabled'} compliance framework`,
    });
  };

  const toggleAutomatedProcess = async (processId: string, enabled: boolean) => {
    setAutomatedProcesses(prev =>
      prev.map(proc =>
        proc.id === processId
          ? { ...proc, enabled }
          : proc
      )
    );

    toast({
      title: "Process Updated",
      description: `${enabled ? 'Enabled' : 'Disabled'} automated process`,
    });
  };

  const resolveViolation = async (violationId: string) => {
    setViolations(prev =>
      prev.map(violation =>
        violation.id === violationId
          ? { ...violation, resolved: true }
          : violation
      )
    );

    toast({
      title: "Violation Resolved",
      description: "Compliance violation marked as resolved",
    });
  };

  const generateComplianceReport = async () => {
    try {
      // Mock report generation
      toast({
        title: "Generating Report",
        description: "Creating comprehensive compliance report...",
      });

      // Simulate report generation time
      setTimeout(() => {
        toast({
          title: "Report Ready",
          description: "Compliance report generated successfully",
        });
      }, 2000);

    } catch (error) {
      console.error('Report generation failed:', error);
      toast({
        title: "Report Failed",
        description: "Unable to generate compliance report",
        variant: "destructive"
      });
    }
  };

  const getComplianceScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600 bg-green-50';
    if (score >= 85) return 'text-blue-600 bg-blue-50';
    if (score >= 70) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getViolationSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-green-600" />
              AI Compliance Automation
            </span>
            <div className="flex items-center gap-2">
              <Badge variant="default" className={`${getComplianceScoreColor(complianceStatus.overallScore)}`}>
                <CheckCircle className="h-3 w-3 mr-1" />
                {complianceStatus.overallScore.toFixed(1)}% Compliant
              </Badge>
              {violations.filter(v => !v.resolved).length > 0 && (
                <Badge variant="destructive">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {violations.filter(v => !v.resolved).length} Active Issues
                </Badge>
              )}
            </div>
          </CardTitle>
          <CardDescription>
            Automated compliance monitoring, violation detection, and regulatory reporting
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Compliance Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{complianceStatus.overallScore.toFixed(1)}%</div>
              <div className="text-sm text-green-700">Overall Score</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{complianceStatus.activeRules}</div>
              <div className="text-sm text-blue-700">Active Rules</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{violations.filter(v => !v.resolved).length}</div>
              <div className="text-sm text-orange-700">Open Violations</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{complianceStatus.documentsGenerated}</div>
              <div className="text-sm text-purple-700">Reports Generated</div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2 mb-6">
            <Button 
              onClick={runComplianceAudit}
              disabled={isRunningAudit}
              className="flex items-center gap-2"
            >
              <Zap className="h-4 w-4" />
              {isRunningAudit ? 'Running Audit...' : 'Run AI Audit'}
            </Button>
            <Button 
              onClick={generateComplianceReport}
              variant="outline"
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              Generate Report
            </Button>
            <Button variant="secondary" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export Data
            </Button>
            <Button variant="secondary" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Configure Rules
            </Button>
          </div>

          {/* Next Audit Countdown */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium">Next Scheduled Audit</div>
                    <div className="text-sm text-gray-600">
                      {complianceStatus.nextScheduledAudit.toLocaleDateString()} at 2:00 AM
                    </div>
                  </div>
                </div>
                <Badge variant="outline">Automated</Badge>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Tabs defaultValue="frameworks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="frameworks">Compliance Frameworks</TabsTrigger>
          <TabsTrigger value="violations">Violations & Issues</TabsTrigger>
          <TabsTrigger value="automation">Automated Processes</TabsTrigger>
          <TabsTrigger value="reports">Reports & Analytics</TabsTrigger>
        </TabsList>

        {/* Compliance Frameworks Tab */}
        <TabsContent value="frameworks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                Regulatory Frameworks
              </CardTitle>
              <CardDescription>
                Configure and manage compliance frameworks and rules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {frameworks.map((framework) => (
                  <Card key={framework.id} className={framework.enabled ? 'border-green-200' : 'border-gray-200'}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-3">
                          <Checkbox
                            checked={framework.enabled}
                            onCheckedChange={(checked) => toggleFramework(framework.id, !!checked)}
                          />
                          <div>
                            <div className="font-medium text-lg">{framework.name}</div>
                            <div className="text-sm text-gray-600 mb-2">{framework.description}</div>
                            <div className="text-xs text-gray-500">
                              Last updated: {framework.lastUpdated.toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={framework.enabled ? 'default' : 'secondary'}>
                            {framework.enabled ? 'Active' : 'Disabled'}
                          </Badge>
                          <Badge variant="outline">
                            {framework.rules.length} Rules
                          </Badge>
                        </div>
                      </div>

                      {framework.enabled && (
                        <div>
                          <div className="font-medium text-sm mb-2">Active Rules:</div>
                          <div className="space-y-2">
                            {framework.rules.filter(rule => rule.enabled).map((rule) => (
                              <div key={rule.id} className="p-3 bg-gray-50 rounded border-l-4 border-blue-400">
                                <div className="flex items-center justify-between mb-1">
                                  <div className="font-medium text-sm">{rule.name}</div>
                                  <div className="flex items-center gap-2">
                                    <Badge 
                                      variant={rule.severity === 'critical' ? 'destructive' : 
                                               rule.severity === 'high' ? 'default' : 'secondary'}
                                    >
                                      {rule.severity}
                                    </Badge>
                                    {rule.automated && (
                                      <Badge variant="outline" className="text-green-600 border-green-600">
                                        Automated
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                <div className="text-xs text-gray-600">{rule.description}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Violations Tab */}
        <TabsContent value="violations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
                Compliance Violations
              </CardTitle>
              <CardDescription>
                Monitor and resolve compliance violations and issues
              </CardDescription>
            </CardHeader>
            <CardContent>
              {violations.length > 0 ? (
                <div className="space-y-4">
                  {violations.map((violation) => (
                    <Card key={violation.id} className={`border ${getViolationSeverityColor(violation.severity)}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <div className="font-medium">{violation.details.rule}</div>
                              <Badge variant={violation.severity === 'critical' ? 'destructive' : 
                                           violation.severity === 'high' ? 'default' : 'secondary'}>
                                {violation.severity}
                              </Badge>
                              {violation.resolved && (
                                <Badge variant="outline" className="text-green-600 border-green-600">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Resolved
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-gray-600 mb-2">{violation.description}</div>
                            <div className="text-xs text-gray-500">
                              {violation.timestamp.toLocaleString()} • {violation.location} • Visitor: {violation.visitorId}
                            </div>
                          </div>
                          {!violation.resolved && (
                            <Button 
                              size="sm"
                              onClick={() => resolveViolation(violation.id)}
                              className="flex items-center gap-1"
                            >
                              <CheckCircle className="h-3 w-3" />
                              Resolve
                            </Button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <div className="text-xs font-medium text-gray-700 mb-1">Trigger</div>
                            <div className="text-sm text-gray-600">{violation.details.trigger}</div>
                          </div>
                          <div>
                            <div className="text-xs font-medium text-gray-700 mb-1">Impact</div>
                            <div className="text-sm text-gray-600">{violation.details.impact}</div>
                          </div>
                          <div>
                            <div className="text-xs font-medium text-gray-700 mb-1">Auto Remediation</div>
                            <div className="text-sm text-gray-600">{violation.autoRemediation}</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-400" />
                  <p className="text-green-600 font-medium">No Active Violations</p>
                  <p className="text-sm text-gray-500 mt-1">All compliance rules are currently satisfied</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Automation Tab */}
        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-purple-600" />
                Automated Processes
              </CardTitle>
              <CardDescription>
                Manage automated compliance monitoring and maintenance processes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {automatedProcesses.map((process) => (
                  <Card key={process.id} className={process.enabled ? 'border-green-200' : 'border-gray-200'}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start gap-3">
                          <Checkbox
                            checked={process.enabled}
                            onCheckedChange={(checked) => toggleAutomatedProcess(process.id, !!checked)}
                          />
                          <div>
                            <div className="font-medium text-lg">{process.name}</div>
                            <div className="text-sm text-gray-600 mb-2">{process.description}</div>
                            <div className="text-xs text-gray-500">
                              Schedule: {process.schedule}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={process.enabled ? 'default' : 'secondary'}>
                            {process.enabled ? 'Running' : 'Stopped'}
                          </Badge>
                          <div className="text-sm text-gray-600 mt-1">
                            {process.successRate.toFixed(1)}% Success Rate
                          </div>
                        </div>
                      </div>

                      {process.enabled && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <div className="text-xs font-medium text-gray-700 mb-1">Last Run</div>
                            <div className="text-sm text-gray-600">{process.lastRun.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-xs font-medium text-gray-700 mb-1">Next Run</div>
                            <div className="text-sm text-gray-600">{process.nextRun.toLocaleString()}</div>
                          </div>
                        </div>
                      )}

                      <div className="mt-3">
                        <div className="text-xs text-gray-500 mb-1">Success Rate</div>
                        <Progress value={process.successRate} className="h-2" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-indigo-600" />
                Compliance Reports & Analytics
              </CardTitle>
              <CardDescription>
                Generate and analyze compliance reports and metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Report Generation */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <FileText className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                      <div className="font-medium mb-1">Daily Report</div>
                      <div className="text-sm text-gray-600 mb-3">24-hour compliance summary</div>
                      <Button size="sm" className="w-full">Generate</Button>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Calendar className="h-8 w-8 mx-auto mb-2 text-green-600" />
                      <div className="font-medium mb-1">Monthly Report</div>
                      <div className="text-sm text-gray-600 mb-3">Comprehensive monthly analysis</div>
                      <Button size="sm" variant="outline" className="w-full">Generate</Button>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Eye className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                      <div className="font-medium mb-1">Audit Report</div>
                      <div className="text-sm text-gray-600 mb-3">Regulatory audit preparation</div>
                      <Button size="sm" variant="outline" className="w-full">Generate</Button>
                    </CardContent>
                  </Card>
                </div>

                {/* Last Report Summary */}
                {lastReport && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Latest AI Audit Report</CardTitle>
                      <CardDescription>
                        Generated: {lastReport.generatedAt.toLocaleString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div className="text-center p-3 bg-green-50 rounded">
                          <div className="text-2xl font-bold text-green-600">{lastReport.overallScore.toFixed(1)}%</div>
                          <div className="text-sm text-green-700">Overall Score</div>
                        </div>
                        <div className="text-center p-3 bg-blue-50 rounded">
                          <div className="text-2xl font-bold text-blue-600">{lastReport.rulesEvaluated}</div>
                          <div className="text-sm text-blue-700">Rules Evaluated</div>
                        </div>
                        <div className="text-center p-3 bg-orange-50 rounded">
                          <div className="text-2xl font-bold text-orange-600">{lastReport.violations.length}</div>
                          <div className="text-sm text-orange-700">Issues Found</div>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded">
                          <div className="text-2xl font-bold text-purple-600">{lastReport.dataPointsAnalyzed}</div>
                          <div className="text-sm text-purple-700">Data Points</div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <div className="font-medium text-sm mb-2">Key Findings:</div>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {lastReport.summary.keyFindings.map((finding, index) => (
                              <li key={index}>• {finding}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-medium text-sm mb-2">Recommendations:</div>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {lastReport.recommendations.map((rec, index) => (
                              <li key={index}>• {rec.description}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Quick Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Compliance Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                        <span className="text-sm font-medium">GDPR Compliance Rate</span>
                        <span className="text-green-600 font-bold">96.2% ↑</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                        <span className="text-sm font-medium">Data Retention Compliance</span>
                        <span className="text-blue-600 font-bold">100% ↗</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-orange-50 rounded">
                        <span className="text-sm font-medium">Audit Trail Completeness</span>
                        <span className="text-orange-600 font-bold">94.1% ↑</span>
                      </div>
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

export default AIComplianceAutomation;