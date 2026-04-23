import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye, 
  Users, 
  Clock, 
  Star, 
  DollarSign,
  PlayCircle,
  BookOpen
} from 'lucide-react';
import { Course } from '@/types/lms';

interface CourseWithStats extends Course {
  enrollment_count?: number;
  lesson_count?: number;
  section_count?: number;
  average_rating?: number;
  completion_rate?: number;
  revenue?: number;
}

interface CourseCardProps {
  course: CourseWithStats;
  onEdit: (course: CourseWithStats) => void;
  onDelete: (courseId: string) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  onEdit,
  onDelete
}) => {
  const formatPrice = (price: number) => {
    return price === 0 ? 'Free' : `$${price}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-500';
      case 'intermediate': return 'bg-yellow-500';
      case 'advanced': return 'bg-orange-500';
      case 'expert': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'archived': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="group hover:shadow-md transition-shadow">
      {/* Course Thumbnail */}
      <div className="aspect-video relative overflow-hidden rounded-t-lg bg-gradient-to-br from-primary/20 to-primary/5">
        {course.thumbnail_url ? (
          <img 
            src={course.thumbnail_url} 
            alt={course.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen className="h-12 w-12 text-muted-foreground" />
          </div>
        )}
        
        {/* Status Badge */}
        <Badge 
          className={`absolute top-3 left-3 ${getStatusColor(course.status)}`}
          variant="secondary"
        >
          {course.status}
        </Badge>

        {/* Featured Badge */}
        {course.is_featured && (
          <Badge className="absolute top-3 right-3 bg-yellow-500 text-yellow-900">
            Featured
          </Badge>
        )}

        {/* Action Menu */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(course)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(course.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Course Content */}
      <CardContent className="p-4 space-y-3">
        {/* Title and Difficulty */}
        <div className="space-y-2">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold line-clamp-2 text-sm">{course.title}</h3>
            <div className={`w-2 h-2 rounded-full ${getDifficultyColor(course.difficulty)} flex-shrink-0 ml-2 mt-1`} />
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2">
            {course.description}
          </p>
        </div>

        {/* Tags */}
        {course.tags && course.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {course.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs px-2 py-0">
                {tag}
              </Badge>
            ))}
            {course.tags.length > 3 && (
              <Badge variant="outline" className="text-xs px-2 py-0">
                +{course.tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3 text-muted-foreground" />
            <span>{course.enrollment_count || 0} enrolled</span>
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="h-3 w-3 text-muted-foreground" />
            <span>{course.lesson_count || 0} lessons</span>
          </div>
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 text-yellow-500" />
            <span>{(course.average_rating || 0).toFixed(1)}</span>
          </div>
          <div className="flex items-center gap-1">
            <DollarSign className="h-3 w-3 text-green-500" />
            <span>${course.revenue || 0}</span>
          </div>
        </div>
      </CardContent>

      {/* Course Footer */}
      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-primary">
            {formatPrice(course.price)}
          </span>
          {course.duration && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>{course.duration}min</span>
            </div>
          )}
        </div>
        
        <Button size="sm" variant="outline" className="gap-1">
          <PlayCircle className="h-3 w-3" />
          Manage
        </Button>
      </CardFooter>
    </Card>
  );
};