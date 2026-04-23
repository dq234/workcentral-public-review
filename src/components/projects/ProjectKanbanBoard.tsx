import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  MoreHorizontal, 
  Plus, 
  Clock, 
  MessageSquare, 
  Paperclip,
  User,
  Flag,
  Calendar
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignee?: {
    name: string;
    avatar?: string;
  };
  dueDate?: string;
  timeEstimate?: number;
  timeSpent?: number;
  comments?: number;
  attachments?: number;
  tags?: string[];
  project: string;
}

interface Column {
  id: string;
  title: string;
  tasks: Task[];
  color: string;
}

const initialColumns: Column[] = [
  {
    id: 'todo',
    title: 'To Do',
    color: 'bg-gray-100',
    tasks: [
      {
        id: '1',
        title: 'Design new landing page',
        priority: 'high',
        assignee: { name: 'John Doe', avatar: '' },
        dueDate: '2024-01-15',
        timeEstimate: 8,
        timeSpent: 2,
        comments: 3,
        attachments: 2,
        tags: ['design', 'frontend'],
        project: 'Website Redesign'
      },
      {
        id: '2',
        title: 'Setup database schema',
        priority: 'critical',
        assignee: { name: 'Jane Smith', avatar: '' },
        dueDate: '2024-01-12',
        timeEstimate: 4,
        timeSpent: 0,
        comments: 1,
        attachments: 0,
        tags: ['backend', 'database'],
        project: 'API Development'
      }
    ]
  },
  {
    id: 'in_progress',
    title: 'In Progress',
    color: 'bg-blue-100',
    tasks: [
      {
        id: '3',
        title: 'Implement user authentication',
        priority: 'high',
        assignee: { name: 'Mike Johnson', avatar: '' },
        dueDate: '2024-01-18',
        timeEstimate: 12,
        timeSpent: 6,
        comments: 5,
        attachments: 1,
        tags: ['auth', 'security'],
        project: 'User Management'
      }
    ]
  },
  {
    id: 'review',
    title: 'Review',
    color: 'bg-yellow-100',
    tasks: [
      {
        id: '4',
        title: 'Code review for payment integration',
        priority: 'medium',
        assignee: { name: 'Sarah Wilson', avatar: '' },
        dueDate: '2024-01-14',
        timeEstimate: 2,
        timeSpent: 1,
        comments: 2,
        attachments: 0,
        tags: ['payment', 'review'],
        project: 'E-commerce'
      }
    ]
  },
  {
    id: 'completed',
    title: 'Completed',
    color: 'bg-green-100',
    tasks: [
      {
        id: '5',
        title: 'Setup CI/CD pipeline',
        priority: 'medium',
        assignee: { name: 'Tom Brown', avatar: '' },
        dueDate: '2024-01-10',
        timeEstimate: 6,
        timeSpent: 5,
        comments: 4,
        attachments: 3,
        tags: ['devops', 'automation'],
        project: 'Infrastructure'
      }
    ]
  }
];

const getPriorityColor = (priority: Task['priority']) => {
  switch (priority) {
    case 'critical': return 'bg-red-500';
    case 'high': return 'bg-orange-500';
    case 'medium': return 'bg-yellow-500';
    case 'low': return 'bg-green-500';
    default: return 'bg-gray-500';
  }
};

const TaskCard: React.FC<{ task: Task; index: number }> = ({ task, index }) => {
  const progressPercentage = task.timeEstimate ? (task.timeSpent! / task.timeEstimate) * 100 : 0;
  
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`mb-3 cursor-move transition-shadow hover:shadow-md ${
            snapshot.isDragging ? 'shadow-lg rotate-2' : ''
          }`}
        >
          <CardContent className="p-4">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)}`} />
                <Badge variant="outline" className="text-xs">
                  {task.project}
                </Badge>
              </div>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </div>

            {/* Title */}
            <h4 className="font-medium text-sm mb-2 leading-tight">
              {task.title}
            </h4>

            {/* Tags */}
            {task.tags && task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {task.tags.map((tag, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs px-2 py-0">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Progress */}
            {task.timeEstimate && (
              <div className="mb-3">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Progress</span>
                  <span>{task.timeSpent}h / {task.timeEstimate}h</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                {task.dueDate && (
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                )}
                {task.comments && task.comments > 0 && (
                  <div className="flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" />
                    {task.comments}
                  </div>
                )}
                {task.attachments && task.attachments > 0 && (
                  <div className="flex items-center gap-1">
                    <Paperclip className="h-3 w-3" />
                    {task.attachments}
                  </div>
                )}
              </div>
              
              {task.assignee && (
                <Avatar className="h-6 w-6">
                  <AvatarImage src={task.assignee.avatar} />
                  <AvatarFallback className="text-xs">
                    {task.assignee.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </Draggable>
  );
};

export const ProjectKanbanBoard: React.FC = () => {
  const [columns, setColumns] = useState<Column[]>(initialColumns);

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const { source, destination } = result;
    
    if (source.droppableId === destination.droppableId) {
      // Reordering within the same column
      const column = columns.find(col => col.id === source.droppableId);
      if (!column) return;

      const newTasks = Array.from(column.tasks);
      const [reorderedTask] = newTasks.splice(source.index, 1);
      newTasks.splice(destination.index, 0, reorderedTask);

      setColumns(columns.map(col => 
        col.id === source.droppableId 
          ? { ...col, tasks: newTasks }
          : col
      ));
    } else {
      // Moving between columns
      const sourceColumn = columns.find(col => col.id === source.droppableId);
      const destColumn = columns.find(col => col.id === destination.droppableId);
      
      if (!sourceColumn || !destColumn) return;

      const sourceTasks = Array.from(sourceColumn.tasks);
      const destTasks = Array.from(destColumn.tasks);
      const [movedTask] = sourceTasks.splice(source.index, 1);
      destTasks.splice(destination.index, 0, movedTask);

      setColumns(columns.map(col => {
        if (col.id === source.droppableId) {
          return { ...col, tasks: sourceTasks };
        }
        if (col.id === destination.droppableId) {
          return { ...col, tasks: destTasks };
        }
        return col;
      }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Board Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Project Kanban Board</h2>
          <p className="text-muted-foreground">Drag and drop tasks to update their status</p>
        </div>
        <Button size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Task
        </Button>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {columns.map(column => (
            <div key={column.id} className="space-y-4">
              {/* Column Header */}
              <div className={`p-3 rounded-lg ${column.color}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">{column.title}</h3>
                  <Badge variant="secondary" className="text-xs">
                    {column.tasks.length}
                  </Badge>
                </div>
              </div>

              {/* Tasks */}
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`min-h-[200px] space-y-2 p-2 rounded-lg transition-colors ${
                      snapshot.isDraggingOver ? 'bg-muted/50' : 'bg-transparent'
                    }`}
                  >
                    {column.tasks.map((task, index) => (
                      <TaskCard key={task.id} task={task} index={index} />
                    ))}
                    {provided.placeholder}
                    
                    {/* Add Task Button */}
                    <Button 
                      variant="ghost" 
                      className="w-full h-12 border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Task
                    </Button>
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};