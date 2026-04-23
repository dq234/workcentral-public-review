
import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LessonType } from '@/types/lms';

interface LessonsFilterProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  selectedSectionId: string | null;
  setSelectedSectionId: (value: string | null) => void;
  selectedLessonType: LessonType | null;
  setSelectedLessonType: (value: LessonType | null) => void;
  sections: { id: string, title: string, course_title: string }[];
  hasActiveFilters: boolean;
  clearFilters: () => void;
}

const LessonsFilter: React.FC<LessonsFilterProps> = ({
  searchTerm,
  setSearchTerm,
  selectedSectionId,
  setSelectedSectionId,
  selectedLessonType,
  setSelectedLessonType,
  sections,
  hasActiveFilters,
  clearFilters
}) => {
  const lessonTypes: LessonType[] = ['video', 'text', 'quiz', 'assignment', 'resource', 'workshop'];
  
  return (
    <div className="space-y-3">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
        <div className="relative w-full md:w-auto">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search lessons..."
            className="pl-8 w-full md:w-64"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <Select 
          value={selectedSectionId || undefined} 
          onValueChange={(value) => setSelectedSectionId(value === 'all' ? null : value)}
        >
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="All Sections" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sections</SelectItem>
            {sections.map((section) => (
              <SelectItem key={section.id} value={section.id}>
                {section.title} ({section.course_title})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select 
          value={selectedLessonType || undefined} 
          onValueChange={(value: any) => setSelectedLessonType(value === 'all' ? null : value)}
        >
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Lesson Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {lessonTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        {hasActiveFilters && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearFilters}
            className="gap-1"
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>
      
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 pt-1">
          {searchTerm && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Search: {searchTerm}
              <X 
                className="h-3 w-3 ml-1 cursor-pointer" 
                onClick={() => setSearchTerm('')}
              />
            </Badge>
          )}
          {selectedSectionId && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Section: {sections.find(s => s.id === selectedSectionId)?.title || 'Unknown'}
              <X 
                className="h-3 w-3 ml-1 cursor-pointer" 
                onClick={() => setSelectedSectionId(null)} 
              />
            </Badge>
          )}
          {selectedLessonType && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Type: {selectedLessonType.charAt(0).toUpperCase() + selectedLessonType.slice(1)}
              <X 
                className="h-3 w-3 ml-1 cursor-pointer" 
                onClick={() => setSelectedLessonType(null)}
              />
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};

export default LessonsFilter;
