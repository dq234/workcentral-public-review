import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FolderKanban,
  Calendar,
  BarChart3,
  Clock,
  Users,
  MessageSquare,
  FileText,
  Zap,
  Plus,
  Filter,
  Download,
  Settings
} from 'lucide-react';
import { ProjectKanbanBoard } from './ProjectKanbanBoard';
import { ProjectGanttChart } from './ProjectGanttChart';
import ProjectCalendarView from './ProjectCalendarView';
import { ProjectTimeTracking } from './ProjectTimeTracking';
import { ProjectTeamCollaboration } from './ProjectTeamCollaboration';
import ProjectReportsAnalytics from './ProjectReportsAnalytics';
import ProjectAutomationBlueprints from './ProjectAutomationBlueprints';
import { ProjectBurndownChart } from './ProjectBurndownChart';

export const ZohoStyleProjectHub = () => {
  const [activeView, setActiveView] = useState<'projects' | 'sprints' | 'reports'>('projects');
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  const projectStats = {
    totalProjects: 24,
    activeProjects: 8,
    completedThisMonth: 6,
    overdueTasks: 12,
    teamMembers: 45,
    totalHours: 1240,
    billableHours: 980,
    utilization: 78
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Project Management Suite
          </h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive project management with Zoho-style collaboration features
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Button>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Active Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{projectStats.activeProjects}</div>
            <p className="text-xs text-blue-700">+2 from last month</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-900">Team Utilization</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{projectStats.utilization}%</div>
            <p className="text-xs text-green-700">Optimal range: 70-85%</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-900">Billable Hours</CardTitle>
            <Clock className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">{projectStats.billableHours}h</div>
            <p className="text-xs text-purple-700">79% of total logged</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100/50 border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-900">Overdue Tasks</CardTitle>
            <BarChart3 className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900">{projectStats.overdueTasks}</div>
            <p className="text-xs text-orange-700">Needs attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Navigation Tabs */}
      <Tabs value={activeView} onValueChange={(value: any) => setActiveView(value)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="projects" className="flex items-center gap-2">
            <FolderKanban className="h-4 w-4" />
            Projects
          </TabsTrigger>
          <TabsTrigger value="sprints" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Sprints
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Reports
          </TabsTrigger>
        </TabsList>

        {/* Projects Tab */}
        <TabsContent value="projects" className="mt-6">
          <Tabs defaultValue="kanban">
            <div className="flex items-center justify-between mb-6">
              <TabsList>
                <TabsTrigger value="kanban" className="flex items-center gap-2">
                  <FolderKanban className="h-4 w-4" />
                  Kanban
                </TabsTrigger>
                <TabsTrigger value="gantt" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Gantt
                </TabsTrigger>
                <TabsTrigger value="calendar" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Calendar
                </TabsTrigger>
                <TabsTrigger value="time" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Time Tracking
                </TabsTrigger>
                <TabsTrigger value="team" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Collaboration
                </TabsTrigger>
                <TabsTrigger value="automation" className="flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Automation
                </TabsTrigger>
                <TabsTrigger value="burndown" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Burn-Down
                </TabsTrigger>
              </TabsList>
              
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  Zoho-Style Features
                </Badge>
                <Button variant="outline" size="sm">
                  <Settings className="mr-2 h-4 w-4" />
                  Project Settings
                </Button>
              </div>
            </div>

            <TabsContent value="kanban">
              <ProjectKanbanBoard />
            </TabsContent>
            
            <TabsContent value="gantt">
              <ProjectGanttChart />
            </TabsContent>
            
            <TabsContent value="calendar">
              <ProjectCalendarView />
            </TabsContent>
            
            <TabsContent value="time">
              <ProjectTimeTracking />
            </TabsContent>
            
            <TabsContent value="team">
              <ProjectTeamCollaboration />
            </TabsContent>
            
            <TabsContent value="automation">
              <ProjectAutomationBlueprints />
            </TabsContent>
            
            <TabsContent value="burndown">
              <ProjectBurndownChart />
            </TabsContent>
          </Tabs>
        </TabsContent>

        {/* Sprints Tab (Zoho Sprints Style) */}
        <TabsContent value="sprints" className="mt-6">
          <div className="text-center py-12">
            <Zap className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Agile Sprint Management</h3>
            <p className="text-muted-foreground mb-4">
              Scrum boards, backlog management, sprint planning & agile reports
            </p>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Sprint
            </Button>
          </div>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="mt-6">
          <ProjectReportsAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
};