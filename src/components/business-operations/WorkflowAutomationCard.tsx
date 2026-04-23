import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  Play,
  Pause,
  Settings,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle,
  Zap,
  TrendingUp
} from "lucide-react";

interface WorkflowAutomationCardProps {
  workflow: {
    id: string;
    name: string;
    description: string;
    status: 'active' | 'paused' | 'draft';
    automation_level: number;
    last_run: string;
    success_rate: number;
    category: string;
    runs_today: number;
    time_saved_hours: number;
  };
  onToggleStatus: (id: string) => void;
  onConfigure: (id: string) => void;
  onViewAnalytics: (id: string) => void;
}

const WorkflowAutomationCard: React.FC<WorkflowAutomationCardProps> = ({
  workflow,
  onToggleStatus,
  onConfigure,
  onViewAnalytics
}) => {
  const { toast } = useToast();
  const [isRunning, setIsRunning] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'draft':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleManualRun = async () => {
    setIsRunning(true);
    toast({
      title: "Workflow Started",
      description: `Running ${workflow.name}...`
    });

    // Simulate workflow execution
    setTimeout(() => {
      setIsRunning(false);
      toast({
        title: "Workflow Completed",
        description: `${workflow.name} executed successfully`,
      });
    }, 3000);
  };

  const getSuccessRateColor = (rate: number) => {
    if (rate >= 95) return 'text-green-600';
    if (rate >= 85) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <CardTitle className="text-lg">{workflow.name}</CardTitle>
              <Badge className={getStatusColor(workflow.status)}>
                {workflow.status}
              </Badge>
              <Badge variant="outline">{workflow.category}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {workflow.description}
            </p>
          </div>
          <Switch
            checked={workflow.status === 'active'}
            onCheckedChange={() => onToggleStatus(workflow.id)}
            disabled={isRunning}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Automation Level */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Automation Level</span>
            <span className="text-sm font-bold">{workflow.automation_level}%</span>
          </div>
          <Progress value={workflow.automation_level} className="h-2" />
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">
              {workflow.success_rate}%
            </div>
            <div className="text-xs text-muted-foreground">Success Rate</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">
              {workflow.runs_today}
            </div>
            <div className="text-xs text-muted-foreground">Runs Today</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-purple-600">
              {workflow.time_saved_hours}h
            </div>
            <div className="text-xs text-muted-foreground">Time Saved</div>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-2">
            {workflow.status === 'active' ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-yellow-600" />
            )}
            <span className="text-sm">Last run: {workflow.last_run}</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-green-600" />
            <span className={`text-sm font-medium ${getSuccessRateColor(workflow.success_rate)}`}>
              {workflow.success_rate >= 95 ? 'Excellent' : 
               workflow.success_rate >= 85 ? 'Good' : 'Needs attention'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleManualRun}
            disabled={isRunning || workflow.status === 'paused'}
            className="flex-1"
          >
            {isRunning ? (
              <>
                <Clock className="h-3 w-3 mr-1 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="h-3 w-3 mr-1" />
                Run Now
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewAnalytics(workflow.id)}
          >
            <BarChart3 className="h-3 w-3 mr-1" />
            Analytics
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onConfigure(workflow.id)}
          >
            <Settings className="h-3 w-3" />
          </Button>
        </div>

        {/* Quick Insights */}
        {workflow.automation_level < 50 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
            <div className="flex items-start gap-2">
              <Zap className="h-4 w-4 text-blue-600 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-blue-900">
                  Automation Opportunity
                </div>
                <div className="text-xs text-blue-700">
                  This workflow can be further automated to save more time
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WorkflowAutomationCard;