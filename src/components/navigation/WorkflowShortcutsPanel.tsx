import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Workflow, 
  Play, 
  Check, 
  Clock, 
  SkipForward as Skip, 
  X,
  ArrowRight,
  Zap,
  Users,
  TrendingUp,
  ChevronRight
} from 'lucide-react';
import { useWorkflowShortcuts } from '@/hooks/useWorkflowShortcuts';
import { useLocation } from 'react-router-dom';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { cn } from '@/lib/utils';

interface WorkflowShortcutsPanelProps {
  className?: string;
}

export const WorkflowShortcutsPanel: React.FC<WorkflowShortcutsPanelProps> = ({ className }) => {
  const location = useLocation();
  const { currentUserRole } = useUnifiedRoleAccess();
  const {
    workflowTemplates,
    activeWorkflows,
    startWorkflow,
    completeStep,
    skipStep,
    cancelWorkflow,
    getSuggestedWorkflows
  } = useWorkflowShortcuts();

  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const suggestedWorkflows = getSuggestedWorkflows(location.pathname, currentUserRole || '', []);

  const getWorkflowIcon = (category: string) => {
    switch (category) {
      case 'sales': return TrendingUp;
      case 'finance': return Workflow;
      case 'support': return Users;
      case 'hr': return Users;
      case 'project': return Workflow;
      default: return Workflow;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'sales': return 'text-emerald-600 bg-emerald-50';
      case 'finance': return 'text-blue-600 bg-blue-50';
      case 'support': return 'text-orange-600 bg-orange-50';
      case 'hr': return 'text-purple-600 bg-purple-50';
      case 'project': return 'text-cyan-600 bg-cyan-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const renderWorkflowProgress = (workflow: any) => {
    const completedSteps = workflow.steps.filter((s: any) => s.status === 'completed').length;
    const totalSteps = workflow.steps.length;
    const progress = (completedSteps / totalSteps) * 100;

    return (
      <Card key={workflow.id} className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">{workflow.name}</CardTitle>
            <div className="flex gap-2">
              <Badge variant="outline" className="text-xs">
                {completedSteps}/{totalSteps}
              </Badge>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => cancelWorkflow(workflow.id)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </CardHeader>

        <CardContent className="space-y-2">
          {workflow.steps.slice(0, 3).map((step: any, index: number) => (
            <div 
              key={step.id}
              className={cn(
                "flex items-center justify-between p-2 rounded border",
                step.status === 'completed' && "bg-emerald-50 border-emerald-200",
                step.status === 'pending' && "bg-blue-50 border-blue-200",
                step.status === 'skipped' && "bg-gray-50 border-gray-200"
              )}
            >
              <div className="flex items-center gap-2">
                {step.status === 'completed' && <Check className="h-4 w-4 text-emerald-600" />}
                {step.status === 'pending' && <Clock className="h-4 w-4 text-blue-600" />}
                {step.status === 'skipped' && <Skip className="h-4 w-4 text-gray-600" />}
                <span className="text-sm">{step.title}</span>
              </div>
              
              {step.status === 'pending' && (
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => completeStep(workflow.id, step.id)}
                  >
                    <Check className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => skipStep(workflow.id, step.id)}
                  >
                    <Skip className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          ))}

          {workflow.steps.length > 3 && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="w-full">
                  View all {workflow.steps.length} steps <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{workflow.name}</DialogTitle>
                </DialogHeader>
                <ScrollArea className="max-h-96">
                  <div className="space-y-3">
                    {workflow.steps.map((step: any, index: number) => (
                      <div 
                        key={step.id}
                        className={cn(
                          "flex items-center justify-between p-3 rounded border",
                          step.status === 'completed' && "bg-emerald-50 border-emerald-200",
                          step.status === 'pending' && "bg-blue-50 border-blue-200",
                          step.status === 'skipped' && "bg-gray-50 border-gray-200"
                        )}
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            {step.status === 'completed' && <Check className="h-4 w-4 text-emerald-600" />}
                            {step.status === 'pending' && <Clock className="h-4 w-4 text-blue-600" />}
                            {step.status === 'skipped' && <Skip className="h-4 w-4 text-gray-600" />}
                            <span className="font-medium">{step.title}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{step.description}</p>
                        </div>
                        
                        {step.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => completeStep(workflow.id, step.id)}
                            >
                              Complete
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => skipStep(workflow.id, step.id)}
                            >
                              Skip
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Active Workflows */}
      {activeWorkflows.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Workflow className="h-5 w-5 text-primary" />
            Active Workflows
          </h3>
          {activeWorkflows.map(renderWorkflowProgress)}
        </div>
      )}

      {/* Suggested Workflows */}
      {suggestedWorkflows.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Suggested for Current Context
          </h3>
          <div className="grid gap-3">
            {suggestedWorkflows.map((template) => {
              const Icon = getWorkflowIcon(template.category);
              const colorClass = getCategoryColor(template.category);
              
              return (
                <Card key={template.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn("p-2 rounded", colorClass)}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">{template.name}</h4>
                          <p className="text-xs text-muted-foreground">
                            {template.description}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {template.estimatedTime}
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              {template.steps.length} steps
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <Button
                        size="sm"
                        onClick={() => startWorkflow(template.id)}
                        className="shrink-0"
                      >
                        <Play className="h-3 w-3 mr-1" />
                        Start
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* All Available Workflows */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Workflow className="h-5 w-5 text-primary" />
          All Workflows
        </h3>
        
        <div className="grid gap-3">
          {workflowTemplates
            .filter(template => !suggestedWorkflows.find(s => s.id === template.id))
            .map((template) => {
              const Icon = getWorkflowIcon(template.category);
              const colorClass = getCategoryColor(template.category);
              
              return (
                <Dialog key={template.id}>
                  <DialogTrigger asChild>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={cn("p-2 rounded", colorClass)}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div>
                              <h4 className="font-medium text-sm">{template.name}</h4>
                              <p className="text-xs text-muted-foreground">
                                {template.description}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {template.estimatedTime}
                                </Badge>
                                <Badge variant="secondary" className="text-xs">
                                  {template.departments.join(', ')}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  </DialogTrigger>
                  
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Icon className="h-5 w-5" />
                        {template.name}
                      </DialogTitle>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                      <p className="text-muted-foreground">{template.description}</p>
                      
                      <div className="flex gap-2">
                        <Badge variant="outline">{template.estimatedTime}</Badge>
                        <Badge variant="secondary">{template.steps.length} steps</Badge>
                        <Badge>{template.category}</Badge>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-2">Workflow Steps:</h4>
                        <div className="space-y-2">
                          {template.steps.map((step, index) => (
                            <div key={step.id} className="flex items-center gap-3 p-2 border rounded">
                              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center">
                                {index + 1}
                              </div>
                              <div>
                                <div className="font-medium text-sm">{step.title}</div>
                                <div className="text-xs text-muted-foreground">{step.description}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <Button
                        className="w-full"
                        onClick={() => {
                          startWorkflow(template.id);
                          setSelectedWorkflow(null);
                        }}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Start Workflow
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              );
            })}
        </div>
      </div>

      {activeWorkflows.length === 0 && suggestedWorkflows.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Workflow className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-medium mb-2">No Active Workflows</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Start a workflow to streamline your cross-department processes
            </p>
            <Button onClick={() => startWorkflow('lead-to-customer')}>
              <Play className="h-4 w-4 mr-2" />
              Start Sample Workflow
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};