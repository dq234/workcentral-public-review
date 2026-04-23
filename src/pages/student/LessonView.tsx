
import React from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card } from '@/components/ui/card';
import LessonHeader from '@/components/student/lesson/LessonHeader';
import LessonContent from '@/components/student/lesson/LessonContent';
import LessonFooter from '@/components/student/lesson/LessonFooter';
import LessonErrorState from '@/components/student/lesson/LessonErrorState';
import LessonLoading from '@/components/student/lesson/LessonLoading';
import { useLessonData } from '@/hooks/student/useLessonData';

const LessonView: React.FC = () => {
  const { courseId, lessonId } = useParams();
  const location = useLocation();
  const { 
    lesson, 
    loading, 
    progress, 
    handleMarkComplete, 
    navigateToPreviousLesson, 
    navigateToNextLesson 
  } = useLessonData(courseId, lessonId);

  if (loading) {
    return <LessonLoading />;
  }

  if (!lesson) {
    return <LessonErrorState courseId={courseId} />;
  }

  return (
    <>
      <Helmet>
        <title>{lesson.title} | Recraft LMS</title>
        <meta name="description" content={`Learn ${lesson.title} with Recraft LMS. Track progress, resume where you left off, and access resources.`} />
        <link rel="canonical" href={`${window.location.origin}${location.pathname}`} />
      </Helmet>

      <div className="space-y-8">
        <LessonHeader 
          courseId={courseId} 
          lessonTitle={lesson.title}
          progress={progress} 
        />

        {/* Lesson content */}
        <Card className="shadow-sm">
          <LessonContent lesson={lesson} />
          
          <LessonFooter
            progress={progress}
            onMarkComplete={handleMarkComplete}
            onPrevious={navigateToPreviousLesson}
            onNext={navigateToNextLesson}
          />
        </Card>
      </div>
    </>
  );
};

export default LessonView;
