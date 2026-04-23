
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import VideoLessonEditor from "@/components/lms/lesson-editors/VideoLessonEditor";
import TextLessonEditor from "@/components/lms/lesson-editors/TextLessonEditor";
import QuizLessonEditor from "@/components/lms/lesson-editors/QuizLessonEditor";
import AssignmentLessonEditor from "@/components/lms/lesson-editors/AssignmentLessonEditor";
import WorkshopLessonEditor from "@/components/lms/lesson-editors/WorkshopLessonEditor";
import { LessonType } from "@/types/lms";

interface ContentEditorSelectorProps {
  lessonType: LessonType;
  contentData: any;
  onContentChange: (data: any) => void;
}

const ContentEditorSelector: React.FC<ContentEditorSelectorProps> = ({
  lessonType,
  contentData,
  onContentChange
}) => {
  // Get the appropriate content editor based on lesson type
  const renderContentEditor = () => {
    switch (lessonType) {
      case 'video':
        return (
          <VideoLessonEditor 
            initialData={contentData} 
            onChange={onContentChange} 
          />
        );
      case 'text':
        return (
          <TextLessonEditor 
            initialData={contentData} 
            onChange={onContentChange} 
          />
        );
      case 'quiz':
        return (
          <QuizLessonEditor 
            initialData={contentData} 
            onChange={onContentChange} 
          />
        );
      case 'assignment':
        return (
          <AssignmentLessonEditor 
            initialData={contentData} 
            onChange={onContentChange} 
          />
        );
      case 'workshop':
        return (
          <WorkshopLessonEditor
            initialData={contentData}
            onChange={onContentChange}
          />
        );
      case 'resource':
        return (
          <div className="p-4 text-center text-muted-foreground">
            Resource content editor will be implemented soon.
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lesson Content</CardTitle>
        <CardDescription>
          Create content based on the selected lesson type
        </CardDescription>
      </CardHeader>
      <CardContent>
        {renderContentEditor()}
      </CardContent>
    </Card>
  );
};

export default ContentEditorSelector;
