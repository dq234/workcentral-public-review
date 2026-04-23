
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Zap, 
  Play, 
  Pause, 
  Settings, 
  Plus,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkflowAutomation } from '@/hooks/useWorkflowAutomation';
import WorkflowList from './WorkflowList';
import { WorkflowEditor } from './WorkflowEditor';

interface WorkflowAutomationProps {
  sessionId?: string;
  className?: string;
}

export const WorkflowAutomation: React.FC<WorkflowAutomationProps> = ({
  sessionId,
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState<any>(null);
  const {
    workflows,
    activeWorkflows,
    isLoading,
    createWorkflow,
    updateWorkflow,
    executeWorkflow,
    toggleWorkflow,
    deleteWorkflow
  } = useWorkflowAutomation();

  // Show workflow panel when there are active workflows or user interactions
  useEffect(() => {
    if (activeWorkflows.length > 0) {
      setIsVisible(true);
    }
  }, [activeWorkflows]);

  const handleCreateWorkflow = async () => {
    try {
      const newWorkflow = {
        id: `workflow_${Date.now()}`,
        name: 'New Workflow',
        description: 'Automated workflow for chat interactions',
        steps: [
          {
            id: 'trigger_1',
            type: 'trigger' as const,
            config: { triggerType: 'keyword', keywords: 'hello, hi, help' }
          },
          {
            id: 'action_1',
            type: 'action' as const,
            config: { 
              actionType: 'send_message',
              message: 'Welcome! I\'m here to help you. What can I assist you with today?'
            }
          }
        ],
        active: true,
        created_at: new Date().toISOString(),
        executions: 0
      };
      
      await createWorkflow(newWorkflow);
    } catch (error) {
      console.error('Failed to create workflow:', error);
    }
  };

  const handleEditWorkflow = (workflowId: string) => {
    const workflow = workflows.find(w => w.id === workflowId);
    if (workflow) {
      setEditingWorkflow(workflow);
    }
  };

  const handleSaveWorkflow = async (workflow: any) => {
    await updateWorkflow(workflow);
    setEditingWorkflow(null);
  };

  if (!isVisible || !sessionId) {
    return null;
  }

  // Get active workflow objects
  const activeWorkflowObjects = workflows.filter(w => activeWorkflows.includes(w.id));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        className={`fixed bottom-4 left-4 z-30 w-80 ${className}`}
      >
        <Card className="bg-white shadow-lg border border-gray-200">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                Workflow Automation
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsVisible(false)}
                className="h-6 w-6 p-0"
              >
                ×
              </Button>
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {/* Active Workflows */}
            {activeWorkflowObjects.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-gray-600 mb-2">Active Workflows</h4>
                <div className="space-y-2">
                  {activeWorkflowObjects.map((workflow) => (
                    <div
                      key={workflow.id}
                      className="flex items-center justify-between p-2 bg-green-50 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        <span className="text-xs font-medium">{workflow.name}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleWorkflow(workflow.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Pause className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Available Workflows */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-medium text-gray-600">Available Workflows</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCreateWorkflow}
                  className="h-6 w-6 p-0"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>

              <ScrollArea className="h-32">
                <WorkflowList
                  workflows={workflows}
                  activeWorkflows={activeWorkflows}
                  onExecute={executeWorkflow}
                  onEdit={handleEditWorkflow}
                  onToggle={toggleWorkflow}
                  onDelete={deleteWorkflow}
                  isLoading={isLoading}
                />
              </ScrollArea>
            </div>

            {/* Quick Actions */}
            <div className="pt-2 border-t">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={handleCreateWorkflow}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Create
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                >
                  <Settings className="h-3 w-3 mr-1" />
                  Settings
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <WorkflowEditor
          workflow={editingWorkflow}
          isOpen={!!editingWorkflow}
          onClose={() => setEditingWorkflow(null)}
          onSave={handleSaveWorkflow}
        />
      </motion.div>
    </AnimatePresence>
  );
};

export default WorkflowAutomation;
