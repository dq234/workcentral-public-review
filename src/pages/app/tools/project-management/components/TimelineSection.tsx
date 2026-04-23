import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, CheckCircle, Clock, AlertCircle, Circle } from 'lucide-react';
import { Project, Task, TaskStatus } from '../types';
import { format, isAfter, isBefore, startOfDay } from 'date-fns';

interface TimelineSectionProps {
  project: Project;
  tasks: Task[];
}

const TimelineSection: React.FC<TimelineSectionProps> = ({ project, tasks }) => {
  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-600" />;
      default: return <Circle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Sort tasks by due date and created date
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.due_date && b.due_date) {
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    }
    if (a.due_date && !b.due_date) return -1;
    if (!a.due_date && b.due_date) return 1;
    return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
  });

  // Get upcoming tasks (next 7 days)
  const today = startOfDay(new Date());
  const upcomingTasks = sortedTasks.filter(task => 
    task.due_date && 
    isAfter(new Date(task.due_date), today) &&
    task.status !== 'completed'
  );

  // Get overdue tasks
  const overdueTasks = sortedTasks.filter(task => 
    task.due_date && 
    isBefore(new Date(task.due_date), today) &&
    task.status !== 'completed'
  );

  // Create timeline events
  const timelineEvents = [
    ...(project.start_date ? [{
      type: 'project',
      date: project.start_date,
      title: 'Project Started',
      description: project.name,
      status: 'info' as const
    }] : []),
    ...sortedTasks.map(task => ({
      type: 'task',
      date: task.due_date || task.created_at || '',
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority
    })),
    ...(project.end_date ? [{
      type: 'project',
      date: project.end_date,
      title: 'Project Deadline',
      description: project.name,
      status: 'deadline' as const
    }] : [])
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-6">
      {/* Project Timeline Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-green-600" />
              Project Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {project.start_date && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Start Date:</span>
                  <span className="text-sm font-medium">
                    {format(new Date(project.start_date), 'MMM dd, yyyy')}
                  </span>
                </div>
              )}
              {project.end_date && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">End Date:</span>
                  <span className="text-sm font-medium">
                    {format(new Date(project.end_date), 'MMM dd, yyyy')}
                  </span>
                </div>
              )}
              {project.start_date && project.end_date && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Duration:</span>
                  <span className="text-sm font-medium">
                    {Math.ceil(
                      (new Date(project.end_date).getTime() - new Date(project.start_date).getTime()) / 
                      (1000 * 60 * 60 * 24)
                    )} days
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <AlertCircle className="h-5 w-5 mr-2 text-red-600" />
              Overdue Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 mb-2">
              {overdueTasks.length}
            </div>
            {overdueTasks.length > 0 ? (
              <div className="space-y-2">
                {overdueTasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="text-sm">
                    <div className="font-medium">{task.title}</div>
                    <div className="text-gray-500">
                      Due: {format(new Date(task.due_date!), 'MMM dd')}
                    </div>
                  </div>
                ))}
                {overdueTasks.length > 3 && (
                  <div className="text-sm text-gray-500">
                    +{overdueTasks.length - 3} more
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No overdue tasks</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Clock className="h-5 w-5 mr-2 text-blue-600" />
              Upcoming Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 mb-2">
              {upcomingTasks.length}
            </div>
            {upcomingTasks.length > 0 ? (
              <div className="space-y-2">
                {upcomingTasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="text-sm">
                    <div className="font-medium">{task.title}</div>
                    <div className="text-gray-500">
                      Due: {format(new Date(task.due_date!), 'MMM dd')}
                    </div>
                  </div>
                ))}
                {upcomingTasks.length > 3 && (
                  <div className="text-sm text-gray-500">
                    +{upcomingTasks.length - 3} more
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No upcoming tasks</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Timeline View */}
      <Card>
        <CardHeader>
          <CardTitle>Project Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
            
            <div className="space-y-6">
              {timelineEvents.map((event, index) => (
                <div key={index} className="relative flex items-start space-x-4">
                  {/* Timeline dot */}
                  <div className={`
                    relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white
                    ${event.type === 'project' 
                      ? event.status === 'deadline' 
                        ? 'bg-red-100 text-red-600' 
                        : 'bg-blue-100 text-blue-600'
                      : event.status === 'completed' 
                        ? 'bg-green-100 text-green-600'
                        : 'bg-gray-100 text-gray-600'
                    }
                  `}>
                    {event.type === 'project' ? (
                      <Calendar className="h-4 w-4" />
                    ) : (
                      getStatusIcon(event.status as TaskStatus)
                    )}
                  </div>
                  
                  {/* Event content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{event.title}</h4>
                      <div className="flex items-center space-x-2">
                        {event.type === 'task' && (
                          <Badge className={getStatusColor(event.status as TaskStatus)}>
                            {event.status}
                          </Badge>
                        )}
                        <span className="text-sm text-gray-500">
                          {format(new Date(event.date), 'MMM dd, yyyy')}
                        </span>
                      </div>
                    </div>
                    
                    {event.description && (
                      <p className="text-sm text-gray-600 mt-1">
                        {event.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              
              {timelineEvents.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No timeline events available
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TimelineSection;