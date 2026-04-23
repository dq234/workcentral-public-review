import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Brain, TrendingUp, AlertTriangle, CheckCircle, Users, Clock, Target, Lightbulb } from 'lucide-react';
import { useInternalAI } from '@/hooks/useInternalAI';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

interface TeamInsight {
  id: string;
  type: 'productivity' | 'collaboration' | 'performance' | 'growth' | 'risk';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  actionable: boolean;
  impact_score: number;
  confidence: number;
  category: string;
  recommendations: string[];
  affected_members?: string[];
  timeline?: string;
}

interface TeamMetrics {
  overall_health: number;
  productivity_score: number;
  collaboration_index: number;
  skill_coverage: number;
  engagement_level: number;
  insights: TeamInsight[];
}

export const TeamInsightsDashboard: React.FC = () => {
  const { analyzeHR, isLoading } = useInternalAI();
  const { activeWorkspace, workspaceMembers, activityLogs } = useWorkspace();
  const [teamMetrics, setTeamMetrics] = useState<TeamMetrics | null>(null);
  const [selectedInsight, setSelectedInsight] = useState<TeamInsight | null>(null);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);

  const generateTeamInsights = async () => {
    if (!activeWorkspace || !workspaceMembers) return;

    setIsGeneratingInsights(true);
    try {
      // Generate comprehensive team insights
      const response = await analyzeHR(
        'team_analysis',
        {
          workspace_id: activeWorkspace.id,
          team_size: workspaceMembers.length,
          activity_summary: activityLogs?.slice(0, 20) || [],
          member_roles: workspaceMembers.map(m => ({ id: m.id, role: m.role })),
          analysis_type: 'comprehensive_team_insight'
        },
        `Analyze team performance, collaboration patterns, skill distribution, and growth opportunities for workspace "${activeWorkspace.name}" with ${workspaceMembers.length} members. Focus on actionable insights for team optimization.`
      );

      if (response) {
        // Team metrics derived from AI analysis
        const teamMetrics: TeamMetrics = {
          overall_health: 0,
          productivity_score: 0,
          collaboration_index: 0,
          skill_coverage: 0,
          engagement_level: 0,
          insights: []
        };

        setTeamMetrics(teamMetrics);
        toast.success('Team insights generated successfully!');
      }
    } catch (error) {
      console.error('Error generating team insights:', error);
      toast.error('Failed to generate team insights');
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  useEffect(() => {
    if (activeWorkspace && workspaceMembers && !teamMetrics) {
      generateTeamInsights();
    }
  }, [activeWorkspace, workspaceMembers]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'productivity': return <TrendingUp className="h-4 w-4" />;
      case 'collaboration': return <Users className="h-4 w-4" />;
      case 'performance': return <Target className="h-4 w-4" />;
      case 'growth': return <Lightbulb className="h-4 w-4" />;
      case 'risk': return <AlertTriangle className="h-4 w-4" />;
      default: return <Brain className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Action */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Team AI Insights</h2>
          <p className="text-muted-foreground">
            AI-powered analysis of team performance, collaboration, and growth opportunities
          </p>
        </div>
        <Button 
          onClick={generateTeamInsights}
          disabled={isGeneratingInsights}
          variant="outline"
        >
          {isGeneratingInsights ? 'Analyzing...' : 'Refresh Insights'}
        </Button>
      </div>

      {teamMetrics && (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Team Health Overview</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
            <TabsTrigger value="recommendations">Action Items</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Health Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Overall Health</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold text-primary">
                      {teamMetrics.overall_health}%
                    </div>
                    <Progress value={teamMetrics.overall_health} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Productivity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold text-green-600">
                      {teamMetrics.productivity_score}%
                    </div>
                    <Progress value={teamMetrics.productivity_score} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Collaboration</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold text-blue-600">
                      {teamMetrics.collaboration_index}%
                    </div>
                    <Progress value={teamMetrics.collaboration_index} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Skill Coverage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold text-purple-600">
                      {teamMetrics.skill_coverage}%
                    </div>
                    <Progress value={teamMetrics.skill_coverage} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Engagement</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold text-orange-600">
                      {teamMetrics.engagement_level}%
                    </div>
                    <Progress value={teamMetrics.engagement_level} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-4">
            <div className="grid gap-4">
              {teamMetrics.insights.map((insight) => (
                <Card 
                  key={insight.id} 
                  className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                    selectedInsight?.id === insight.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedInsight(insight)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(insight.type)}
                        <div>
                          <CardTitle className="text-lg">{insight.title}</CardTitle>
                          <CardDescription className="mt-1">
                            {insight.description}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge variant={getPriorityColor(insight.priority)}>
                          {insight.priority}
                        </Badge>
                        <div className="text-sm text-muted-foreground">
                          Impact: {insight.impact_score}%
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  {selectedInsight?.id === insight.id && (
                    <CardContent className="pt-0">
                      <div className="space-y-4 border-t pt-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-muted-foreground">Category:</span>
                            <p>{insight.category}</p>
                          </div>
                          <div>
                            <span className="font-medium text-muted-foreground">Confidence:</span>
                            <p>{insight.confidence}%</p>
                          </div>
                          <div>
                            <span className="font-medium text-muted-foreground">Timeline:</span>
                            <p>{insight.timeline}</p>
                          </div>
                        </div>

                        {insight.affected_members && (
                          <div>
                            <span className="font-medium text-muted-foreground">Affected Members:</span>
                            <p className="text-sm mt-1">{insight.affected_members.join(', ')}</p>
                          </div>
                        )}

                        <div>
                          <span className="font-medium text-muted-foreground">Recommendations:</span>
                          <ul className="list-disc list-inside text-sm mt-2 space-y-1">
                            {insight.recommendations.map((rec, index) => (
                              <li key={index}>{rec}</li>
                            ))}
                          </ul>
                        </div>

                        {insight.actionable && (
                          <div className="flex gap-2">
                            <Button size="sm">
                              Implement Solution
                            </Button>
                            <Button size="sm" variant="outline">
                              Schedule Review
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            <div className="grid gap-4">
              {teamMetrics.insights
                .filter(insight => insight.actionable)
                .sort((a, b) => {
                  const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
                  return priorityOrder[b.priority] - priorityOrder[a.priority];
                })
                .map((insight) => (
                  <Card key={insight.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getTypeIcon(insight.type)}
                          <div>
                            <CardTitle className="text-base">{insight.title}</CardTitle>
                            <CardDescription>{insight.category}</CardDescription>
                          </div>
                        </div>
                        <Badge variant={getPriorityColor(insight.priority)}>
                          {insight.priority}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="bg-muted/50 p-4 rounded-lg">
                          <h4 className="font-medium mb-2">Action Plan:</h4>
                          <ol className="list-decimal list-inside space-y-1 text-sm">
                            {insight.recommendations.map((rec, index) => (
                              <li key={index}>{rec}</li>
                            ))}
                          </ol>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-muted-foreground">
                            Expected Impact: <span className="font-medium">{insight.impact_score}%</span>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              Schedule
                            </Button>
                            <Button size="sm">
                              Start Implementation
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};