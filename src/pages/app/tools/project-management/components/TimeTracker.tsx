import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, Clock, Timer } from 'lucide-react';
import { useTimeTracking } from '../hooks/useTimeTracking';
import { Task } from '../types';
import { formatDuration } from '../utils/timeUtils';

interface TimeTrackerProps {
  task: Task;
  compact?: boolean;
}

const TimeTracker: React.FC<TimeTrackerProps> = ({ task, compact = false }) => {
  const { 
    activeTimer, 
    startTimer, 
    stopTimer, 
    isStarting, 
    isStopping 
  } = useTimeTracking();
  
  const [description, setDescription] = useState('');
  const [currentDuration, setCurrentDuration] = useState(0);

  const isTimerActive = activeTimer?.task_id === task.id;
  const isAnyTimerActive = !!activeTimer;

  // Update current duration every second when timer is active
  useEffect(() => {
    if (isTimerActive && activeTimer) {
      const interval = setInterval(() => {
        const startTime = new Date(activeTimer.start_time);
        const now = new Date();
        const duration = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        setCurrentDuration(duration);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isTimerActive, activeTimer]);

  const handleStartTimer = () => {
    startTimer({ 
      taskId: task.id, 
      projectId: task.project_id, 
      description 
    });
    setDescription('');
  };

  const handleStopTimer = () => {
    stopTimer();
    setCurrentDuration(0);
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {isTimerActive ? (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <Timer className="h-3 w-3 mr-1" />
              {formatDuration(currentDuration)}
            </Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={handleStopTimer}
              disabled={isStopping}
              className="h-6 px-2"
            >
              <Pause className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={handleStartTimer}
            disabled={isStarting || isAnyTimerActive}
            className="h-6 px-2"
          >
            <Play className="h-3 w-3" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className="mt-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Time Tracking
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Active Timer Display */}
        {isTimerActive && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-green-600 animate-pulse" />
                <span className="font-medium text-green-800">Timer Running</span>
              </div>
              <div className="text-lg font-mono font-bold text-green-800">
                {formatDuration(currentDuration)}
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                onClick={handleStopTimer}
                disabled={isStopping}
                size="sm"
                className="bg-green-600 hover:bg-green-700"
              >
                <Pause className="h-4 w-4 mr-1" />
                {isStopping ? 'Stopping...' : 'Stop Timer'}
              </Button>
            </div>
          </div>
        )}

        {/* Start Timer Controls */}
        {!isTimerActive && (
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Description (optional)
              </label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What are you working on?"
                className="mt-1"
              />
            </div>
            <Button
              onClick={handleStartTimer}
              disabled={isStarting || isAnyTimerActive}
              className="w-full"
            >
              <Play className="h-4 w-4 mr-2" />
              {isStarting ? 'Starting...' : isAnyTimerActive ? 'Stop other timer first' : 'Start Timer'}
            </Button>
          </div>
        )}

        {/* Time Summary */}
        <div className="grid grid-cols-2 gap-4 pt-3 border-t">
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Estimated</div>
            <div className="font-semibold">
              {task.estimated_hours ? `${task.estimated_hours}h` : 'Not set'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted-foreground">Actual</div>
            <div className="font-semibold">
              {task.actual_hours ? `${task.actual_hours}h` : '0h'}
            </div>
          </div>
        </div>

        {/* Progress Indicator */}
        {task.estimated_hours && task.actual_hours && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{Math.round((task.actual_hours / task.estimated_hours) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  task.actual_hours > task.estimated_hours 
                    ? 'bg-red-500' 
                    : 'bg-blue-500'
                }`}
                style={{
                  width: `${Math.min((task.actual_hours / task.estimated_hours) * 100, 100)}%`
                }}
              />
            </div>
            {task.actual_hours > task.estimated_hours && (
              <div className="text-xs text-red-600">
                Over estimate by {(task.actual_hours - task.estimated_hours).toFixed(1)}h
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TimeTracker;