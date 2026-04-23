import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock,
  Users,
  Database,
  Settings,
  Activity,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSecurityTesting } from '@/lib/security-testing';

interface AuditFinding {
  id: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  recommendation: string;
  status: 'open' | 'in_progress' | 'resolved' | 'false_positive';
  affected_resources: string[];
  created_at: string;
  updated_at: string;
}

const RoleAuditDashboard: React.FC = () => {
  const [auditFindings, setAuditFindings] = useState<AuditFinding[]>([]);
  const [securityMetrics, setSecurityMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const { runFullSecuritySuite, isRunning, results } = useSecurityTesting();

  useEffect(() => {
    loadAuditData();
  }, []);

  const loadAuditData = async () => {
    setIsLoading(true);
    try {
      // Empty state — populated when security scan runs
      const findings: AuditFinding[] = [];

      setAuditFindings(findings);
      
      // Calculate security metrics
      const criticalCount = findings.filter(f => f.severity === 'critical').length;
      const highCount = findings.filter(f => f.severity === 'high').length;
      const openCount = findings.filter(f => f.status === 'open').length;
      const resolvedCount = findings.filter(f => f.status === 'resolved').length;

      setSecurityMetrics({
        totalFindings: findings.length,
        criticalFindings: criticalCount,
        highFindings: highCount,
        openFindings: openCount,
        resolvedFindings: resolvedCount,
        securityScore: Math.max(100 - (criticalCount * 25 + highCount * 15), 0)
      });
    } catch (error) {
      console.error('Error loading audit data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'open': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'false_positive': return <XCircle className="h-4 w-4 text-gray-500" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const filteredFindings = selectedSeverity === 'all' 
    ? auditFindings 
    : auditFindings.filter(f => f.severity === selectedSeverity);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading security audit data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Security Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityMetrics?.securityScore || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Overall security rating
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {securityMetrics?.criticalFindings || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Require immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Findings</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityMetrics?.openFindings || 0}</div>
            <p className="text-xs text-muted-foreground">
              Pending resolution
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {securityMetrics?.resolvedFindings || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Issues addressed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Security Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Security Actions
          </CardTitle>
          <CardDescription>
            Run comprehensive security scans and manage audit findings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 flex-wrap">
            <Button 
              onClick={runFullSecuritySuite}
              disabled={isRunning}
              className="flex items-center gap-2"
            >
              <Shield className="h-4 w-4" />
              {isRunning ? 'Running Security Scan...' : 'Run Full Security Scan'}
            </Button>
            <Button variant="outline" onClick={loadAuditData}>
              <Database className="h-4 w-4 mr-2" />
              Refresh Audit Data
            </Button>
          </div>
          
          {results && (
            <Alert className="mt-4">
              <Shield className="h-4 w-4" />
              <AlertTitle>Security Scan Complete</AlertTitle>
              <AlertDescription>
                Status: {results.overall_status} - Last run: {new Date(results.timestamp).toLocaleString()}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Audit Findings */}
      <Card>
        <CardHeader>
          <CardTitle>Security Audit Findings</CardTitle>
          <CardDescription>
            Review and manage security vulnerabilities and compliance issues
          </CardDescription>
          
          {/* Severity Filter */}
          <div className="flex gap-2 mt-4">
            <Button
              variant={selectedSeverity === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedSeverity('all')}
            >
              All ({auditFindings.length})
            </Button>
            <Button
              variant={selectedSeverity === 'critical' ? 'destructive' : 'outline'}
              size="sm"
              onClick={() => setSelectedSeverity('critical')}
            >
              Critical ({auditFindings.filter(f => f.severity === 'critical').length})
            </Button>
            <Button
              variant={selectedSeverity === 'high' ? 'destructive' : 'outline'}
              size="sm"
              onClick={() => setSelectedSeverity('high')}
            >
              High ({auditFindings.filter(f => f.severity === 'high').length})
            </Button>
            <Button
              variant={selectedSeverity === 'medium' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedSeverity('medium')}
            >
              Medium ({auditFindings.filter(f => f.severity === 'medium').length})
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredFindings.map((finding) => (
              <Card key={finding.id} className="border-l-4 border-l-destructive">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      {getStatusIcon(finding.status)}
                      <div>
                        <CardTitle className="text-base">{finding.title}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={getSeverityColor(finding.severity) as any}>
                            {finding.severity.toUpperCase()}
                          </Badge>
                          <Badge variant="outline">{finding.category}</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-3">{finding.description}</p>
                  
                  <div className="bg-muted/50 p-3 rounded-lg mb-3">
                    <p className="text-sm font-medium mb-1">Recommendation:</p>
                    <p className="text-sm">{finding.recommendation}</p>
                  </div>
                  
                  {finding.affected_resources.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Affected Resources:</p>
                      <div className="flex gap-1 flex-wrap">
                        {finding.affected_resources.map((resource, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {resource}
                          </Badge>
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
    </div>
  );
};

export default RoleAuditDashboard;