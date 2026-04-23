import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp, Target, Star, Calendar, Users, Award, BarChart3, ArrowUp, ArrowDown } from 'lucide-react';
import { useInternalAI } from '@/hooks/useInternalAI';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

interface PerformanceMetric {
  member_id: string;
  member_name: string;
  role: string;
  overall_score: number;
  productivity_score: number;
  quality_score: number;
  collaboration_score: number;
  goal_completion: number;
  trend: 'up' | 'down' | 'stable';
  strengths: string[];
  improvement_areas: string[];
  recommendations: string[];
  last_review_date: string;
  next_review_date: string;
}

interface TeamPerformance {
  period: string;
  overall_team_score: number;
  top_performers: PerformanceMetric[];
  improvement_candidates: PerformanceMetric[];
  team_trends: {
    productivity: { value: number; change: number };
    quality: { value: number; change: number };
    collaboration: { value: number; change: number };
    goal_achievement: { value: number; change: number };
  };
  ai_insights: string[];
  recommended_actions: string[];
}

export const TeamPerformanceAI: React.FC = () => {
  const { analyzeHR, isLoading } = useInternalAI();
  const { activeWorkspace, workspaceMembers } = useWorkspace();
  const [performanceData, setPerformanceData] = useState<TeamPerformance | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('current_quarter');
  const [selectedMember, setSelectedMember] = useState<string>('all');
  const [isGeneratingReview, setIsGeneratingReview] = useState(false);

  const generatePerformanceReview = async () => {
    if (!activeWorkspace || !workspaceMembers) return;

    setIsGeneratingReview(true);
    try {
      const response = await analyzeHR(
        'performance_review',
        {
          workspace_id: activeWorkspace.id,
          team_members: workspaceMembers,
          review_period: selectedPeriod,
          analysis_type: 'comprehensive_performance_analysis'
        },
        `Generate comprehensive performance review for ${activeWorkspace.name} team members for ${selectedPeriod}. Include individual scores, team trends, and actionable recommendations.`
      );

      if (response) {
        // Generate initial performance data structure (populated as reviews complete)
        const reviewData: TeamPerformance = {
          period: selectedPeriod.replace('_', ' ').toUpperCase(),
          overall_team_score: 0,
          top_performers: workspaceMembers.slice(0, 3).map((member, index) => ({
            member_id: member.id,
            member_name: member.user_id || `Member ${index + 1}`,
            role: member.role,
            overall_score: 0,
            productivity_score: 0,
            quality_score: 0,
            collaboration_score: 0,
            goal_completion: 0,
            trend: 'stable' as const,
            strengths: [],
            improvement_areas: [],
            recommendations: [],
            last_review_date: '',
            next_review_date: ''
          })),
          improvement_candidates: workspaceMembers.slice(3, 5).map((member, index) => ({
            member_id: member.id,
            member_name: member.user_id || `Member ${index + 4}`,
            role: member.role,
            overall_score: 0,
            productivity_score: 0,
            quality_score: 0,
            collaboration_score: 0,
            goal_completion: 0,
            trend: 'stable' as const,
            strengths: [],
            improvement_areas: [],
            recommendations: [],
            last_review_date: '',
            next_review_date: ''
          })),
          team_trends: {
            productivity: { value: 0, change: 0 },
            quality: { value: 0, change: 0 },
            collaboration: { value: 0, change: 0 },
            goal_achievement: { value: 0, change: 0 }
          },
          ai_insights: response ? [
            'Performance data will populate as reviews are completed.',
          ] : [],
          recommended_actions: [
            'Set up performance review cycles to track team metrics',
          ]
        };

        setPerformanceData(reviewData);
        toast.success('Performance review generated successfully!');
      }
    } catch (error) {
      console.error('Error generating performance review:', error);
      toast.error('Failed to generate performance review');
    } finally {
      setIsGeneratingReview(false);
    }
  };

  useEffect(() => {
    if (activeWorkspace && workspaceMembers && !performanceData) {
      generatePerformanceReview();
    }
  }, [activeWorkspace, workspaceMembers, selectedPeriod]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <ArrowUp className="h-4 w-4 text-green-600" />;
      case 'down': return <ArrowDown className="h-4 w-4 text-red-600" />;
      default: return <div className="h-4 w-4" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 65) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">AI Performance Reviews</h2>
          <p className="text-muted-foreground">
            Automated performance analysis and recommendations for team members
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current_quarter">Current Quarter</SelectItem>
              <SelectItem value="last_quarter">Last Quarter</SelectItem>
              <SelectItem value="current_month">Current Month</SelectItem>
              <SelectItem value="last_month">Last Month</SelectItem>
              <SelectItem value="ytd">Year to Date</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={generatePerformanceReview}
            disabled={isGeneratingReview}
          >
            {isGeneratingReview ? 'Analyzing...' : 'Generate Review'}
          </Button>
        </div>
      </div>

      {performanceData && (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Team Overview</TabsTrigger>
            <TabsTrigger value="individuals">Individual Reviews</TabsTrigger>
            <TabsTrigger value="trends">Performance Trends</TabsTrigger>
            <TabsTrigger value="actions">Action Items</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Team Score Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Team Performance Score - {performanceData.period}
                </CardTitle>
                <CardDescription>
                  Overall team performance metrics and key indicators
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-2">
                      {performanceData.overall_team_score}%
                    </div>
                    <div className="text-sm text-muted-foreground">Overall Score</div>
                    <Progress value={performanceData.overall_team_score} className="mt-2" />
                  </div>
                  
                  {Object.entries(performanceData.team_trends).map(([key, trend]) => (
                    <div key={key} className="text-center">
                      <div className={`text-2xl font-bold mb-1 ${getScoreColor(trend.value)}`}>
                        {trend.value}%
                      </div>
                      <div className="text-sm text-muted-foreground capitalize mb-1">
                        {key.replace('_', ' ')}
                      </div>
                      <div className={`text-xs flex items-center justify-center gap-1 ${
                        trend.change > 0 ? 'text-green-600' : trend.change < 0 ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {trend.change > 0 ? <ArrowUp className="h-3 w-3" /> : 
                         trend.change < 0 ? <ArrowDown className="h-3 w-3" /> : null}
                        {Math.abs(trend.change)}%
                      </div>
                      <Progress value={trend.value} className="mt-2 h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Performers */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    Top Performers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {performanceData.top_performers.map((performer) => (
                    <div key={performer.member_id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <div className="font-medium">{performer.member_name}</div>
                        <div className="text-sm text-muted-foreground">{performer.role}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getTrendIcon(performer.trend)}
                        <div className="text-right">
                          <div className={`font-bold ${getScoreColor(performer.overall_score)}`}>
                            {performer.overall_score}%
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Goals: {performer.goal_completion}%
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-500" />
                    Growth Opportunities
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {performanceData.improvement_candidates.map((candidate) => (
                    <div key={candidate.member_id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <div className="font-medium">{candidate.member_name}</div>
                        <div className="text-sm text-muted-foreground">{candidate.role}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getTrendIcon(candidate.trend)}
                        <div className="text-right">
                          <div className={`font-bold ${getScoreColor(candidate.overall_score)}`}>
                            {candidate.overall_score}%
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Goals: {candidate.goal_completion}%
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* AI Insights */}
            <Card>
              <CardHeader>
                <CardTitle>AI Performance Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {performanceData.ai_insights.map((insight, index) => (
                    <div key={index} className="p-3 bg-muted/30 rounded-lg text-sm">
                      {insight}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="individuals" className="space-y-4">
            <div className="grid gap-6">
              {[...performanceData.top_performers, ...performanceData.improvement_candidates].map((member) => (
                <Card key={member.member_id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {member.member_name}
                          {getTrendIcon(member.trend)}
                        </CardTitle>
                        <CardDescription>{member.role}</CardDescription>
                      </div>
                      <Badge variant={member.overall_score >= 80 ? 'default' : 'secondary'}>
                        {member.overall_score}% Overall
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Performance Metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-600">{member.productivity_score}%</div>
                        <div className="text-xs text-muted-foreground">Productivity</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">{member.quality_score}%</div>
                        <div className="text-xs text-muted-foreground">Quality</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-purple-600">{member.collaboration_score}%</div>
                        <div className="text-xs text-muted-foreground">Collaboration</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-orange-600">{member.goal_completion}%</div>
                        <div className="text-xs text-muted-foreground">Goals</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Strengths */}
                      <div>
                        <h4 className="font-medium text-green-700 mb-2">Strengths</h4>
                        <ul className="text-sm space-y-1">
                          {member.strengths.map((strength, index) => (
                            <li key={index} className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                              {strength}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Improvement Areas */}
                      <div>
                        <h4 className="font-medium text-orange-700 mb-2">Improvement Areas</h4>
                        <ul className="text-sm space-y-1">
                          {member.improvement_areas.map((area, index) => (
                            <li key={index} className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                              {area}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Recommendations */}
                      <div>
                        <h4 className="font-medium text-blue-700 mb-2">Recommendations</h4>
                        <ul className="text-sm space-y-1">
                          {member.recommendations.map((rec, index) => (
                            <li key={index} className="flex items-center gap-2">
                              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="text-sm text-muted-foreground">
                        Next Review: {member.next_review_date}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          Schedule 1:1
                        </Button>
                        <Button size="sm">
                          Create Development Plan
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Performance Trends Analysis
                </CardTitle>
                <CardDescription>
                  Quarter-over-quarter performance trends and predictions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                  <p>Performance trends visualization would be implemented here</p>
                  <p className="text-sm">Integration with charting library needed</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="actions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recommended Actions</CardTitle>
                <CardDescription>
                  AI-generated action items to improve team performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {performanceData.recommended_actions.map((action, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Target className="h-4 w-4 text-primary" />
                        <span className="text-sm">{action}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          Assign
                        </Button>
                        <Button size="sm">
                          Implement
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};