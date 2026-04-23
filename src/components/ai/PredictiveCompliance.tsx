// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Brain,
  Zap,
  Target,
  Calendar,
  DollarSign,
  FileText,
  Globe,
  Users,
  Activity,
  Bell,
  Eye,
  Gauge,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import AIService, { ComplianceAIAnalysis } from '@/lib/ai/AIService';
import { ComplianceRisk } from '@/types/ai';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/currency';

interface PredictiveComplianceProps {
  businessId: string;
  businessData: {
    structure: string;
    industry: string;
    locations: string[];
    revenue: number;
    employees: number;
  };
  className?: string;
}

export function PredictiveCompliance({ businessId, businessData, className = '' }: PredictiveComplianceProps) {
  const { t } = useLanguage();
  
  const [complianceAnalysis, setComplianceAnalysis] = useState<ComplianceAIAnalysis | null>(null);
  const [predictedIssues, setPredictedIssues] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'30d' | '90d' | '1y'>('90d');
  const [monitoringEnabled, setMonitoringEnabled] = useState(true);

  useEffect(() => {
    loadComplianceAnalysis();
  }, [businessId]);

  useEffect(() => {
    if (complianceAnalysis) {
      loadPredictedIssues();
      loadRecommendations();
    }
  }, [complianceAnalysis, selectedTimeframe]);

  const loadComplianceAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const analysis = await AIService.analyzeComplianceRisks(businessData);
      setComplianceAnalysis(analysis);
    } catch (error) {
      console.error('Failed to load compliance analysis:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadPredictedIssues = async () => {
    try {
      const issues = await AIService.predictComplianceIssues(businessId, selectedTimeframe);
      setPredictedIssues(issues);
    } catch (error) {
      console.error('Failed to load predicted issues:', error);
    }
  };

  const loadRecommendations = async () => {
    if (complianceAnalysis) {
      try {
        const recs = await AIService.generateComplianceRecommendations(complianceAnalysis);
        setRecommendations(recs);
      } catch (error) {
        console.error('Failed to load recommendations:', error);
      }
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'critical': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'high': return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'medium': return <Eye className="w-5 h-5 text-yellow-600" />;
      case 'low': return <CheckCircle className="w-5 h-5 text-green-600" />;
      default: return <Minus className="w-5 h-5 text-gray-600" />;
    }
  };

  const getTrendIcon = (probability: number) => {
    if (probability > 70) return <ArrowUp className="w-4 h-4 text-red-500" />;
    if (probability < 30) return <ArrowDown className="w-4 h-4 text-green-500" />;
    return <Minus className="w-4 h-4 text-yellow-500" />;
  };

  if (isAnalyzing || !complianceAnalysis) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Analyzing compliance risks with AI...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-7xl space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="w-8 h-8 text-primary" />
            Predictive Compliance AI
          </h1>
          <p className="text-muted-foreground mt-1">
            AI-powered compliance monitoring and risk prediction
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={monitoringEnabled ? "default" : "secondary"} className="flex items-center gap-1">
            <Activity className="w-3 h-3" />
            {monitoringEnabled ? 'Monitoring Active' : 'Monitoring Paused'}
          </Badge>
          <Button 
            variant="outline"
            onClick={() => setMonitoringEnabled(!monitoringEnabled)}
          >
            {monitoringEnabled ? 'Pause' : 'Resume'} Monitoring
          </Button>
        </div>
      </div>

      {/* Risk Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-2 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Gauge className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{complianceAnalysis.riskScore}/100</p>
                <p className="text-sm text-muted-foreground">Risk Score</p>
              </div>
            </div>
            <Progress 
              value={complianceAnalysis.riskScore} 
              className="mt-3"
              // className={`mt-3 ${complianceAnalysis.riskScore > 70 ? '[&>div]:bg-red-500' : complianceAnalysis.riskScore > 40 ? '[&>div]:bg-yellow-500' : '[&>div]:bg-green-500'}`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{complianceAnalysis.risks.length}</p>
                <p className="text-sm text-muted-foreground">Active Risks</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{complianceAnalysis.upcomingDeadlines.length}</p>
                <p className="text-sm text-muted-foreground">Upcoming Deadlines</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatPrice(complianceAnalysis.optimization.costReduction, 'USD')}</p>
                <p className="text-sm text-muted-foreground">Potential Savings</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="risks" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="risks">Risk Analysis</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="deadlines">Deadlines</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
        </TabsList>

        {/* Risk Analysis Tab */}
        <TabsContent value="risks" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Risk Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {complianceAnalysis.risks.map((risk, index) => (
                    <div key={index} className={`p-4 rounded-lg border-2 ${getRiskColor(risk.impact)}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getRiskIcon(risk.impact)}
                          <h4 className="font-semibold">{risk.category.replace('_', ' ').toUpperCase()}</h4>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {risk.likelihood}% likely
                        </Badge>
                      </div>
                      <p className="text-sm mb-3">{risk.description}</p>
                      <div className="space-y-1">
                        <p className="text-xs font-medium">Recommended Actions:</p>
                        {risk.recommendedActions.map((action, actionIndex) => (
                          <div key={actionIndex} className="flex items-center gap-2 text-xs">
                            <CheckCircle className="w-3 h-3" />
                            <span>{action}</span>
                          </div>
                        ))}
                      </div>
                      {risk.deadline && (
                        <div className="mt-2 pt-2 border-t border-current/20">
                          <p className="text-xs font-medium">
                            Deadline: {new Date(risk.deadline).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* AI Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle>AI Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {recommendations.map((rec, index) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-sm">{rec.action}</h4>
                          <Badge variant="outline" className="text-xs">
                            Priority {rec.priority}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">{rec.impact}</p>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Effort: {rec.effort}</span>
                          <span className="font-medium">{formatPrice(rec.estimatedCost, 'USD')}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs mt-1">
                          <span className="text-muted-foreground">Timeframe: {rec.timeframe}</span>
                          {rec.automatable && (
                            <Badge className="bg-green-500 text-white text-xs">
                              <Zap className="w-2 h-2 mr-1" />
                              Automatable
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Predictions Tab */}
        <TabsContent value="predictions" className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Compliance Issue Predictions</h2>
            <div className="flex gap-2">
              {(['30d', '90d', '1y'] as const).map((timeframe) => (
                <Button
                  key={timeframe}
                  variant={selectedTimeframe === timeframe ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedTimeframe(timeframe)}
                >
                  {timeframe === '30d' ? '30 Days' : timeframe === '90d' ? '90 Days' : '1 Year'}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Predicted Issues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {predictedIssues.map((issue, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getTrendIcon(issue.probability)}
                          <h4 className="font-medium">{issue.issue}</h4>
                        </div>
                        <div className="text-right">
                          <Badge className={getRiskColor(issue.impact).split(' ')[0]} variant="outline">
                            {issue.probability}% likely
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Impact Level:</span>
                          <Badge variant="outline" className={getRiskColor(issue.impact)}>
                            {issue.impact}
                          </Badge>
                        </div>
                        
                        {issue.deadline && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Potential Deadline:</span>
                            <span className="font-medium">
                              {new Date(issue.deadline).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        
                        {issue.estimatedCost && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Estimated Cost:</span>
                            <span className="font-medium text-red-600">
                              {formatPrice(issue.estimatedCost, 'USD')}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs font-medium mb-1">Preventive Actions:</p>
                        <div className="space-y-1">
                          {issue.preventiveActions.map((action: string, actionIndex: number) => (
                            <div key={actionIndex} className="flex items-center gap-2 text-xs">
                              <Target className="w-3 h-3 text-blue-500" />
                              <span>{action}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Prevention Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="h-64 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                    <div className="text-center">
                      <BarChart3 className="w-8 h-8 mx-auto mb-2" />
                      <p>Prevention timeline visualization</p>
                      <p className="text-sm">Enhanced with advanced AI analytics</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Deadlines Tab */}
        <TabsContent value="deadlines" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Compliance Deadlines</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complianceAnalysis.upcomingDeadlines.map((deadline, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-yellow-100 rounded-lg">
                        <Calendar className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">{deadline.requirement}</h4>
                        <p className="text-sm text-muted-foreground">{deadline.jurisdiction}</p>
                        <p className="text-xs text-red-600">{deadline.penalty}</p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold">
                        {new Date(deadline.dueDate).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {Math.ceil((new Date(deadline.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Optimization Tab */}
        <TabsContent value="optimization" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <p className="text-2xl font-bold text-green-600">
                  {formatPrice(complianceAnalysis.optimization.costReduction, 'USD')}
                </p>
                <p className="text-sm text-muted-foreground">Annual Cost Reduction</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <Clock className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <p className="text-2xl font-bold text-blue-600">
                  {complianceAnalysis.optimization.timeOptimization}%
                </p>
                <p className="text-sm text-muted-foreground">Time Optimization</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <Zap className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <p className="text-2xl font-bold text-purple-600">
                  {complianceAnalysis.optimization.automationOpportunities.length}
                </p>
                <p className="text-sm text-muted-foreground">Automation Opportunities</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Automation Opportunities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {complianceAnalysis.optimization.automationOpportunities.map((opportunity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Zap className="w-5 h-5 text-primary" />
                      <span>{opportunity}</span>
                    </div>
                    <Button size="sm" variant="outline">
                      Automate
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default PredictiveCompliance;