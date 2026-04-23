import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Workflow, Play, Pause, Settings, ChevronRight, Clock, CheckCircle } from 'lucide-react';

interface WorkflowRule {
  id: string;
  name: string;
  description: string;
  trigger: string;
  actions: string[];
  isActive: boolean;
  executionCount: number;
  successRate: number;
  department: string;
}

const initialWorkflows: WorkflowRule[] = [];

interface WorkflowAutomationProps {
  department?: string;
  className?: string;
}

const WorkflowAutomation: React.FC<WorkflowAutomationProps> = ({ 
  department,
  className 
}) => {
  const [workflows, setWorkflows] = useState<WorkflowRule[]>(initialWorkflows);

  const filteredWorkflows = department 
    ? workflows.filter(w => w.department === department)
    : workflows;

  const toggleWorkflow = (id: string) => {
    setWorkflows(prev => prev.map(w => 
      w.id === id ? { ...w, isActive: !w.isActive } : w
    ));
  };

  const getStatusColor = (successRate: number) => {
    if (successRate >= 95) return 'text-green-500';
    if (successRate >= 85) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Workflow className="h-5 w-5 text-primary" />
          Workflow Automation
        </CardTitle>
        <CardDescription>
          Intelligent automation rules for streamlined operations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {filteredWorkflows.map((workflow) => (
          <div key={workflow.id} className="border rounded-lg p-4 space-y-3 hover-scale">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium">{workflow.name}</h4>
                  <Badge variant="outline" className="text-xs">
                    {workflow.department}
                  </Badge>
                  {workflow.isActive ? (
                    <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                      <Play className="h-3 w-3 mr-1" />
                      Active
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <Pause className="h-3 w-3 mr-1" />
                      Paused
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{workflow.description}</p>
              </div>
              <Switch
                checked={workflow.isActive}
                onCheckedChange={() => toggleWorkflow(workflow.id)}
              />
            </div>

            {/* Workflow Flow */}
            <div className="bg-muted/50 rounded-lg p-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-primary">Trigger:</span>
                <Badge variant="outline">{workflow.trigger}</Badge>
              </div>
              <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                {workflow.actions.map((action, index) => (
                  <React.Fragment key={index}>
                    <span>{action}</span>
                    {index < workflow.actions.length - 1 && (
                      <ChevronRight className="h-3 w-3" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">Executions</div>
                <div className="font-medium">{workflow.executionCount}</div>
              </div>
              <div>
                <div className="text-muted-foreground">Success Rate</div>
                <div className={`font-medium ${getStatusColor(workflow.successRate)}`}>
                  {workflow.successRate}%
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Status</div>
                <Progress value={workflow.successRate} className="h-2 mt-1" />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2 border-t">
              <Button variant="outline" size="sm">
                <Settings className="h-3 w-3 mr-1" />
                Configure
              </Button>
              <Button variant="outline" size="sm">
                <Clock className="h-3 w-3 mr-1" />
                History
              </Button>
              <Button variant="outline" size="sm">
                <CheckCircle className="h-3 w-3 mr-1" />
                Test Run
              </Button>
            </div>
          </div>
        ))}

        {filteredWorkflows.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Workflow className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No automation workflows configured for this department.</p>
            <Button variant="outline" className="mt-2">
              Create Workflow
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WorkflowAutomation;