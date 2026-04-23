import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Timer, Pause, Play, Clock } from 'lucide-react';
import { useTimeTracking } from '../hooks/useTimeTracking';
import { formatDuration } from '../utils/timeUtils';

const GlobalTimeTracker: React.FC = () => {
  const { activeTimer, stopTimer, isStopping } = useTimeTracking();
  const [currentDuration, setCurrentDuration] = useState(0);

  // Update current duration every second when timer is active
  useEffect(() => {
    if (activeTimer) {
      const interval = setInterval(() => {
        const startTime = new Date(activeTimer.start_time);
        const now = new Date();
        const duration = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        setCurrentDuration(duration);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [activeTimer]);

  if (!activeTimer) {
    return null;
  }

  return (
    <Card className="fixed bottom-4 right-4 z-50 shadow-lg border-2 border-green-200 bg-green-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-green-600 animate-pulse" />
            <div className="flex flex-col">
              <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300 text-xs px-2 py-1">
                Timer Active
              </Badge>
              <div className="font-mono font-bold text-green-800 text-sm mt-1">
                {formatDuration(currentDuration)}
              </div>
            </div>
          </div>
          
          <div className="border-l border-green-300 pl-3">
            <div className="text-xs text-green-700 font-medium truncate max-w-[120px]">
              {activeTimer.project_tasks?.title || 'Task'}
            </div>
            {activeTimer.description && (
              <div className="text-xs text-green-600 truncate max-w-[120px]">
                {activeTimer.description}
              </div>
            )}
          </div>
          
          <Button
            size="sm"
            onClick={() => stopTimer()}
            disabled={isStopping}
            className="bg-green-600 hover:bg-green-700 text-white h-8 px-3"
          >
            <Pause className="h-3 w-3 mr-1" />
            {isStopping ? 'Stopping...' : 'Stop'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default GlobalTimeTracker;