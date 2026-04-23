
import React from 'react';
import { 
  FileVideo, 
  FileText, 
  BookText, 
  BookOpen, 
  File, 
  Calendar 
} from 'lucide-react';
import { LessonType } from '@/types/lms';

interface LessonTypeIconProps {
  type: LessonType;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const LessonTypeIcon: React.FC<LessonTypeIconProps> = ({ 
  type, 
  className = "",
  size = 'md'
}) => {
  const sizeClass = {
    'sm': 'h-3 w-3',
    'md': 'h-4 w-4',
    'lg': 'h-5 w-5'
  }[size];
  
  const baseClass = `${sizeClass} ${className}`;
  
  switch (type) {
    case 'video':
      return <FileVideo className={`${baseClass} text-blue-500`} />;
    case 'text':
      return <FileText className={`${baseClass} text-green-500`} />;
    case 'quiz':
      return <BookText className={`${baseClass} text-purple-500`} />;
    case 'assignment':
      return <BookOpen className={`${baseClass} text-orange-500`} />;
    case 'resource':
      return <File className={`${baseClass} text-gray-500`} />;
    case 'workshop':
      return <Calendar className={`${baseClass} text-red-500`} />;
    default:
      return <File className={baseClass} />;
  }
};

export default LessonTypeIcon;
