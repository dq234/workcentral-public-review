
import React from 'react';
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Lesson } from '@/types/lms';
import LessonTableRow from './LessonTableRow';
import { FileText, Plus } from 'lucide-react';

interface LessonsTableProps {
  lessons: Lesson[];
  sections: { id: string, title: string, course_title: string }[];
  formatDate: (dateString: string) => string;
  loading: boolean;
}

const LessonsTable: React.FC<LessonsTableProps> = ({ 
  lessons, 
  sections, 
  formatDate,
  loading
}) => {
  const navigate = useNavigate();
  
  if (loading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="text-muted-foreground">Loading lessons...</p>
      </div>
    );
  }

  if (lessons.length === 0) {
    return (
      <div className="text-center py-16 bg-gray-50 rounded-lg border border-dashed">
        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-40" />
        <h3 className="text-lg font-medium mb-2">No lessons found</h3>
        <p className="text-muted-foreground mb-6">Get started by creating your first lesson</p>
        <Button 
          onClick={() => navigate("/app/admin/lessons/new")}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Create Lesson
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-md border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>Title</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Section</TableHead>
            <TableHead className="text-center">Position</TableHead>
            <TableHead className="text-center">Free</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lessons.map((lesson) => (
            <LessonTableRow 
              key={lesson.id}
              lesson={lesson}
              formatDate={formatDate}
              sectionTitle={sections.find(s => s.id === lesson.section_id)?.title || 'Unknown'}
              courseTitle={sections.find(s => s.id === lesson.section_id)?.course_title || 'Unknown'}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default LessonsTable;
