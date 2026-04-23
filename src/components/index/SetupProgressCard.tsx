
import React, { useEffect, useState } from 'react';
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface SetupProgressProps {
  setupProgress: {
    completed: string[];
    steps: string[];
  };
}

const SetupProgressCard = ({ setupProgress }: SetupProgressProps) => {
  const [progress, setProgress] = useState(0);
  const targetProgress = Math.round(
    (setupProgress.completed.length / setupProgress.steps.length) * 100
  );
  
  useEffect(() => {
    // Animate progress bar from 0 to the target value
    const timer = setTimeout(() => {
      setProgress(targetProgress);
    }, 400);
    
    return () => clearTimeout(timer);
  }, [targetProgress]);
  
  return (
    <Card className="p-6 transition-all duration-300 hover:shadow-md dark:bg-gray-800 dark:border-gray-700 animate-fade-in">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium dark:text-white">Workspace Setup Progress</h3>
          <span className="text-sm text-muted-foreground dark:text-gray-400">
            {targetProgress}% Complete
          </span>
        </div>
        <Progress
          value={progress}
          className="h-2 dark:bg-gray-700 transition-all duration-1000"
        />
      </div>
    </Card>
  );
};

export default SetupProgressCard;
