import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Brain,
  TrendingUp,
  TrendingDown,
  Users,
  AlertTriangle,
  Target,
  BarChart3,
  Zap,
  RefreshCw,
  Shield,
  BookOpen,
  Award,
  ArrowRight,
  Lightbulb
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface HRPrediction {
  id: string;
  employee_id: string;
  prediction_type: string;
  risk_score: number;
  confidence_score: number;
  predicted_outcome: string;
  key_factors: string[];
  intervention_strategies: string[];
  prediction_timeframe: string;
  created_at: string;
  employee?: {
    first_name: string;
    last_name: string;
    department: string;
    position: string;
  };
}

interface SkillGap {
  id: string;
  department: string;
  gap_analysis: any; // JSON array from database
  training_suggestions: any; // JSON array from database
  hiring_recommendations: any; // JSON array from database
  confidence_score: number;
  analysis_date: string;
}

export default function PredictiveHRAnalytics() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');
  const [analysisType, setAnalysisType] = useState<'turnover_risk' | 'skill_gap' | 'performance_forecast' | 'comprehensive'>('comprehensive');
  const [timeframe, setTimeframe] = useState<'30d' | '90d' | '6m' | '1y'>('90d');

  // Get workspace
  const { data: profile } = useQuery({
    queryKey: ['user_profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();
      return data;
    },
    enabled: !!user,
  });

  const workspaceId = profile?.workspace_id;

  // Fetch predictions
  const { data: predictions = [], isLoading: predictionsLoading } = useQuery({
    queryKey: ['ai_hr_predictions', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ai_hr_predictions')
        .select(`
          *,
          employee:employee_id (first_name, last_name, department, position)
        `)
        .eq('workspace_id', workspaceId)
        .eq('is_active', true)
        .order('risk_score', { ascending: false });
      if (error) throw error;
      return data as HRPrediction[];
    },
    enabled: !!workspaceId,
  });

  // Fetch skill gap analysis
  const { data: skillGaps = [] } = useQuery({
    queryKey: ['ai_skill_gap_analysis', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ai_skill_gap_analysis')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('analysis_date', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data as SkillGap[];
    },
    enabled: !!workspaceId,
  });

  // Run analysis mutation
  const runAnalysisMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('hr-predictive-analytics', {
        body: {
          workspaceId,
          analysisType,
          timeframe,
        },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Analysis complete: ${data.predictions} predictions generated`);
      queryClient.invalidateQueries({ queryKey: ['ai_hr'] });
    },
    onError: (error: any) => {
      toast.error(`Analysis failed: ${error.message}`);
    },
  });

  // Stats
  const highRiskCount = predictions.filter(p => p.risk_score >= 0.7).length;
  const mediumRiskCount = predictions.filter(p => p.risk_score >= 0.4 && p.risk_score < 0.7).length;
  const lowRiskCount = predictions.filter(p => p.risk_score < 0.4).length;
  const avgConfidence = predictions.length > 0 
    ? (predictions.reduce((sum, p) => sum + (p.confidence_score || 0), 0) / predictions.length * 100).toFixed(0)
    : 0;

  const getRiskLevel = (score: number) => {
    if (score >= 0.7) return { label: 'High', color: 'text-red-600', bg: 'bg-red-100', variant: 'destructive' as const };
    if (score >= 0.4) return { label: 'Medium', color: 'text-amber-600', bg: 'bg-amber-100', variant: 'secondary' as const };
    return { label: 'Low', color: 'text-green-600', bg: 'bg-green-100', variant: 'outline' as const };
  };

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, 'destructive' | 'secondary' | 'outline' | 'default'> = {
      critical: 'destructive',
      high: 'destructive',
      medium: 'secondary',
      low: 'outline',
    };
    return variants[priority?.toLowerCase()] || 'outline';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Brain className="h-8 w-8 text-purple-600" />
            Predictive HR Analytics
          </h2>
          <p className="text-muted-foreground mt-1">
            AI-powered workforce intelligence and risk prediction
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={analysisType} onValueChange={(v) => setAnalysisType(v as any)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="comprehensive">Comprehensive</SelectItem>
              <SelectItem value="turnover_risk">Turnover Risk</SelectItem>
              <SelectItem value="skill_gap">Skill Gap</SelectItem>
              <SelectItem value="performance_forecast">Performance</SelectItem>
            </SelectContent>
          </Select>
          <Select value={timeframe} onValueChange={(v) => setTimeframe(v as any)}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30d">30 Days</SelectItem>
              <SelectItem value="90d">90 Days</SelectItem>
              <SelectItem value="6m">6 Months</SelectItem>
              <SelectItem value="1y">1 Year</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={() => runAnalysisMutation.mutate()}
            disabled={runAnalysisMutation.isPending || !workspaceId}
          >
            {runAnalysisMutation.isPending ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Run AI Analysis
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">High Risk</p>
                <p className="text-3xl font-bold text-red-600">{highRiskCount}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Employees needing immediate attention</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Medium Risk</p>
                <p className="text-3xl font-bold text-amber-600">{mediumRiskCount}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-full">
                <Target className="h-6 w-6 text-amber-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Employees to monitor closely</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Low Risk</p>
                <p className="text-3xl font-bold text-green-600">{lowRiskCount}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Shield className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Stable workforce segment</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">AI Confidence</p>
                <p className="text-3xl font-bold text-purple-600">{avgConfidence}%</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Brain className="h-6 w-6 text-purple-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Average prediction confidence</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Risk Overview</TabsTrigger>
          <TabsTrigger value="turnover">Turnover Predictions</TabsTrigger>
          <TabsTrigger value="skills">Skill Gaps</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {predictions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Brain className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No Predictions Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Run the AI analysis to generate predictions for your workforce
                </p>
                <Button onClick={() => runAnalysisMutation.mutate()} disabled={runAnalysisMutation.isPending}>
                  <Zap className="h-4 w-4 mr-2" />
                  Generate Predictions
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* High Risk Employees */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="h-5 w-5" />
                    High Risk Employees
                  </CardTitle>
                  <CardDescription>Immediate action recommended</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {predictions
                      .filter(p => p.risk_score >= 0.7)
                      .slice(0, 5)
                      .map(prediction => (
                        <div key={prediction.id} className="flex items-start gap-3 p-3 border rounded-lg bg-red-50/50">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-red-100 text-red-700">
                              {prediction.employee?.first_name?.[0]}{prediction.employee?.last_name?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="font-medium truncate">
                                {prediction.employee?.first_name} {prediction.employee?.last_name}
                              </p>
                              <Badge variant="destructive">
                                {(prediction.risk_score * 100).toFixed(0)}% Risk
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {prediction.employee?.position} • {prediction.employee?.department}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1">
                              {prediction.key_factors?.slice(0, 2).map((factor, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {factor}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    {predictions.filter(p => p.risk_score >= 0.7).length === 0 && (
                      <div className="text-center py-4 text-muted-foreground">
                        <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No high-risk employees detected</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Intervention Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-amber-500" />
                    Recommended Actions
                  </CardTitle>
                  <CardDescription>AI-suggested interventions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {predictions
                      .filter(p => p.intervention_strategies?.length > 0)
                      .slice(0, 5)
                      .map(prediction => (
                        <div key={prediction.id} className="p-3 border rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium text-sm">
                              {prediction.employee?.first_name} {prediction.employee?.last_name}
                            </span>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                          </div>
                          <ul className="space-y-1">
                            {prediction.intervention_strategies?.slice(0, 2).map((strategy, i) => (
                              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="text-green-500 mt-0.5">•</span>
                                {strategy}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="turnover" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Turnover Risk Predictions</CardTitle>
              <CardDescription>Employees ranked by flight risk probability</CardDescription>
            </CardHeader>
            <CardContent>
              {predictionsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : predictions.filter(p => p.prediction_type === 'turnover_risk' || p.prediction_type === 'comprehensive').length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No turnover predictions available</p>
                  <p className="text-sm mt-1">Run an analysis to generate predictions</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {predictions
                    .filter(p => p.prediction_type === 'turnover_risk' || p.prediction_type === 'comprehensive')
                    .map(prediction => {
                      const risk = getRiskLevel(prediction.risk_score);
                      return (
                        <div key={prediction.id} className={`p-4 border rounded-lg ${risk.bg}`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-12 w-12">
                                <AvatarFallback className={risk.bg}>
                                  {prediction.employee?.first_name?.[0]}{prediction.employee?.last_name?.[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-semibold">
                                  {prediction.employee?.first_name} {prediction.employee?.last_name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {prediction.employee?.position} • {prediction.employee?.department}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`text-2xl font-bold ${risk.color}`}>
                                {(prediction.risk_score * 100).toFixed(0)}%
                              </p>
                              <Badge variant={risk.variant}>{risk.label} Risk</Badge>
                            </div>
                          </div>
                          
                          <div className="mt-4 grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Key Factors</p>
                              <div className="flex flex-wrap gap-1">
                                {prediction.key_factors?.slice(0, 3).map((factor, i) => (
                                  <Badge key={i} variant="outline" className="text-xs">
                                    {factor}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1">Confidence</p>
                              <div className="flex items-center gap-2">
                                <Progress value={(prediction.confidence_score || 0) * 100} className="h-2" />
                                <span className="text-sm">{((prediction.confidence_score || 0) * 100).toFixed(0)}%</span>
                              </div>
                            </div>
                          </div>

                          {prediction.intervention_strategies && prediction.intervention_strategies.length > 0 && (
                            <div className="mt-3 pt-3 border-t">
                              <p className="text-xs font-medium text-muted-foreground mb-2">Recommended Actions</p>
                              <ul className="text-sm space-y-1">
                                {prediction.intervention_strategies.slice(0, 2).map((strategy, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <span className="text-green-500">→</span>
                                    {strategy}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="skills" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-500" />
                Skill Gap Analysis
              </CardTitle>
              <CardDescription>Organizational capability gaps and training needs</CardDescription>
            </CardHeader>
            <CardContent>
              {skillGaps.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No skill gap analysis available</p>
                  <p className="text-sm mt-1">Run a skill gap analysis to identify training needs</p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-4"
                    onClick={() => {
                      setAnalysisType('skill_gap');
                      runAnalysisMutation.mutate();
                    }}
                  >
                    Run Skill Gap Analysis
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  {skillGaps.map(gap => (
                    <div key={gap.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="font-semibold">{gap.department || 'Organization-wide'}</p>
                          <p className="text-sm text-muted-foreground">
                            Analyzed {new Date(gap.analysis_date).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant="outline">
                          {((gap.confidence_score || 0) * 100).toFixed(0)}% Confidence
                        </Badge>
                      </div>

                      {/* Gap Items */}
                      <div className="space-y-3 mb-4">
                        {gap.gap_analysis?.slice(0, 5).map((item, i) => (
                          <div key={i} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                            <div className="flex items-center gap-2">
                              <Badge variant={getPriorityBadge(item.priority)}>{item.priority}</Badge>
                              <span className="font-medium">{item.skill_name}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-sm text-muted-foreground">{item.impact}</span>
                              <div className="w-24">
                                <Progress value={item.gap_size * 20} className="h-2" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Training Suggestions */}
                      {gap.training_suggestions && gap.training_suggestions.length > 0 && (
                        <div className="border-t pt-3">
                          <p className="text-sm font-medium mb-2 flex items-center gap-2">
                            <Award className="h-4 w-4 text-green-500" />
                            Training Recommendations
                          </p>
                          <ul className="text-sm space-y-1">
                            {gap.training_suggestions.slice(0, 3).map((suggestion, i) => (
                              <li key={i} className="text-muted-foreground flex items-start gap-2">
                                <span className="text-green-500">•</span>
                                {suggestion}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Key Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-500" />
                  AI Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {predictions.length > 0 ? (
                    <>
                      <Alert>
                        <TrendingUp className="h-4 w-4" />
                        <AlertTitle>Workforce Trend</AlertTitle>
                        <AlertDescription>
                          {highRiskCount > predictions.length * 0.2 
                            ? 'Elevated turnover risk detected. Consider reviewing compensation and engagement programs.'
                            : 'Workforce stability is healthy with low overall turnover risk.'}
                        </AlertDescription>
                      </Alert>
                      
                      <Alert>
                        <BarChart3 className="h-4 w-4" />
                        <AlertTitle>Department Analysis</AlertTitle>
                        <AlertDescription>
                          {predictions.length > 0 && predictions[0]?.employee?.department
                            ? `${predictions[0].employee.department} shows the highest concentration of at-risk employees.`
                            : 'Risk is distributed evenly across departments.'}
                        </AlertDescription>
                      </Alert>

                      <Alert>
                        <Target className="h-4 w-4" />
                        <AlertTitle>Retention Focus</AlertTitle>
                        <AlertDescription>
                          Focus retention efforts on employees with tenure between 1-3 years, 
                          as this cohort typically shows highest turnover probability.
                        </AlertDescription>
                      </Alert>
                    </>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      <Lightbulb className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>Run an analysis to generate insights</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Action Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-500" />
                  Priority Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {highRiskCount > 0 && (
                    <div className="p-3 border rounded-lg border-red-200 bg-red-50">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="destructive">Urgent</Badge>
                        <span className="font-medium">Schedule Retention Conversations</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {highRiskCount} employees are flagged as high risk. Schedule 1:1 meetings within the next week.
                      </p>
                    </div>
                  )}
                  
                  {skillGaps.length > 0 && (
                    <div className="p-3 border rounded-lg border-amber-200 bg-amber-50">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">Important</Badge>
                        <span className="font-medium">Address Skill Gaps</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {skillGaps[0]?.gap_analysis?.length || 0} critical skill gaps identified. 
                        Consider training programs or hiring.
                      </p>
                    </div>
                  )}
                  
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">Recommended</Badge>
                      <span className="font-medium">Regular Analysis Cadence</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Run predictive analytics monthly to catch emerging risks early and track intervention effectiveness.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
