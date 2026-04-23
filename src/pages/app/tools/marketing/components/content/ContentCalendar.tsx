
import React from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  PlusCircle, 
  MoreHorizontal,
  Clock,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { ContentItem } from '../../types';
import { format, isSameDay } from 'date-fns';

interface ContentCalendarDayProps {
  day: Date;
  items: ContentItem[];
  onOpenCreateDialog: () => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'complete':
      return 'bg-green-100 text-green-800';
    case 'inProgress':
      return 'bg-blue-100 text-blue-800';
    case 'notStarted':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getStatusDisplay = (status: string) => {
  switch (status) {
    case 'complete':
      return 'Complete';
    case 'inProgress':
      return 'In Progress';
    case 'notStarted':
      return 'Not Started';
    default:
      return status;
  }
};

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'blog':
      return '📝';
    case 'video':
      return '🎬';
    case 'email':
      return '📧';
    case 'graphic':
      return '🖼️';
    default:
      return '📄';
  }
};

const ContentCalendarDay: React.FC<ContentCalendarDayProps> = ({ day, items, onOpenCreateDialog }) => {
  return (
    <div className="min-h-[400px] relative">
      <div className="text-center py-2 bg-muted rounded-t-md font-medium">
        {format(day, 'EEE')}
        <div className="text-sm">{format(day, 'MMM d')}</div>
      </div>
      <div className="p-2 border rounded-b-md space-y-2 min-h-[360px]">
        {items.length > 0 ? (
          items.map(item => (
            <Card key={item.id} className="p-2 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-1 text-sm font-medium mb-1">
                    <span>{getTypeIcon(item.type)}</span> {item.title}
                  </div>
                  <div className="flex flex-wrap gap-1 mb-1">
                    {item.tags.map((tag, tagIndex) => (
                      <Badge key={tagIndex} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {format(new Date(item.dueDate), 'h:mm a')}
                  </div>
                  <div className="text-xs flex items-center gap-1 mt-1">
                    <span className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center text-white text-[10px]">
                      {item.assignee.charAt(0)}
                    </span>
                    {item.assignee}
                  </div>
                </div>
                <div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Mark as Complete</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div className="mt-1">
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded-sm text-xs font-medium ${getStatusColor(item.status)}`}>
                  {item.status === 'complete' ? <CheckCircle2 className="h-3 w-3 mr-1" /> : 
                   item.status === 'inProgress' ? <Clock className="h-3 w-3 mr-1" /> :
                   <XCircle className="h-3 w-3 mr-1" />}
                  {getStatusDisplay(item.status)}
                </span>
              </div>
            </Card>
          ))
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
            <Button 
              variant="ghost" 
              size="sm" 
              className="border border-dashed border-muted-foreground/20 h-14"
              onClick={onOpenCreateDialog}
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Add
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

interface ContentCalendarProps {
  days: Date[];
  contentItems: ContentItem[];
  onOpenCreateDialog: () => void;
}

export const ContentCalendar: React.FC<ContentCalendarProps> = ({ days, contentItems, onOpenCreateDialog }) => {
  const getItemsForDate = (date: Date) => {
    return contentItems.filter(item => 
      isSameDay(new Date(item.dueDate), date)
    );
  };

  return (
    <div className="grid grid-cols-7 gap-4">
      {days.map((day, index) => (
        <ContentCalendarDay 
          key={index} 
          day={day} 
          items={getItemsForDate(day)} 
          onOpenCreateDialog={onOpenCreateDialog} 
        />
      ))}
    </div>
  );
};
