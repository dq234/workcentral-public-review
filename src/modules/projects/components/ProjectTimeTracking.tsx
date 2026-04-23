import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Timer, 
  Play, 
  Pause, 
  Square, 
  Plus,
  Clock,
  BarChart3,
  CalendarDays
} from 'lucide-react';

interface TimeLog {
  id: string;
  project_id: string;
  task_id: string | null;
  user_id: string;
  start_time: string;
  end_time: string | null;
  duration_minutes: number;
  description: string | null;
  billable: boolean;
  task_description?: string;
  is_active?: boolean;
  created_at: string;
}

interface ProjectTimeTrackingProps {
  projectId?: string;
}

const ProjectTimeTracking: React.FC<ProjectTimeTrackingProps> = ({ projectId }) => {
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>([]);
  const [activeTimer, setActiveTimer] = useState<TimeLog | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showNewLog, setShowNewLog] = useState(false);
  const [taskDescription, setTaskDescription] = useState('');
  
  const { toast } = useToast();

  useEffect(() => {
    fetchTimeLogs();
    const interval = setInterval(() => {
      if (activeTimer) {
        const now = new Date().getTime();
        const start = new Date(activeTimer.start_time).getTime();
        setElapsedTime(Math.floor((now - start) / 1000));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTimer, projectId]);

  const fetchTimeLogs = async () => {
    try {
      setLoading(true);
      // Mock implementation - empty logs for now
      const logs: TimeLog[] = [];
      setTimeLogs(logs);
      
      // Find active timer
      const active = logs.find(log => log.is_active);
      if (active) {
        setActiveTimer(active);
        const now = new Date().getTime();
        const start = new Date(active.start_time).getTime();
        setElapsedTime(Math.floor((now - start) / 1000));
      }
    } catch (error) {
      console.error('Error fetching time logs:', error);
      toast({
        title: "Error",
        description: "Failed to fetch time logs",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const startTimer = async (description: string) => {
    try {
      // Stop any existing active timer
      if (activeTimer) {
        await stopTimer();
      }

      const newLog: TimeLog = {
        id: crypto.randomUUID(),
        project_id: projectId || '',
        task_id: null,
        user_id: (await supabase.auth.getUser()).data.user?.id || '',
        start_time: new Date().toISOString(),
        end_time: null,
        duration_minutes: 0,
        description: description,
        billable: false,
        task_description: description,
        is_active: true,
        created_at: new Date().toISOString(),
      };

      const data = newLog;

      setActiveTimer(data);
      setElapsedTime(0);
      setShowNewLog(false);
      setTaskDescription('');

      toast({
        title: "Timer Started",
        description: `Timer started for: ${description}`,
      });
    } catch (error) {
      console.error('Error starting timer:', error);
      toast({
        title: "Error",
        description: "Failed to start timer",
        variant: "destructive"
      });
    }
  };

  const stopTimer = async () => {
    if (!activeTimer) return;

    try {
      const endTime = new Date();
      const startTime = new Date(activeTimer.start_time);
      const durationMinutes = Math.floor((endTime.getTime() - startTime.getTime()) / (1000 * 60));

      // Mock implementation
      const updatedLog: TimeLog = {
        ...activeTimer,
        end_time: endTime.toISOString(),
        duration_minutes: durationMinutes,
        is_active: false,
      };

      const data = updatedLog;

      setTimeLogs(prev => prev.map(log => 
        log.id === activeTimer.id ? data : log
      ));
      setActiveTimer(null);
      setElapsedTime(0);

      toast({
        title: "Timer Stopped",
        description: `Logged ${durationMinutes} minutes`,
      });
    } catch (error) {
      console.error('Error stopping timer:', error);
      toast({
        title: "Error",
        description: "Failed to stop timer",
        variant: "destructive"
      });
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getTotalTime = () => {
    return timeLogs.reduce((total, log) => {
      return total + (log.duration_minutes || 0);
    }, 0);
  };

  const getTodayTime = () => {
    const today = new Date().toISOString().split('T')[0];
    return timeLogs
      .filter(log => log.created_at.startsWith(today))
      .reduce((total, log) => total + (log.duration_minutes || 0), 0);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Timer className="h-5 w-5 mr-2" />
            Time Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading time logs...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Timer Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Timer className="h-5 w-5 mr-2" />
            Active Timer
          </CardTitle>
          <CardDescription>
            Track time spent on project tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeTimer ? (
              <div className="text-center space-y-4">
                <div className="text-4xl font-mono font-bold text-primary">
                  {formatTime(elapsedTime)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Working on: {activeTimer.task_description}
                </div>
                <Button onClick={stopTimer} size="lg">
                  <Square className="h-4 w-4 mr-2" />
                  Stop Timer
                </Button>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="text-2xl font-mono text-muted-foreground">
                  00:00:00
                </div>
                <Dialog open={showNewLog} onOpenChange={setShowNewLog}>
                  <DialogTrigger asChild>
                    <Button size="lg">
                      <Play className="h-4 w-4 mr-2" />
                      Start Timer
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Start Time Tracking</DialogTitle>
                      <DialogDescription>
                        What task are you working on?
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Input
                        placeholder="Task description"
                        value={taskDescription}
                        onChange={(e) => setTaskDescription(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && taskDescription.trim()) {
                            startTimer(taskDescription.trim());
                          }
                        }}
                      />
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setShowNewLog(false)}>
                          Cancel
                        </Button>
                        <Button 
                          onClick={() => startTimer(taskDescription.trim())}
                          disabled={!taskDescription.trim()}
                        >
                          Start Timer
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Time Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(getTodayTime())}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(getTotalTime())}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{timeLogs.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Time Log History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="h-5 w-5 mr-2" />
            Time Log History
          </CardTitle>
          <CardDescription>
            Review your time tracking sessions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {timeLogs.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No time logs yet</h3>
              <p className="text-muted-foreground">Start tracking time to see your history here.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {timeLogs.map((log) => (
                <div key={log.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium">{log.task_description}</h4>
                      <p className="text-sm text-muted-foreground">
                        {new Date(log.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      {log.is_active ? (
                        <Badge variant="default">Active</Badge>
                      ) : (
                        <div className="text-lg font-bold">
                          {formatDuration(log.duration_minutes || 0)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProjectTimeTracking;