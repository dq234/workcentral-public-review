import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { 
  CalendarDays, 
  Plus, 
  Filter,
  ZoomIn,
  ZoomOut,
  Calendar
} from 'lucide-react';

interface GanttTask {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  progress: number;
  status: string;
  dependencies: string[];
}

interface ProjectGanttChartProps {
  projectId?: string;
}

const ProjectGanttChart: React.FC<ProjectGanttChartProps> = ({ projectId }) => {
  const [tasks, setTasks] = useState<GanttTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'days' | 'weeks' | 'months'>('weeks');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)); // 90 days from now

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: true });

      if (projectId) {
        // Assuming tasks are linked to projects via workspace_id or project_id
        // You may need to adjust this based on your schema
        query = query.eq('workspace_id', projectId);
      }

      const { data, error } = await query;
      if (error) throw error;

      const ganttTasks: GanttTask[] = (data || []).map(task => ({
        id: task.id,
        name: task.title,
        start_date: task.created_at,
        end_date: task.due_date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        progress: task.status === 'completed' ? 100 : task.status === 'in_progress' ? 50 : 0,
        status: task.status,
        dependencies: []
      }));

      setTasks(ganttTasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysBetween = (start: Date, end: Date) => {
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getTaskPosition = (task: GanttTask) => {
    const taskStart = new Date(task.start_date);
    const taskEnd = new Date(task.end_date);
    const totalDays = getDaysBetween(startDate, endDate);
    
    const startOffset = getDaysBetween(startDate, taskStart);
    const duration = getDaysBetween(taskStart, taskEnd);
    
    const leftPercent = (startOffset / totalDays) * 100;
    const widthPercent = (duration / totalDays) * 100;
    
    return { left: `${Math.max(0, leftPercent)}%`, width: `${Math.max(2, widthPercent)}%` };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success';
      case 'in_progress': return 'bg-primary';
      case 'todo': return 'bg-muted';
      default: return 'bg-muted';
    }
  };

  const generateTimeScale = () => {
    const days: Date[] = [];
    const current = new Date(startDate);
    
    while (current <= endDate) {
      days.push(new Date(current));
      current.setDate(current.getDate() + (viewMode === 'days' ? 1 : viewMode === 'weeks' ? 7 : 30));
    }
    
    return days;
  };

  const timeScale = generateTimeScale();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CalendarDays className="h-5 w-5 mr-2" />
            Gantt Chart
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading timeline...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center">
              <CalendarDays className="h-5 w-5 mr-2" />
              Project Timeline
            </CardTitle>
            <CardDescription>
              Visual project timeline and task dependencies
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex border rounded-md">
              {(['days', 'weeks', 'months'] as const).map((mode) => (
                <Button
                  key={mode}
                  variant={viewMode === mode ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode(mode)}
                  className="rounded-none first:rounded-l-md last:rounded-r-md"
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </Button>
              ))}
            </div>
            <Button variant="outline" size="sm">
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <ZoomOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Time Scale Header */}
          <div className="border-b pb-2">
            <div className="flex items-center">
              <div className="w-64 shrink-0 font-medium text-sm">Task Name</div>
              <div className="flex-1 relative">
                <div className="flex">
                  {timeScale.map((date, index) => (
                    <div
                      key={index}
                      className="flex-1 text-xs text-center p-2 border-r border-border"
                      style={{ minWidth: '60px' }}
                    >
                      {viewMode === 'days' 
                        ? date.getDate().toString()
                        : viewMode === 'weeks'
                        ? `W${Math.ceil(date.getDate() / 7)}`
                        : date.toLocaleDateString('en-US', { month: 'short' })
                      }
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Gantt Tasks */}
          <div className="space-y-2">
            {tasks.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No tasks found</h3>
                <p className="text-muted-foreground">Create tasks to see them on the timeline.</p>
              </div>
            ) : (
              tasks.map((task) => {
                const position = getTaskPosition(task);
                return (
                  <div key={task.id} className="flex items-center group hover:bg-muted/50 rounded-lg p-2">
                    <div className="w-64 shrink-0">
                      <div className="flex items-center gap-2">
                        <div className="font-medium text-sm truncate">{task.name}</div>
                        <Badge variant="outline" className="text-xs">
                          {task.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex-1 relative h-8">
                      <div className="absolute inset-y-0 left-0 right-0 flex items-center">
                        {/* Task Bar */}
                        <div
                          className={`h-6 rounded-md ${getStatusColor(task.status)} relative transition-all duration-200 hover:opacity-80`}
                          style={position}
                        >
                          {/* Progress Bar */}
                          <div
                            className="h-full bg-white/30 rounded-md"
                            style={{ width: `${task.progress}%` }}
                          />
                          {/* Task Label */}
                          <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">
                            {task.progress}%
                          </div>
                        </div>
                      </div>
                      {/* Grid Lines */}
                      {timeScale.map((_, index) => (
                        <div
                          key={index}
                          className="absolute top-0 bottom-0 border-r border-border/30"
                          style={{ left: `${(index / timeScale.length) * 100}%` }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 pt-4 border-t text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-muted rounded"></div>
              <span>Todo</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-primary rounded"></div>
              <span>In Progress</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-success rounded"></div>
              <span>Completed</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProjectGanttChart;