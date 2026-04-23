import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Link2, AlertTriangle } from "lucide-react";
import { useTaskDependencies } from "../hooks/useTaskDependencies";
import { Task, TaskDependency } from "../types";

interface TaskDependencyManagerProps {
  task: Task;
  projectId: string;
  onUpdate?: () => void;
}

export const TaskDependencyManager: React.FC<TaskDependencyManagerProps> = ({
  task,
  projectId,
  onUpdate
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  
  const { 
    dependencies, 
    createDependency, 
    deleteDependency, 
    getAvailableDependenciesQuery,
    isCreating,
    isDeleting 
  } = useTaskDependencies(projectId);

  const { data: availableTasks = [] } = getAvailableDependenciesQuery(task.id);
  
  // Get dependencies where this task depends on others
  const taskDependencies = dependencies.filter(dep => dep.task_id === task.id);
  
  // Get dependencies where other tasks depend on this one
  const taskDependents = dependencies.filter(dep => dep.depends_on_task_id === task.id);

  const handleAddDependency = () => {
    if (!selectedTaskId) return;
    
    createDependency({
      task_id: task.id,
      depends_on_task_id: selectedTaskId,
      dependency_type: 'blocks'
    });
    
    setSelectedTaskId('');
    onUpdate?.();
  };

  const handleRemoveDependency = (dependencyId: string) => {
    deleteDependency(dependencyId);
    onUpdate?.();
  };

  const getDependencyStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success/10 text-success border-success/20';
      case 'in_progress': return 'bg-warning/10 text-warning border-warning/20';
      default: return 'bg-muted/10 text-muted-foreground border-muted/20';
    }
  };

  const hasBlockingDependencies = taskDependencies.some(
    dep => dep.depends_on_task?.status !== 'completed'
  );

  return (
    <div className="space-y-2">
      {/* Dependencies Display */}
      {taskDependencies.length > 0 && (
        <div className="space-y-1">
          <div className="text-sm font-medium text-muted-foreground flex items-center gap-1">
            <Link2 className="h-3 w-3" />
            Depends on:
          </div>
          <div className="flex flex-wrap gap-1">
            {taskDependencies.map((dep) => (
              <Badge
                key={dep.id}
                variant="outline"
                className={`text-xs ${getDependencyStatusColor(dep.depends_on_task?.status || '')}`}
              >
                {dep.depends_on_task?.title}
                <button
                  onClick={() => handleRemoveDependency(dep.id)}
                  className="ml-1 hover:text-destructive"
                  disabled={isDeleting}
                >
                  <X className="h-2 w-2" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Dependents Display */}
      {taskDependents.length > 0 && (
        <div className="space-y-1">
          <div className="text-sm font-medium text-muted-foreground flex items-center gap-1">
            <Link2 className="h-3 w-3 rotate-180" />
            Blocks:
          </div>
          <div className="flex flex-wrap gap-1">
            {taskDependents.map((dep) => (
              <Badge
                key={dep.id}
                variant="outline"
                className={`text-xs ${getDependencyStatusColor(dep.task?.status || '')}`}
              >
                {dep.task?.title}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Blocking Warning */}
      {hasBlockingDependencies && (
        <div className="flex items-center gap-1 text-xs text-warning">
          <AlertTriangle className="h-3 w-3" />
          This task is blocked by incomplete dependencies
        </div>
      )}

      {/* Add Dependency Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button 
            variant="outline" 
            size="sm" 
            className="text-xs h-6 px-2"
          >
            <Plus className="h-3 w-3 mr-1" />
            Add Dependency
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Task Dependency</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">
                Select task that "{task.title}" depends on:
              </label>
              <Select value={selectedTaskId} onValueChange={setSelectedTaskId}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Choose a task..." />
                </SelectTrigger>
                <SelectContent>
                  {availableTasks
                    .filter(t => !taskDependencies.some(dep => dep.depends_on_task_id === t.id))
                    .map((availableTask) => (
                      <SelectItem key={availableTask.id} value={availableTask.id}>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={`text-xs ${getDependencyStatusColor(availableTask.status)}`}
                          >
                            {availableTask.status}
                          </Badge>
                          {availableTask.title}
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleAddDependency}
                disabled={!selectedTaskId || isCreating}
              >
                Add Dependency
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};