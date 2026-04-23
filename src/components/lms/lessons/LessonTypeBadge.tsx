
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { LessonType } from '@/types/lms';
import { 
  FileVideo, FileText, BookText, File, Calendar, BookOpen
} from 'lucide-react';

interface LessonTypeBadgeProps {
  type: LessonType;
  size?: 'sm' | 'default';
}

const LessonTypeBadge: React.FC<LessonTypeBadgeProps> = ({ type, size = 'default' }) => {
  const getTypeConfig = () => {
    switch (type) {
      case 'video':
        return { 
          icon: <FileVideo className="h-3.5 w-3.5 mr-1" />, 
          label: 'Video',
          className: 'bg-blue-500 hover:bg-blue-600'
        };
      case 'text':
        return { 
          icon: <FileText className="h-3.5 w-3.5 mr-1" />, 
          label: 'Text',
          className: 'bg-green-500 hover:bg-green-600'
        };
      case 'quiz':
        return { 
          icon: <BookText className="h-3.5 w-3.5 mr-1" />, 
          label: 'Quiz',
          className: 'bg-purple-500 hover:bg-purple-600'
        };
      case 'assignment':
        return { 
          icon: <BookOpen className="h-3.5 w-3.5 mr-1" />, 
          label: 'Assignment',
          className: 'bg-orange-500 hover:bg-orange-600'
        };
      case 'resource':
        return { 
          icon: <File className="h-3.5 w-3.5 mr-1" />, 
          label: 'Resource',
          className: 'bg-gray-500 hover:bg-gray-600'
        };
      case 'workshop':
        return { 
          icon: <Calendar className="h-3.5 w-3.5 mr-1" />, 
          label: 'Workshop',
          className: 'bg-red-500 hover:bg-red-600'
        };
      default:
        return { 
          icon: <File className="h-3.5 w-3.5 mr-1" />, 
          label: type,
          className: 'bg-gray-500 hover:bg-gray-600'
        };
    }
  };

  const { icon, label, className } = getTypeConfig();
  const sizeClass = size === 'sm' ? 'text-xs py-0 px-2' : '';

  return (
    <Badge className={`${className} ${sizeClass} flex items-center`}>
      {icon}
      {label}
    </Badge>
  );
};

export default LessonTypeBadge;
