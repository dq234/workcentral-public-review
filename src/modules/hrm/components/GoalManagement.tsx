import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';
import { 
  Target, 
  TrendingUp, 
  Award, 
  Calendar, 
  Plus,
  Eye,
  Edit,
  MoreHorizontal,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Users,
  BarChart3
} from 'lucide-react';

interface KeyResult {
  id: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  progress: number;
  status: 'on_track' | 'at_risk' | 'completed' | 'behind';
  lastUpdated: string;
}

interface Objective {
  id: string;
  title: string;
  description: string;
  category: 'individual' | 'team' | 'company';
  priority: 'high' | 'medium' | 'low';
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  progress: number;
  startDate: string;
  endDate: string;
  owner: {
    id: string;
    name: string;
    position: string;
  };
  keyResults: KeyResult[];
  alignedWith?: string; // Parent objective ID
  tags: string[];
}

interface GoalTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  objectives: Omit<Objective, 'id' | 'owner' | 'progress'>[];
}

const GoalManagement: React.FC = () => {
  const [selectedObjective, setSelectedObjective] = useState<string>('');
  const [viewMode, setViewMode] = useState<'list' | 'kanban' | 'timeline'>('list');
  const [isCreating, setIsCreating] = useState(false);
  const { hrGoals, isLoading } = useComprehensiveHR();

  // Use real data from database
  const objectives = hrGoals || [];
  
  // Static goal template catalog (reference data, not user data)
  const GOAL_TEMPLATES = [
    {
      id: '1',
      name: 'Sales Performance',
      description: 'Quarterly sales objectives and KPIs',
      category: 'Sales',
      objectives: []
    },
    {
      id: '2', 
      name: 'Team Leadership',
      description: 'Leadership development goals',
      category: 'Management',
      objectives: []
    }
  ];

  const currentObjective = objectives.find(obj => obj.id === selectedObjective) || objectives[0];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading HR goals...</p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'on_track':
        return 'bg-blue-100 text-blue-800';
      case 'at_risk':
        return 'bg-orange-100 text-orange-800';
      case 'behind':
        return 'bg-red-100 text-red-800';
      case 'paused':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'on_track':
        return <Target className="h-4 w-4 text-blue-500" />;
      case 'at_risk':
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'behind':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Goal Management</h2>
          <p className="text-muted-foreground">OKR/KPI management with progress tracking and AI insights</p>
        </div>
        <div className="flex gap-2">
          <Select value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="list">List View</SelectItem>
              <SelectItem value="kanban">Kanban</SelectItem>
              <SelectItem value="timeline">Timeline</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Goal
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Objectives</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{objectives.filter(obj => obj.status === 'active').length}</div>
            <p className="text-xs text-muted-foreground">Currently in progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(objectives.reduce((sum, obj) => sum + obj.progress, 0) / objectives.length)}%
            </div>
            <p className="text-xs text-muted-foreground">Average progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Key Results</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {objectives.reduce((sum, obj) => sum + (obj.key_results ? JSON.parse(String(obj.key_results)).length || 0 : 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">Total key results</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">At Risk</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {objectives.reduce((sum, obj) => {
                const keyResults = obj.key_results ? JSON.parse(String(obj.key_results)) : [];
                return sum + (keyResults?.filter?.((kr: any) => kr.status === 'at_risk' || kr.status === 'behind')?.length || 0);
              }, 0)}
            </div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="objectives" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="objectives">Objectives</TabsTrigger>
          <TabsTrigger value="key-results">Key Results</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="objectives">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {objectives.map((objective) => (
                <Card 
                  key={objective.id}
                  className={`cursor-pointer transition-all ${
                    selectedObjective === objective.id ? 'ring-2 ring-primary' : 'hover:shadow-md'
                  }`}
                  onClick={() => setSelectedObjective(objective.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg">{objective.title}</CardTitle>
                          <Badge className={getStatusColor(objective.status)}>
                            {getStatusIcon(objective.status)}
                            <span className="ml-1">{objective.status.replace('_', ' ')}</span>
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{objective.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getPriorityColor(objective.priority)}>
                          {objective.priority}
                        </Badge>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progress</span>
                      <span className="font-medium">{objective.progress}%</span>
                    </div>
                    <Progress value={objective.progress} className="h-2" />
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Employee ID: {objective.employee_id}</span>
                      <span>{objective.key_results ? JSON.parse(String(objective.key_results)).length || 0 : 0} key results</span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {[objective.category].map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Objective Details Panel */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Objective Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">{currentObjective.title}</h4>
                  <p className="text-sm text-muted-foreground mb-3">{currentObjective.description}</p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Owner:</span>
                      <span className="font-medium">Employee ID: {currentObjective?.employee_id || 'Unknown'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Category:</span>
                      <Badge variant="outline">{currentObjective?.category}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Period:</span>
                      <span>{currentObjective?.start_date ? new Date(currentObjective.start_date).toLocaleDateString() : ''} - {currentObjective?.target_date ? new Date(currentObjective.target_date).toLocaleDateString() : ''}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-3">Key Results</h4>
                  <div className="space-y-3">
                    {(currentObjective?.key_results ? JSON.parse(String(currentObjective.key_results)) : []).map((kr: any, index: number) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-medium">{kr.title || 'Key Result'}</div>
                          <Badge className={getStatusColor(kr.status || 'pending')}>
                            {(kr.status || 'pending').replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>{kr.currentValue || 0} / {kr.targetValue || 100} {kr.unit || 'units'}</span>
                          <span>{kr.progress || 0}%</span>
                        </div>
                        <Progress value={kr.progress || 0} className="h-1" />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="key-results">
          <Card>
            <CardHeader>
              <CardTitle>All Key Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {objectives.flatMap(obj => {
                const keyResults = obj.key_results ? JSON.parse(String(obj.key_results)) : [];
                return keyResults.map((kr: any, index: number) => ({
                  ...kr,
                  id: `${obj.id}-${index}`,
                  objective: obj.title,
                  owner: obj.employee_id || 'Unknown'
                }));
              }).map((kr: any) => (
                <div key={kr.id} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium">{kr.title}</div>
                      <div className="text-sm text-muted-foreground">{kr.description}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Objective: {kr.objective} • Owner: {kr.owner}
                      </div>
                    </div>
                    <Badge className={getStatusColor(kr.status)}>
                      {kr.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>{kr.currentValue} / {kr.targetValue} {kr.unit}</span>
                      <span className="font-medium">{kr.progress}%</span>
                    </div>
                    <Progress value={kr.progress} className="h-2" />
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Last updated: {new Date(kr.lastUpdated).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>Goal Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {GOAL_TEMPLATES.map((template) => (
                  <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{template.description}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Category:</span>
                          <Badge variant="outline">{template.category}</Badge>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Objectives:</span>
                          <span>{template.objectives.length}</span>
                        </div>
                      </div>
                      <Button className="w-full mt-4" variant="outline">
                        Use Template
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Progress Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {objectives.map((obj) => (
                    <div key={obj.id} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{obj.title}</span>
                        <span>{obj.progress}%</span>
                      </div>
                      <Progress value={obj.progress} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Analytics Being Enhanced</h3>
                  <p className="text-muted-foreground">
                    Detailed performance analytics and AI insights will be available here
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GoalManagement;