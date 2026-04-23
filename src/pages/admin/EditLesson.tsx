
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { 
  Card, 
  CardContent, 
  CardHeader,
  CardTitle, 
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Alert, 
  AlertDescription, 
  AlertTitle 
} from "@/components/ui/alert";
import { 
  ArrowLeftIcon, 
  SaveIcon, 
  AlertTriangleIcon
} from "lucide-react";
import { useLesson } from '@/hooks/lms/useLesson';
import LessonSettingsForm from '@/components/lms/lessons/LessonSettingsForm';
import ContentEditorSelector from '@/components/lms/lessons/ContentEditorSelector';

const EditLesson: React.FC = () => {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  
  const {
    form,
    isLoading,
    sections,
    contentData,
    isEditMode,
    onSubmit,
    handleContentChange
  } = useLesson(lessonId);
  
  const lessonType = form.watch('lesson_type');
  
  return (
    <>
      <Helmet>
        <title>{isEditMode ? 'Edit Lesson' : 'Create Lesson'} | LMS Admin</title>
      </Helmet>
      
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/app/admin/lessons')}
            className="mr-2"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Back to Lessons
          </Button>
          <h1 className="text-2xl font-bold">
            {isEditMode ? 'Edit Lesson' : 'Create Lesson'}
          </h1>
        </div>
        
        <Button 
          onClick={form.handleSubmit(onSubmit)} 
          disabled={isLoading}
        >
          <SaveIcon className="h-4 w-4 mr-2" />
          {isLoading ? 'Saving...' : 'Save Lesson'}
        </Button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Lesson Settings</CardTitle>
                <CardDescription>
                  Configure the basic settings for this lesson
                </CardDescription>
              </CardHeader>
              <CardContent>
                <LessonSettingsForm 
                  form={form} 
                  sections={sections}
                  onSubmit={onSubmit}
                />
              </CardContent>
            </Card>
          </div>
          
          <div className="lg:col-span-2">
            <ContentEditorSelector
              lessonType={lessonType}
              contentData={contentData}
              onContentChange={handleContentChange}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default EditLesson;
