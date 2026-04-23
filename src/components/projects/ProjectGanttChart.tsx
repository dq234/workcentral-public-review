import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Calendar,
  Clock,
  Users,
  BarChart3,
  Plus,
  Filter,
  ZoomIn,
  ZoomOut,
  Settings
} from 'lucide-react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

interface GanttTask {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  progress: number;
  assignee: string;
  dependencies: string[];
  milestone?: boolean;
  critical?: boolean;
}

// Sample Gantt data
const ganttTasks: GanttTask[] = [
  {
    id: '1',
    name: 'Project Planning',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-01-07'),
    progress: 100,
    assignee: 'John Doe',
    dependencies: [],
    milestone: true
  },
  {
    id: '2',
    name: 'Requirements Analysis',
    startDate: new Date('2024-01-08'),
    endDate: new Date('2024-01-15'),
    progress: 80,
    assignee: 'Jane Smith',
    dependencies: ['1']
  },
  {
    id: '3',
    name: 'System Design',
    startDate: new Date('2024-01-16'),
    endDate: new Date('2024-01-30'),
    progress: 60,
    assignee: 'Mike Johnson',
    dependencies: ['2'],
    critical: true
  },
  {
    id: '4',
    name: 'Database Setup',
    startDate: new Date('2024-01-20'),
    endDate: new Date('2024-01-25'),
    progress: 40,
    assignee: 'Sarah Wilson',
    dependencies: ['3']
  },
  {
    id: '5',
    name: 'Frontend Development',
    startDate: new Date('2024-01-26'),
    endDate: new Date('2024-02-15'),
    progress: 20,
    assignee: 'Tom Brown',
    dependencies: ['4']
  },
  {
    id: '6',
    name: 'Backend Development',
    startDate: new Date('2024-01-26'),
    endDate: new Date('2024-02-10'),
    progress: 30,
    assignee: 'Lisa Davis',
    dependencies: ['4']
  },
  {
    id: '7',
    name: 'Integration Testing',
    startDate: new Date('2024-02-16'),
    endDate: new Date('2024-02-25'),
    progress: 0,
    assignee: 'John Doe',
    dependencies: ['5', '6']
  },
  {
    id: '8',
    name: 'Deployment',
    startDate: new Date('2024-02-26'),
    endDate: new Date('2024-02-28'),
    progress: 0,
    assignee: 'Mike Johnson',
    dependencies: ['7'],
    milestone: true
  }
];

// Custom Node Component for Gantt Tasks
const TaskNode = ({ data }: { data: any }) => {
  const { task } = data;
  const duration = Math.ceil((task.endDate.getTime() - task.startDate.getTime()) / (1000 * 60 * 60 * 24));
  
  return (
    <div className={`p-3 rounded-lg shadow-sm border-2 ${
      task.milestone ? 'bg-yellow-50 border-yellow-300' :
      task.critical ? 'bg-red-50 border-red-300' :
      'bg-blue-50 border-blue-300'
    }`} style={{ minWidth: `${Math.max(duration * 8, 120)}px` }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {task.milestone && <Badge className="bg-yellow-500 text-white">Milestone</Badge>}
          {task.critical && <Badge className="bg-red-500 text-white">Critical</Badge>}
        </div>
        <Avatar className="h-6 w-6">
          <AvatarFallback className="text-xs">
            {task.assignee.split(' ').map((n: string) => n[0]).join('')}
          </AvatarFallback>
        </Avatar>
      </div>
      
      <h4 className="font-medium text-sm mb-2">{task.name}</h4>
      
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{task.startDate.toLocaleDateString()}</span>
          <span>{task.endDate.toLocaleDateString()}</span>
        </div>
        
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span>Progress</span>
            <span>{task.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${
                task.progress === 100 ? 'bg-green-500' :
                task.progress > 50 ? 'bg-blue-500' :
                'bg-yellow-500'
              }`}
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Create nodes and edges from Gantt data
const createGanttFlow = (tasks: GanttTask[]) => {
  const nodes: Node[] = tasks.map((task, index) => ({
    id: task.id,
    type: 'default',
    position: { x: 50, y: index * 120 + 50 },
    data: { task },
    style: { background: 'transparent', border: 'none' }
  }));

  const edges: Edge[] = [];
  tasks.forEach(task => {
    task.dependencies.forEach(depId => {
      edges.push({
        id: `${depId}-${task.id}`,
        source: depId,
        target: task.id,
        type: 'smoothstep',
        style: { stroke: '#6366f1', strokeWidth: 2 },
        markerEnd: {
          type: 'arrowclosed' as any,
          color: '#6366f1'
        }
      });
    });
  });

  return { nodes, edges };
};

const nodeTypes = {
  default: TaskNode,
};

export const ProjectGanttChart: React.FC = () => {
  const { nodes: initialNodes, edges: initialEdges } = createGanttFlow(ganttTasks);
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [viewMode, setViewMode] = useState<'days' | 'weeks' | 'months'>('weeks');

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const projectStats = {
    totalTasks: ganttTasks.length,
    completedTasks: ganttTasks.filter(t => t.progress === 100).length,
    criticalPath: 5,
    duration: '58 days',
    completion: Math.round(ganttTasks.reduce((acc, task) => acc + task.progress, 0) / ganttTasks.length)
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Project Gantt Chart</h2>
          <p className="text-muted-foreground">Visual project timeline with dependencies and critical path</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button 
              variant={viewMode === 'days' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('days')}
            >
              Days
            </Button>
            <Button 
              variant={viewMode === 'weeks' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('weeks')}
            >
              Weeks
            </Button>
            <Button 
              variant={viewMode === 'months' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('months')}
            >
              Months
            </Button>
          </div>
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Project Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BarChart3 className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Tasks</p>
                <p className="text-lg font-semibold">{projectStats.totalTasks}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Clock className="h-4 w-4 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completion</p>
                <p className="text-lg font-semibold">{projectStats.completion}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Calendar className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="text-lg font-semibold">{projectStats.duration}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Users className="h-4 w-4 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Critical Path</p>
                <p className="text-lg font-semibold">{projectStats.criticalPath} tasks</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gantt Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Project Timeline</span>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                Milestone
              </Badge>
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                Critical Path
              </Badge>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                Regular Task
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div style={{ width: '100%', height: '600px' }}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView
              attributionPosition="top-right"
              style={{ backgroundColor: '#f8fafc' }}
            >
              <Controls 
                className="bg-white border border-border shadow-sm"
                showZoom={true}
                showFitView={true}
                showInteractive={true}
              />
              <MiniMap 
                nodeClassName="react-flow__minimap-node"
                className="bg-white border border-border shadow-sm"
                zoomable
                pannable
              />
              <Background 
                variant={'dots' as any}
                gap={20} 
                size={1} 
                color="#e2e8f0"
              />
            </ReactFlow>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle>Chart Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="space-y-2">
              <h4 className="font-medium">Task Types</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span>Regular Task</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span>Critical Path</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span>Milestone</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Progress Status</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-2 bg-green-500 rounded"></div>
                  <span>100% Complete</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-2 bg-blue-500 rounded"></div>
                  <span>50%+ Complete</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-2 bg-yellow-500 rounded"></div>
                  <span>&lt;50% Complete</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">Dependencies</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-1 bg-indigo-500 rounded"></div>
                  <span>Task Dependency</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  Arrows show task dependencies and sequence requirements
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};