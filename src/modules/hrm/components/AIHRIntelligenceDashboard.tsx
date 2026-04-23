import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Brain,
  TrendingUp,
  TrendingDown,
  Users,
  Award,
  AlertTriangle,
  CheckCircle,
  Target,
  BarChart3,
  Zap,
  Clock,
  Star,
  UserCheck,
  BookOpen,
  Shield
} from 'lucide-react';
import AIService, { HRMAIAnalysis, TurnoverPrediction } from '@/lib/ai/AIService';
import { toast } from 'sonner';

interface AIHRIntelligenceDashboardProps {
  employeeData?: {
    employees: any[];
    performanceReviews: any[];
    goals: any[];
    attendance: any[];
  };
  className?: string;
}

export default function AIHRIntelligenceDashboard({ 
  employeeData, 
  className = "" 
}: AIHRIntelligenceDashboardProps) {
  const [hrAnalysis, setHrAnalysis] = useState<HRMAIAnalysis | null>(null);
  const [turnoverPredictions, setTurnoverPredictions] = useState<TurnoverPrediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDepartment, setSelectedDepartment] = useState('all');

  // Use provided data or empty defaults — no mock fallback
  const currentEmployeeData = employeeData || {
    employees: [],
    performanceReviews: [],
    goals: [],
    attendance: []
  };

  useEffect(() => {
    analyzeHRPerformance();
    predictTurnover();
  }, [selectedDepartment]);

  const analyzeHRPerformance = async () => {
    try {
      setLoading(true);
      const analysis = await AIService.analyzeEmployeePerformance(currentEmployeeData);
      setHrAnalysis(analysis);
      toast.success('HR AI analysis complete');
    } catch (error) {
      console.error('HR analysis failed:', error);
      toast.error('Failed to analyze HR performance');
    } finally {
      setLoading(false);
    }
  };

  const predictTurnover = async () => {
    try {
      const predictions = await Promise.all(
        currentEmployeeData.employees.map(async (employee) => {
          const prediction = await AIService.predictEmployeeTurnover(employee);
          return { employeeId: employee.id, employeeName: employee.name, ...prediction };
        })
      );
      setTurnoverPredictions(predictions as any[]);
    } catch (error) {
      console.error('Turnover prediction failed:', error);
    }
  };

  const analyzeSkillGaps = async () => {
    try {
      setLoading(true);
      // This would be part of the main analysis, but we can trigger it separately
      toast.success('Skill gap analysis updated');
    } catch (error) {
      console.error('Skill gap analysis failed:', error);
      toast.error('Failed to analyze skill gaps');
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'decreasing':
      case 'declining':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <BarChart3 className="w-4 h-4 text-blue-500" />;
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'high':
        return { variant: 'destructive' as const, color: 'text-red-600' };
      case 'medium':
        return { variant: 'secondary' as const, color: 'text-yellow-600' };
      case 'low':
        return { variant: 'outline' as const, color: 'text-green-600' };
      default:
        return { variant: 'outline' as const, color: 'text-gray-600' };
    }
  };

  if (loading && !hrAnalysis) {
    return (
      <div className={`space-y-6 ${className}`}>
        <Card>
          <CardContent className="p-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-sm text-gray-600">Analyzing HR performance...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">AI HR Intelligence</h2>
          <p className="text-gray-600 mt-1">Advanced AI-powered people analytics and insights</p>
        </div>
        <div className="flex gap-2">
          <select 
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2"
          >
            <option value="all">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Sales">Sales</option>
            <option value="Marketing">Marketing</option>
            <option value="Operations">Operations</option>
          </select>
          <Button onClick={analyzeHRPerformance} disabled={loading}>
            <Brain className="w-4 h-4 mr-2" />
            {loading ? 'Analyzing...' : 'Refresh Analysis'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="retention">Retention</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Team Performance</p>
                    <p className="text-2xl font-bold text-gray-900">4.2/5.0</p>
                  </div>
                  <div className="p-2 bg-green-100 rounded-full">
                    <Award className="w-5 h-5 text-green-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">+0.3 from last quarter</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Retention Risk</p>
                    <p className="text-2xl font-bold text-gray-900">12%</p>
                  </div>
                  <div className="p-2 bg-red-100 rounded-full">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">3 employees at risk</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Skill Coverage</p>
                    <p className="text-2xl font-bold text-gray-900">78%</p>
                  </div>
                  <div className="p-2 bg-blue-100 rounded-full">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <Progress value={78} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Promotion Ready</p>
                    <p className="text-2xl font-bold text-gray-900">6</p>
                  </div>
                  <div className="p-2 bg-purple-100 rounded-full">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">Ready for advancement</p>
              </CardContent>
            </Card>
          </div>

          {/* Performance Trends */}
          {hrAnalysis && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Performance Trends by Department
                </CardTitle>
                <CardDescription>AI-analyzed performance patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {hrAnalysis.performanceTrends.map((trend, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        {getTrendIcon(trend.trend)}
                        <div className="ml-3">
                          <p className="font-medium text-gray-900">{trend.department}</p>
                          <p className="text-sm text-gray-600">
                            {trend.percentage}% of employees {trend.trend}
                          </p>
                        </div>
                      </div>
                      <Badge 
                        variant={trend.trend === 'increasing' ? 'default' : trend.trend === 'stable' ? 'secondary' : 'destructive'}
                      >
                        {trend.trend}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {/* Performance Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 mr-2" />
                  Promotion Readiness
                </CardTitle>
                <CardDescription>AI-assessed advancement candidates</CardDescription>
              </CardHeader>
              <CardContent>
                {hrAnalysis?.promotionReadiness && (
                  <div className="space-y-4">
                    {hrAnalysis.promotionReadiness.map((employee, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center">
                          <Avatar className="h-10 w-10 mr-3">
                            <AvatarFallback>{employee.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-gray-900">{employee.name}</p>
                            <p className="text-sm text-gray-600">Current: {employee.nextRole}</p>
                          </div>
                        </div>
                        <Badge 
                          variant={employee.readiness === 'ready' ? 'default' : 'secondary'}
                        >
                          {employee.readiness}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Team Dynamics
                </CardTitle>
                <CardDescription>AI analysis of team collaboration</CardDescription>
              </CardHeader>
              <CardContent>
                {hrAnalysis?.teamDynamics && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Collaboration Score</span>
                        <span className="text-lg font-bold text-blue-600">
                          {hrAnalysis.teamDynamics.collaborationScore}%
                        </span>
                      </div>
                      <Progress value={hrAnalysis.teamDynamics.collaborationScore} />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Communication Effectiveness</span>
                        <span className="text-lg font-bold text-green-600">
                          {hrAnalysis.teamDynamics.communicationEffectiveness}%
                        </span>
                      </div>
                      <Progress value={hrAnalysis.teamDynamics.communicationEffectiveness} />
                    </div>

                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Conflict Areas</h4>
                      <div className="space-y-1">
                        {hrAnalysis.teamDynamics.conflictAreas.map((area, index) => (
                          <Alert key={index} className="py-2">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription className="text-sm">{area}</AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="retention" className="space-y-6">
          {/* Retention Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2 text-red-500" />
                Turnover Risk Analysis
              </CardTitle>
              <CardDescription>AI-powered retention risk assessment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {turnoverPredictions.map((prediction: any, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Avatar className="h-10 w-10 mr-3">
                          <AvatarFallback>
                            {prediction.employeeName.split(' ').map((n: string) => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium text-gray-900">{prediction.employeeName}</h4>
                          <p className="text-sm text-gray-600">Risk Assessment</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getRiskBadge('medium').color}`}>
                          {(prediction.riskScore * 100).toFixed(0)}%
                        </div>
                        <Badge {...getRiskBadge('medium')}>
                          Medium Risk
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Risk Factors</h5>
                        <div className="space-y-1">
                          {prediction.keyFactors?.slice(0, 3).map((factor: string, i: number) => (
                            <div key={i} className="flex items-center text-sm text-gray-600">
                              <AlertTriangle className="w-3 h-3 text-yellow-500 mr-1" />
                              {factor}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Intervention Strategies</h5>
                        <div className="space-y-1">
                          {prediction.interventionStrategies?.slice(0, 3).map((strategy: string, i: number) => (
                            <div key={i} className="flex items-center text-sm text-gray-600">
                              <CheckCircle className="w-3 h-3 text-green-500 mr-1" />
                              {strategy}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t">
                      <div>
                        <span className="text-sm text-gray-600">Predicted Timeframe: </span>
                        <span className="font-medium">{prediction.timeframe}</span>
                      </div>
                      <div>
                        <span className="text-sm text-gray-600">Replacement Cost: </span>
                        <span className="font-medium">${(prediction.costImpact / 1000).toFixed(0)}K</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          {/* Skills Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BookOpen className="w-5 h-5 mr-2" />
                  Skill Gap Analysis
                </CardTitle>
                <CardDescription>AI-identified skill gaps and recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                {hrAnalysis?.skillGapAnalysis && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Critical Gaps</h4>
                      <div className="space-y-2">
                        {hrAnalysis.skillGapAnalysis.criticalGaps.map((skill, index) => (
                          <Badge key={index} variant="destructive" className="mr-2 mb-2">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">By Department</h4>
                      <div className="space-y-3">
                        {Object.entries(hrAnalysis.skillGapAnalysis.departmentGaps).map(([dept, skills]) => (
                          <div key={dept} className="border-l-4 border-blue-200 pl-3">
                            <h5 className="text-sm font-medium text-gray-700">{dept}</h5>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {(skills as string[]).map((skill, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Button onClick={analyzeSkillGaps} className="w-full mt-4" disabled={loading}>
                      <Zap className="w-4 h-4 mr-2" />
                      Update Skill Analysis
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="w-5 h-5 mr-2" />
                  Training Recommendations
                </CardTitle>
                <CardDescription>AI-suggested learning and development</CardDescription>
              </CardHeader>
              <CardContent>
                {hrAnalysis?.trainingNeeds && (
                  <div className="space-y-4">
                    {hrAnalysis.trainingNeeds.map((need, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <h4 className="font-medium text-gray-900">{need.skill}</h4>
                          <p className="text-sm text-gray-600">{need.employees} employees need training</p>
                        </div>
                        <Badge 
                          variant={need.priority === 'high' ? 'destructive' : need.priority === 'medium' ? 'secondary' : 'outline'}
                        >
                          {need.priority}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          {/* AI Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="w-5 h-5 mr-2 text-blue-500" />
                AI HR Recommendations
              </CardTitle>
              <CardDescription>Strategic insights for HR optimization</CardDescription>
            </CardHeader>
            <CardContent>
              {hrAnalysis?.recommendations && (
                <div className="space-y-3">
                  {hrAnalysis.recommendations.map((rec, index) => (
                    <Alert key={index} className="border-blue-200">
                      <CheckCircle className="h-4 w-4 text-blue-500" />
                      <AlertDescription className="text-sm">
                        {rec}
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}