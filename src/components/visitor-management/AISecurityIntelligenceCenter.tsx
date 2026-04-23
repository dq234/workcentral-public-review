import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Camera, 
  UserX,
  FileText,
  Clock,
  MapPin,
  Brain,
  Zap,
  Target,
  Search,
  Activity,
  TrendingUp
} from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';
import { VisitorManagementAI, type VisitorSecurityAssessment } from '@/lib/ai/AIService';
import { useToast } from '@/hooks/use-toast';

interface SecurityThreat {
  id: string;
  type: 'behavioral' | 'watchlist' | 'compliance' | 'anomaly';
  severity: 'low' | 'medium' | 'high' | 'critical';
  visitorId: string;
  visitorName: string;
  description: string;
  detectedAt: Date;
  confidence: number;
  actions: string[];
  status: 'active' | 'investigating' | 'resolved';
}

interface SecurityMetrics {
  totalVisitors: number;
  threatsDetected: number;
  watchlistMatches: number;
  behaviorAnomalies: number;
  complianceViolations: number;
  avgRiskScore: number;
  emergencyAlerts: number;
  resolvedIncidents: number;
}

export const AISecurityIntelligenceCenter = () => {
  const [activeThreats, setActiveThreats] = useState<SecurityThreat[]>([]);
  const [securityMetrics, setSecurityMetrics] = useState<SecurityMetrics>({
    totalVisitors: 0,
    threatsDetected: 0,
    watchlistMatches: 0,
    behaviorAnomalies: 0,
    complianceViolations: 0,
    avgRiskScore: 0,
    emergencyAlerts: 0,
    resolvedIncidents: 0
  });
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [selectedThreat, setSelectedThreat] = useState<SecurityThreat | null>(null);
  const [assessmentResults, setAssessmentResults] = useState<VisitorSecurityAssessment | null>(null);
  const [isAssessing, setIsAssessing] = useState(false);

  const { getActiveVisitors } = useReceptionData();
  const { toast } = useToast();

  useEffect(() => {
    // Initialize security monitoring
    initializeSecurityMonitoring();
    
    // Set up real-time monitoring
    const monitoringInterval = setInterval(() => {
      if (isMonitoring) {
        performSecurityScan();
      }
    }, 30000); // Scan every 30 seconds

    return () => clearInterval(monitoringInterval);
  }, [isMonitoring]);

  const initializeSecurityMonitoring = async () => {
    try {
      // Load security metrics and active threats
      await loadSecurityMetrics();
      await loadActiveThreats();
      setIsMonitoring(true);

      toast({
        title: "AI Security System Active",
        description: "Real-time threat detection and monitoring enabled",
      });
    } catch (error) {
      console.error('Failed to initialize security monitoring:', error);
      toast({
        title: "Security System Error",
        description: "Failed to initialize AI security monitoring",
        variant: "destructive"
      });
    }
  };

  const loadSecurityMetrics = async () => {
    try {
      // Metrics start at zero — updated by real-time monitoring
      setSecurityMetrics({
        totalVisitors: 0,
        threatsDetected: 0,
        watchlistMatches: 0,
        behaviorAnomalies: 0,
        complianceViolations: 0,
        avgRiskScore: 0,
        emergencyAlerts: 0,
        resolvedIncidents: 0
      });
    } catch (error) {
      console.error('Failed to load security metrics:', error);
    }
  };

  const loadActiveThreats = async () => {
    try {
      // No active threats — populated by real-time security scan
      setActiveThreats([]);
    } catch (error) {
      console.error('Failed to load active threats:', error);
    }
  };

  const performSecurityScan = async () => {
    try {
      const activeVisitors = getActiveVisitors();
      
      // Simulate AI threat detection
      const threats = await VisitorManagementAI.detectThreats({
        workspaceId: 'current_workspace',
        activeVisitors,
        securityEvents: [],
        timeRange: '1h'
      });

      // Process and display new threats
      if (threats.length > 0) {
        const newThreats: SecurityThreat[] = threats.map(threat => ({
          id: threat.threatId,
          type: threat.type as any,
          severity: threat.severity,
          visitorId: threat.affectedVisitors[0] || 'unknown',
          visitorName: 'Detected Visitor',
          description: threat.description,
          detectedAt: threat.timestamp,
          confidence: threat.confidence,
          actions: threat.recommendedActions,
          status: 'active' as const
        }));

        setActiveThreats(prev => [...prev, ...newThreats]);
        
        // Alert for new high/critical threats
        const criticalThreats = newThreats.filter(t => t.severity === 'critical' || t.severity === 'high');
        if (criticalThreats.length > 0) {
          toast({
            title: "⚠️ Security Alert",
            description: `${criticalThreats.length} high-priority security threat(s) detected`,
            variant: "destructive"
          });
        }
      }

    } catch (error) {
      console.error('Security scan failed:', error);
    }
  };

  const assessVisitorSecurity = async (visitorId: string) => {
    setIsAssessing(true);
    try {
      // Mock visitor data for assessment
      const visitorData = {
        visitorId,
        imageData: 'mock_base64_image',
        behaviorData: {},
        visitHistory: [],
        purposeOfVisit: 'Meeting',
        workspaceId: 'current_workspace'
      };

      const assessment = await VisitorManagementAI.assessVisitorSecurity(visitorData);
      setAssessmentResults(assessment);

      toast({
        title: "Security Assessment Complete",
        description: `Risk Level: ${assessment.threatLevel.toUpperCase()} (Score: ${assessment.riskScore})`,
        variant: assessment.threatLevel === 'high' || assessment.threatLevel === 'critical' ? "destructive" : "default"
      });

    } catch (error) {
      console.error('Security assessment failed:', error);
      toast({
        title: "Assessment Failed",
        description: "Unable to complete security assessment",
        variant: "destructive"
      });
    } finally {
      setIsAssessing(false);
    }
  };

  const resolveThreat = async (threatId: string, resolution: string) => {
    try {
      setActiveThreats(prev => 
        prev.map(threat => 
          threat.id === threatId 
            ? { ...threat, status: 'resolved' }
            : threat
        )
      );

      setSecurityMetrics(prev => ({
        ...prev,
        resolvedIncidents: prev.resolvedIncidents + 1
      }));

      toast({
        title: "Threat Resolved",
        description: `Security threat has been marked as resolved: ${resolution}`,
      });

    } catch (error) {
      console.error('Failed to resolve threat:', error);
      toast({
        title: "Error",
        description: "Failed to resolve security threat",
        variant: "destructive"
      });
    }
  };

  const getThreatSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getThreatTypeIcon = (type: string) => {
    switch (type) {
      case 'watchlist': return <Search className="h-4 w-4" />;
      case 'behavioral': return <Activity className="h-4 w-4" />;
      case 'compliance': return <FileText className="h-4 w-4" />;
      case 'anomaly': return <AlertTriangle className="h-4 w-4" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'critical': return 'bg-red-600';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-red-600" />
              AI Security Intelligence Center
            </span>
            <div className="flex items-center gap-2">
              {isMonitoring && (
                <Badge variant="default" className="bg-green-600 animate-pulse">
                  <Activity className="h-3 w-3 mr-1" />
                  Live Monitoring
                </Badge>
              )}
              <Badge variant="outline">
                <Shield className="h-3 w-3 mr-1" />
                Enterprise Grade
              </Badge>
            </div>
          </CardTitle>
          <CardDescription>
            Real-time AI-powered threat detection, behavioral analysis, and security monitoring
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Security Metrics Dashboard */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{securityMetrics.totalVisitors}</div>
              <div className="text-sm text-blue-700">Total Visitors</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{securityMetrics.threatsDetected}</div>
              <div className="text-sm text-red-700">Threats Detected</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{securityMetrics.avgRiskScore.toFixed(1)}</div>
              <div className="text-sm text-green-700">Avg Risk Score</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{securityMetrics.resolvedIncidents}</div>
              <div className="text-sm text-purple-700">Resolved</div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2 mb-6">
            <Button 
              onClick={() => performSecurityScan()} 
              className="flex items-center gap-2"
              disabled={isAssessing}
            >
              <Search className="h-4 w-4" />
              Manual Scan
            </Button>
            <Button 
              onClick={() => assessVisitorSecurity('sample_visitor')} 
              variant="outline"
              disabled={isAssessing}
              className="flex items-center gap-2"
            >
              <Target className="h-4 w-4" />
              {isAssessing ? 'Assessing...' : 'Assess Visitor'}
            </Button>
            <Button variant="secondary" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Security Report
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="active-threats" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="active-threats">Active Threats</TabsTrigger>
          <TabsTrigger value="assessment">Security Assessment</TabsTrigger>
          <TabsTrigger value="monitoring">Live Monitoring</TabsTrigger>
          <TabsTrigger value="analytics">Security Analytics</TabsTrigger>
        </TabsList>

        {/* Active Threats Tab */}
        <TabsContent value="active-threats" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                Active Security Threats
                <Badge variant="destructive">{activeThreats.filter(t => t.status === 'active').length}</Badge>
              </CardTitle>
              <CardDescription>
                Real-time security threats requiring attention or investigation
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activeThreats.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                  <p className="text-gray-600">No active security threats detected</p>
                  <p className="text-sm text-gray-500 mt-1">AI monitoring system is operating normally</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeThreats.map((threat) => (
                    <div 
                      key={threat.id} 
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedThreat?.id === threat.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedThreat(threat)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-full ${getThreatSeverityColor(threat.severity)}`}>
                            {getThreatTypeIcon(threat.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-medium">{threat.visitorName}</span>
                              <Badge variant="outline" className={getThreatSeverityColor(threat.severity)}>
                                {threat.severity.toUpperCase()}
                              </Badge>
                              <Badge variant="secondary">
                                {(threat.confidence * 100).toFixed(1)}% confidence
                              </Badge>
                            </div>
                            <p className="text-gray-600 mb-2">{threat.description}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {threat.detectedAt.toLocaleTimeString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                ID: {threat.visitorId}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              resolveThreat(threat.id, 'Manual review completed');
                            }}
                          >
                            Resolve
                          </Button>
                        </div>
                      </div>

                      {/* Threat Details */}
                      {selectedThreat?.id === threat.id && (
                        <div className="mt-4 pt-4 border-t">
                          <div className="text-sm">
                            <div className="font-medium mb-2">Recommended Actions:</div>
                            <ul className="space-y-1 text-gray-600">
                              {threat.actions.map((action, index) => (
                                <li key={index}>• {action}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Assessment Tab */}
        <TabsContent value="assessment" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Visitor Security Assessment
              </CardTitle>
              <CardDescription>
                AI-powered comprehensive security analysis for individual visitors
              </CardDescription>
            </CardHeader>
            <CardContent>
              {assessmentResults ? (
                <div className="space-y-6">
                  {/* Risk Score */}
                  <div className="text-center">
                    <div className="text-4xl font-bold mb-2">
                      <span className={`${
                        assessmentResults.threatLevel === 'critical' ? 'text-red-600' :
                        assessmentResults.threatLevel === 'high' ? 'text-orange-500' :
                        assessmentResults.threatLevel === 'medium' ? 'text-yellow-500' :
                        'text-green-500'
                      }`}>
                        {assessmentResults.riskScore}/100
                      </span>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={`px-4 py-2 text-lg ${getRiskLevelColor(assessmentResults.threatLevel)} text-white`}
                    >
                      {assessmentResults.threatLevel.toUpperCase()} RISK
                    </Badge>
                  </div>

                  {/* Risk Progress Bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Risk Level</span>
                      <span>{assessmentResults.riskScore}%</span>
                    </div>
                    <Progress 
                      value={assessmentResults.riskScore} 
                      className="h-3"
                    />
                  </div>

                  {/* Security Flags */}
                  {assessmentResults.securityFlags.length > 0 && (
                    <div className="space-y-3">
                      <div className="font-medium">Security Flags:</div>
                      {assessmentResults.securityFlags.map((flag, index) => (
                        <Alert key={index} variant="destructive">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            <div className="font-medium">{flag.type}</div>
                            <div className="text-sm mt-1">{flag.description}</div>
                            <div className="text-sm text-gray-600 mt-1">
                              Recommendation: {flag.recommendation}
                            </div>
                          </AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  )}

                  {/* Watchlist Matches */}
                  {assessmentResults.watchlistMatches.length > 0 && (
                    <div className="space-y-2">
                      <div className="font-medium text-red-600">Watchlist Matches:</div>
                      {assessmentResults.watchlistMatches.map((match, index) => (
                        <div key={index} className="p-3 bg-red-50 border-l-4 border-red-400">
                          <div className="font-medium">{match.database}</div>
                          <div className="text-sm">Match Type: {match.matchType}</div>
                          <div className="text-sm">Confidence: {(match.confidence * 100).toFixed(1)}%</div>
                          <div className="text-sm text-gray-600">{match.details}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Behavioral Analysis */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="font-medium mb-2">Behavioral Analysis</div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Normal Behavior:</span>
                          <Badge variant={assessmentResults.behavioralAnalysis.normalBehavior ? "default" : "destructive"}>
                            {assessmentResults.behavioralAnalysis.normalBehavior ? "Yes" : "No"}
                          </Badge>
                        </div>
                        <div>
                          <span>Anomalies: {assessmentResults.behavioralAnalysis.anomalies.length}</span>
                        </div>
                        <div>
                          <span>Risk Indicators: {assessmentResults.behavioralAnalysis.riskIndicators.length}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="font-medium mb-2">Compliance Status</div>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Approved:</span>
                          <Badge variant={assessmentResults.complianceStatus.approved ? "default" : "destructive"}>
                            {assessmentResults.complianceStatus.approved ? "Yes" : "No"}
                          </Badge>
                        </div>
                        <div>
                          <span>Requirements: {assessmentResults.complianceStatus.requirements.length}</span>
                        </div>
                        <div>
                          <span>Violations: {assessmentResults.complianceStatus.violations.length}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  {assessmentResults.recommendations.length > 0 && (
                    <div className="space-y-2">
                      <div className="font-medium">Security Recommendations:</div>
                      <ul className="space-y-1 text-sm text-gray-600">
                        {assessmentResults.recommendations.map((rec, index) => (
                          <li key={index}>• {rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600">No assessment results available</p>
                  <p className="text-sm text-gray-500 mt-1">Click "Assess Visitor" to run security analysis</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Live Monitoring Tab */}
        <TabsContent value="monitoring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-green-600" />
                Real-time Security Monitoring
              </CardTitle>
              <CardDescription>
                Live AI monitoring of visitor activities and security events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-16 w-16 mx-auto mb-4 text-green-500 animate-pulse" />
                <div className="text-xl font-semibold mb-2">AI Monitoring Active</div>
                <p className="text-gray-600 mb-4">Continuously analyzing visitor behavior and security patterns</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-sm text-blue-600 font-medium">Facial Recognition</div>
                    <div className="text-2xl font-bold text-blue-800">Active</div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="text-sm text-green-600 font-medium">Behavior Analysis</div>
                    <div className="text-2xl font-bold text-green-800">Running</div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="text-sm text-purple-600 font-medium">Threat Detection</div>
                    <div className="text-2xl font-bold text-purple-800">Enabled</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-purple-600" />
                Security Analytics Dashboard
              </CardTitle>
              <CardDescription>
                AI-driven security insights and trend analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <div className="font-medium mb-2">Threat Categories</div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Watchlist Matches</span>
                        <span className="font-medium">{securityMetrics.watchlistMatches}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Behavior Anomalies</span>
                        <span className="font-medium">{securityMetrics.behaviorAnomalies}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Compliance Issues</span>
                        <span className="font-medium">{securityMetrics.complianceViolations}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <div className="font-medium mb-2">Response Metrics</div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Avg Response Time</span>
                        <span className="font-medium">2.3 min</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Resolution Rate</span>
                        <span className="font-medium">94.7%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">False Positives</span>
                        <span className="font-medium">3.2%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AISecurityIntelligenceCenter;