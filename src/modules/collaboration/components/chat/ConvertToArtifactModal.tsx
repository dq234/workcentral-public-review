import { useState } from 'react';
import { format } from 'date-fns';
import { Loader2, CheckSquare, Ticket, AlertTriangle, Calendar, User } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { CollabMessage } from '../../types';
import type { LinkTargetType } from '../../hooks/useCollabLinks';

interface ConvertToArtifactModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  message: CollabMessage;
  defaultType?: LinkTargetType;
  onCreateTask: (payload: {
    title: string;
    description?: string;
    priority?: string;
    due_date?: string;
  }) => void;
  onCreateTicket: (payload: {
    title: string;
    description?: string;
    priority?: string;
    category?: string;
  }) => void;
  onCreateIncident: (payload: {
    title: string;
    description?: string;
    severity?: string;
  }) => void;
  isLoading?: boolean;
}

export function ConvertToArtifactModal({
  open,
  onOpenChange,
  message,
  defaultType = 'task',
  onCreateTask,
  onCreateTicket,
  onCreateIncident,
  isLoading,
}: ConvertToArtifactModalProps) {
  const [activeTab, setActiveTab] = useState<LinkTargetType>(defaultType);

  // Form states
  const [title, setTitle] = useState(
    message.content.length > 60
      ? message.content.slice(0, 57) + '...'
      : message.content
  );
  const [description, setDescription] = useState(
    `From chat message by ${message.sender?.full_name || 'User'} on ${format(
      new Date(message.created_at),
      'MMM d, yyyy h:mm a'
    )}:\n\n"${message.content}"`
  );
  const [priority, setPriority] = useState('medium');
  const [severity, setSeverity] = useState('medium');
  const [category, setCategory] = useState('general');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = () => {
    if (activeTab === 'task') {
      onCreateTask({
        title,
        description,
        priority,
        due_date: dueDate || undefined,
      });
    } else if (activeTab === 'ticket') {
      onCreateTicket({
        title,
        description,
        priority,
        category,
      });
    } else if (activeTab === 'incident') {
      onCreateIncident({
        title,
        description,
        severity,
      });
    }
  };

  const getIcon = (type: LinkTargetType) => {
    switch (type) {
      case 'task':
        return <CheckSquare className="h-4 w-4" />;
      case 'ticket':
        return <Ticket className="h-4 w-4" />;
      case 'incident':
        return <AlertTriangle className="h-4 w-4" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Convert Message to Artifact</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as LinkTargetType)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="task" className="gap-2">
              <CheckSquare className="h-4 w-4" />
              Task
            </TabsTrigger>
            <TabsTrigger value="ticket" className="gap-2">
              <Ticket className="h-4 w-4" />
              Ticket
            </TabsTrigger>
            <TabsTrigger value="incident" className="gap-2">
              <AlertTriangle className="h-4 w-4" />
              Incident
            </TabsTrigger>
          </TabsList>

          {/* Task Form */}
          <TabsContent value="task" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="task-title">Title</Label>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-desc">Description</Label>
              <Textarea
                id="task-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="due-date">Due Date</Label>
                <Input
                  id="due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>
          </TabsContent>

          {/* Ticket Form */}
          <TabsContent value="ticket" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="ticket-title">Title</Label>
              <Input
                id="ticket-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ticket title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ticket-desc">Description</Label>
              <Textarea
                id="ticket-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="billing">Billing</SelectItem>
                    <SelectItem value="feature_request">Feature Request</SelectItem>
                    <SelectItem value="bug">Bug Report</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>

          {/* Incident Form */}
          <TabsContent value="incident" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="incident-title">Title</Label>
              <Input
                id="incident-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Incident title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="incident-desc">Description</Label>
              <Textarea
                id="incident-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>
            <div className="space-y-2">
              <Label>Severity</Label>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || !title.trim()}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
