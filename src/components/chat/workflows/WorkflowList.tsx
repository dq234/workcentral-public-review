
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Edit, Trash2, Play, Workflow } from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  description: string;
  active: boolean;
  steps: any[];
  created_at: string;
  executions?: number;
}

interface WorkflowListProps {
  workflows: Workflow[];
  activeWorkflows: string[];
  onEdit: (workflowId: string) => void;
  onToggle: (workflowId: string) => void;
  onDelete: (workflowId: string) => void;
  onExecute: (workflowId: string) => void;
  isLoading?: boolean;
}

export const WorkflowList: React.FC<WorkflowListProps> = ({
  workflows,
  activeWorkflows,
  onEdit,
  onToggle,
  onDelete,
  onExecute,
  isLoading = false
}) => {
  if (workflows.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="p-8 text-center">
          <Workflow className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="font-medium mb-2">No workflows yet</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Create your first workflow to automate chat interactions
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {workflows.map((workflow) => (
        <Card key={workflow.id} className="transition-all hover:shadow-md">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CardTitle className="text-lg">{workflow.name}</CardTitle>
                <Badge 
                  variant={activeWorkflows.includes(workflow.id) ? 'default' : 'secondary'}
                  className={activeWorkflows.includes(workflow.id) ? 'bg-green-500' : ''}
                >
                  {activeWorkflows.includes(workflow.id) ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={activeWorkflows.includes(workflow.id)}
                  onCheckedChange={() => onToggle(workflow.id)}
                  disabled={isLoading}
                />
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {workflow.description || 'No description provided'}
            </p>
            
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <span className="text-muted-foreground">
                  {workflow.steps.length} step{workflow.steps.length !== 1 ? 's' : ''}
                </span>
                <span className="text-muted-foreground">
                  {workflow.executions || 0} executions
                </span>
                <span className="text-muted-foreground">
                  Created {new Date(workflow.created_at).toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onExecute(workflow.id)}
                  disabled={isLoading}
                >
                  <Play className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onEdit(workflow.id)}
                  disabled={isLoading}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onDelete(workflow.id)}
                  disabled={isLoading}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default WorkflowList;
