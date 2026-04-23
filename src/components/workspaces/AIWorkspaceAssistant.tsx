import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, TrendingUp, Users, Shield, Zap, AlertTriangle, CheckCircle, Target } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface WorkspaceInsight {
  id: string;
  type: 'recommendation' | 'warning' | 'opportunity' | 'achievement';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  category: 'productivity' | 'security' | 'collaboration' | 'growth';
  actionable: boolean;
  metadata?: any;
}

interface WorkspaceHealthMetrics {
  overall_score: number;
  productivity_score: number;
  collaboration_score: number;
  security_score: number;
  growth_score: number;
  insights: WorkspaceInsight[];
}

export const AIWorkspaceAssistant = () => {
  const { activeWorkspace, workspaceMembers, activityLogs } = useWorkspace();
  const [healthMetrics, setHealthMetrics] = useState<WorkspaceHealthMetrics | null>(null);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<Date | null>(null);

  const generateAIInsights = async () => {
    if (!activeWorkspace) return;

    setIsGeneratingInsights(true);
    try {
      // Call our AI insights edge function
      const { data, error } = await supabase.functions.invoke('generate-workspace-insights', {
        body: {
          workspaceId: activeWorkspace.id,
          memberCount: workspaceMembers?.length || 0,
          activityCount: activityLogs?.length || 0,
          workspaceAge: Math.floor((Date.now() - new Date(activeWorkspace.created_at).getTime()) / (1000 * 60 * 60 * 24)),
          recentActivity: activityLogs?.slice(0, 10) || []
        }
      });

      if (error) throw error;

      setHealthMetrics(data);
      setLastAnalysis(new Date());
      toast.success("AI insights generated successfully!");
    } catch (error) {
      console.error("Error generating AI insights:", error);
      toast.error("Failed to generate AI insights");
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  useEffect(() => {
    // Auto-generate insights when component loads if workspace has data
    if (activeWorkspace && workspaceMembers && activityLogs && !healthMetrics) {
      generateAIInsights();
    }
  }, [activeWorkspace, workspaceMembers, activityLogs]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getInsightIcon = (type: WorkspaceInsight['type']) => {
    switch (type) {
      case 'recommendation': return <Brain className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      case 'opportunity': return <TrendingUp className="h-4 w-4" />;
      case 'achievement': return <CheckCircle className="h-4 w-4" />;
    }
  };

  const getInsightVariant = (type: WorkspaceInsight['type']) => {
    switch (type) {
      case 'recommendation': return "default";
      case 'warning': return "destructive";
      case 'opportunity': return "secondary";
      case 'achievement': return "default";
    }
  };

  if (!activeWorkspace) {
    return <div>No active workspace selected</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Workspace Assistant
              </CardTitle>
              <CardDescription>
                AI-powered insights and recommendations for your workspace
              </CardDescription>
            </div>
            <Button 
              onClick={generateAIInsights}
              disabled={isGeneratingInsights}
              variant="outline"
            >
              {isGeneratingInsights ? "Analyzing..." : "Generate Insights"}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {healthMetrics && (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Health Overview</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Overall Health</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-2xl font-bold ${getScoreColor(healthMetrics.overall_score)}`}>
                      {healthMetrics.overall_score}%
                    </span>
                    <Target className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Progress value={healthMetrics.overall_score} className="h-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Productivity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-2xl font-bold ${getScoreColor(healthMetrics.productivity_score)}`}>
                      {healthMetrics.productivity_score}%
                    </span>
                    <Zap className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Progress value={healthMetrics.productivity_score} className="h-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Collaboration</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-2xl font-bold ${getScoreColor(healthMetrics.collaboration_score)}`}>
                      {healthMetrics.collaboration_score}%
                    </span>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Progress value={healthMetrics.collaboration_score} className="h-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Security</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-2xl font-bold ${getScoreColor(healthMetrics.security_score)}`}>
                      {healthMetrics.security_score}%
                    </span>
                    <Shield className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Progress value={healthMetrics.security_score} className="h-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-2xl font-bold ${getScoreColor(healthMetrics.growth_score)}`}>
                      {healthMetrics.growth_score}%
                    </span>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Progress value={healthMetrics.growth_score} className="h-2" />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-4">
            <div className="grid gap-4">
              {healthMetrics.insights.map((insight) => (
                <Card key={insight.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        {getInsightIcon(insight.type)}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{insight.title}</h4>
                          <Badge variant={getInsightVariant(insight.type)}>
                            {insight.type}
                          </Badge>
                          <Badge variant="outline" className={
                            insight.impact === 'high' ? 'border-red-500 text-red-700' :
                            insight.impact === 'medium' ? 'border-yellow-500 text-yellow-700' :
                            'border-green-500 text-green-700'
                          }>
                            {insight.impact} impact
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {insight.description}
                        </p>
                        {insight.actionable && (
                          <Button size="sm" variant="outline">
                            Take Action
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            <div className="grid gap-4">
              {healthMetrics.insights
                .filter(insight => insight.type === 'recommendation')
                .map((insight) => (
                <Card key={insight.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <Brain className="h-5 w-5 text-blue-600 flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <h4 className="font-medium">{insight.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {insight.description}
                        </p>
                        <div className="flex gap-2">
                          <Button size="sm">
                            Implement
                          </Button>
                          <Button size="sm" variant="outline">
                            Learn More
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

      {lastAnalysis && (
        <div className="text-sm text-muted-foreground text-center">
          Last analysis: {lastAnalysis.toLocaleString()}
        </div>
      )}
    </div>
  );
};