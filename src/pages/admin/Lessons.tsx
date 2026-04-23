
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { 
  Card, CardContent, CardDescription, 
  CardHeader, CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, SlidersHorizontal, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LessonsTable from '@/components/lms/lessons/LessonsTable';
import LessonsFilter from '@/components/lms/lessons/LessonsFilter';
import useLessonsPage from '@/hooks/lms/useLessonsPage';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';

const LessonsAdmin: React.FC = () => {
  const navigate = useNavigate();
  const { 
    lessons, 
    loading, 
    searchTerm, 
    setSearchTerm, 
    selectedSectionId, 
    setSelectedSectionId,
    selectedLessonType,
    setSelectedLessonType,
    sections,
    formatDate,
    hasActiveFilters,
    clearFilters
  } = useLessonsPage();

  return (
    <>
      <Helmet>
        <title>Manage Lessons | LMS Admin</title>
      </Helmet>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Lessons</h1>
          <p className="text-muted-foreground">
            Manage your course content and learning materials
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-4 w-4 inline-block ml-1 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p>Premium lessons require an active subscription</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </p>
        </div>
        <Button onClick={() => navigate("/app/admin/lessons/new")}>
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Lesson
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle>All Lessons</CardTitle>
              <CardDescription>
                {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'} across {sections.length} {sections.length === 1 ? 'section' : 'sections'}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <LessonsFilter 
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedSectionId={selectedSectionId}
            setSelectedSectionId={setSelectedSectionId}
            selectedLessonType={selectedLessonType}
            setSelectedLessonType={setSelectedLessonType}
            sections={sections}
            hasActiveFilters={hasActiveFilters}
            clearFilters={clearFilters}
          />
          
          <LessonsTable 
            lessons={lessons} 
            sections={sections} 
            formatDate={formatDate}
            loading={loading}
          />
        </CardContent>
      </Card>
    </>
  );
};

export default LessonsAdmin;
