
import React from 'react';
import { TableCell, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Check, Edit, Eye, MoreHorizontal, Trash, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Lesson } from '@/types/lms';
import LessonTypeBadge from './LessonTypeBadge';
import LessonTypeIcon from './LessonTypeIcon';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from 'sonner';

interface LessonTableRowProps {
  lesson: Lesson;
  formatDate: (dateString: string) => string;
  sectionTitle: string;
  courseTitle: string;
}

const LessonTableRow: React.FC<LessonTableRowProps> = ({ 
  lesson, 
  formatDate, 
  sectionTitle,
  courseTitle
}) => {
  const handleDelete = () => {
    // Implement actual delete logic here
    toast.success(`Lesson "${lesson.title}" deleted successfully`);
  };

  const handleDuplicate = () => {
    // Implement duplicate logic here
    toast.success(`Lesson "${lesson.title}" duplicated successfully`);
  };

  return (
    <TableRow key={lesson.id} className="hover:bg-muted/50">
      <TableCell>
        <div className="flex flex-col">
          <Link 
            to={`/admin/lessons/${lesson.id}`} 
            className="font-medium hover:underline text-primary"
          >
            {lesson.title}
          </Link>
          <span className="text-xs text-muted-foreground mt-1">{courseTitle}</span>
        </div>
      </TableCell>
      <TableCell>
        <LessonTypeBadge type={lesson.lesson_type} />
      </TableCell>
      <TableCell>
        <div className="max-w-[200px] truncate" title={sectionTitle}>
          {sectionTitle}
        </div>
      </TableCell>
      <TableCell className="text-center">{lesson.position}</TableCell>
      <TableCell className="text-center">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex justify-center">
                {lesson.is_free ? (
                  <Check className="h-5 w-5 text-green-500" />
                ) : (
                  <X className="h-5 w-5 text-gray-400" />
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              {lesson.is_free ? 'Free preview available' : 'Premium content'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </TableCell>
      <TableCell>{formatDate(lesson.created_at)}</TableCell>
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link to={`/admin/lessons/${lesson.id}`} className="cursor-pointer">
                <Eye className="h-4 w-4 mr-2" />
                View
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to={`/admin/lessons/${lesson.id}/edit`} className="cursor-pointer">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDuplicate} className="cursor-pointer">
              <LessonTypeIcon type={lesson.lesson_type} className="mr-2" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleDelete}
              className="cursor-pointer text-destructive focus:text-destructive"
            >
              <Trash className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
};

export default LessonTableRow;
