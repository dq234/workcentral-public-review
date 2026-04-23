import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TeamPerformanceAI } from '@/components/team/TeamPerformanceAI';
import { SkillGapAnalysis } from '@/components/team/SkillGapAnalysis';
import { TeamInsightsDashboard } from '@/components/team/TeamInsightsDashboard';
import { TeamCollaboration } from '@/components/team/TeamCollaboration';
import { AutomatedTeamReports } from '@/components/team/AutomatedTeamReports';
import { TeamMemberManagement } from '@/components/team/TeamMemberManagement';
import { WorkspaceHub } from '@/components/workspace/WorkspaceHub';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Brain, TrendingUp, Target, Zap, Settings } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';

export default function Team() {
  const { activeWorkspace, workspaceMembers } = useWorkspace();

  if (!activeWorkspace) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader className="text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <CardTitle>No Active Workspace</CardTitle>
            <CardDescription>
              Please select or create a workspace to access team features.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Team AI Assistant</h1>
        <p className="text-muted-foreground">
          AI-powered insights and automation for team management and performance optimization
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Team Members</p>
                <p className="text-2xl font-bold">{workspaceMembers?.length || 0}</p>
              </div>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">AI Insights</p>
                <p className="text-2xl font-bold">12</p>
              </div>
              <Brain className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Performance Score</p>
                <p className="text-2xl font-bold">87%</p>
              </div>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Goals</p>
                <p className="text-2xl font-bold">24</p>
              </div>
              <Target className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="workspace" className="space-y-4">
        <TabsList className="grid grid-cols-7 w-full">
          <TabsTrigger value="workspace" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Workspace
          </TabsTrigger>
          <TabsTrigger value="insights" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            AI Insights
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="skills" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Skills Analysis
          </TabsTrigger>
          <TabsTrigger value="collaboration" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Collaboration
          </TabsTrigger>
          <TabsTrigger value="automation" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Automation
          </TabsTrigger>
          <TabsTrigger value="management" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Team Management
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workspace" className="space-y-4">
          <WorkspaceHub />
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <TeamInsightsDashboard />
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <TeamPerformanceAI />
        </TabsContent>

        <TabsContent value="skills" className="space-y-4">
          <SkillGapAnalysis />
        </TabsContent>

        <TabsContent value="collaboration" className="space-y-4">
          <TeamCollaboration />
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <AutomatedTeamReports />
        </TabsContent>

        <TabsContent value="management" className="space-y-4">
          <TeamMemberManagement />
        </TabsContent>
      </Tabs>
    </div>
  );
}