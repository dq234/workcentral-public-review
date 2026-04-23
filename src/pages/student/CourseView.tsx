/**
 * CourseView - Student course learning view
 * Uses REAL data from learn_* tables - no mocks
 * Enforces enrollment check - blocks access if not enrolled
 */

import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  BookOpen, Clock, Play, CheckCircle, 
  ChevronRight, List, BarChart3,
  PlayCircle, CheckCircle2, LockIcon, 
  User, AlertCircle, Loader2, Award
} from 'lucide-react';
import { useLearnCourseById } from '@/hooks/learn/useLearnCourses';
import { useEnrollmentByCourse } from '@/hooks/learn/useStudentEnrollments';
import { useEnrollmentProgress, useCourseProgress } from '@/hooks/learn/useLessonProgress';
import { useCertificateByCourse, useGenerateCertificate } from '@/hooks/learn/useCertificates';
import { LearnLesson } from '@/services/learnService';

const CourseView: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('curriculum');

  // Fetch course data
  const { data: course, isLoading: courseLoading, error: courseError } = useLearnCourseById(courseId);
  
  // Fetch enrollment - REQUIRED for access
  const { data: enrollment, isLoading: enrollmentLoading } = useEnrollmentByCourse(courseId);
  
  // Fetch lesson progress for this enrollment
  const { data: lessonProgress = [] } = useEnrollmentProgress(enrollment?.id);
  
  // Calculate overall course progress
  const { data: progressData } = useCourseProgress(courseId, enrollment?.id);
  
  // Check for existing certificate
  const { data: certificate } = useCertificateByCourse(courseId);
  
  // Certificate generation mutation
  const generateCertificate = useGenerateCertificate();

  // Create a map of lesson progress for quick lookup
  const progressMap = useMemo(() => {
    const map: Record<string, { completed: boolean; progress: number }> = {};
    lessonProgress.forEach(p => {
      map[p.lesson_id] = {
        completed: p.status === 'completed',
        progress: p.progress_pct || 0
      };
    });
    return map;
  }, [lessonProgress]);

  // Find next lesson to continue
  const nextLesson = useMemo(() => {
    if (!course?.modules) return null;
    
    for (const module of course.modules) {
      if (!module.lessons) continue;
      for (const lesson of module.lessons) {
        const progress = progressMap[lesson.id];
        if (!progress || !progress.completed) {
          return {
            lessonId: lesson.id,
            title: lesson.title,
            hasProgress: progress?.progress > 0
          };
        }
      }
    }
    return null;
  }, [course?.modules, progressMap]);

  // Get lesson type icon
  const getLessonTypeIcon = (type?: string) => {
    switch (type) {
      case 'video':
        return PlayCircle;
      case 'article':
        return BookOpen;
      case 'quiz':
        return List;
      case 'assignment':
        return BookOpen;
      default:
        return BookOpen;
    }
  };

  // Loading state
  if (courseLoading || enrollmentLoading) {
    return (
      <div className="flex justify-center items-center h-[80vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Course not found
  if (courseError || !course) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-4">Course not found</h2>
        <p className="text-muted-foreground mb-6">
          The course you're looking for doesn't exist or has been removed.
        </p>
        <Button asChild>
          <Link to="/courses">Browse Courses</Link>
        </Button>
      </div>
    );
  }

  // NOT ENROLLED - Block access with clear UI
  if (!enrollment) {
    return (
      <div className="space-y-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/student/courses" className="hover:text-primary">My Courses</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground">{course.title}</span>
        </div>

        <Alert variant="destructive" className="max-w-2xl mx-auto">
          <LockIcon className="h-4 w-4" />
          <AlertTitle>Access Restricted</AlertTitle>
          <AlertDescription>
            You are not enrolled in this course. Please enroll to access the course content.
          </AlertDescription>
        </Alert>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>{course.title}</CardTitle>
            <CardDescription>{course.short_description || course.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {course.level && <Badge variant="outline">{course.level}</Badge>}
              {course.duration_hours && (
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{course.duration_hours} hours</span>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <Button asChild className="flex-1">
                <Link to={`/courses/${course.slug || course.id}`}>
                  View Course Details & Enroll
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/student/courses">Back to My Courses</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Course progress percentage
  const progressPercentage = progressData?.percentage || enrollment.progress_percentage || 0;
  const isCompleted = progressPercentage >= 100 || enrollment.status === 'completed';

  return (
    <>
      <Helmet>
        <title>{course.title} | WorkCentral Learning</title>
      </Helmet>

      <div className="space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/student/courses" className="hover:text-primary">My Courses</Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground">{course.title}</span>
        </div>
        
        {/* Course Header */}
        <div className="bg-card rounded-lg overflow-hidden border">
          <div className="relative h-48 md:h-60 bg-muted">
            {course.cover_image_url ? (
              <img 
                src={course.cover_image_url} 
                alt={course.title}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="flex items-center justify-center h-full bg-gradient-to-br from-primary/20 to-secondary/20">
                <BookOpen className="h-16 w-16 text-muted-foreground" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end">
              <div className="p-6 text-white">
                <h1 className="text-2xl md:text-3xl font-bold mb-2">{course.title}</h1>
                <div className="flex flex-wrap gap-2 items-center text-sm">
                  {course.level && (
                    <Badge variant="outline" className="border-white/40 text-white">
                      {course.level}
                    </Badge>
                  )}
                  {course.duration_hours && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{course.duration_hours} hours</span>
                    </div>
                  )}
                  {course.instructor_name && (
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      <span>{course.instructor_name}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
              <div className="flex-1">
                <div className="text-sm text-muted-foreground mb-1">
                  Course Progress
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={progressPercentage} className="w-48 md:w-96" />
                  <span className="text-sm font-medium">
                    {progressPercentage}%
                  </span>
                </div>
              </div>
              
              <div className="flex gap-2">
                {isCompleted && !certificate && (
                  <Button 
                    onClick={() => generateCertificate.mutate(enrollment.id)}
                    disabled={generateCertificate.isPending}
                  >
                    {generateCertificate.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Award className="mr-2 h-4 w-4" />
                    )}
                    Generate Certificate
                  </Button>
                )}
                
                {certificate && (
                  <Button variant="outline" asChild>
                    <Link to="/student/certificates">
                      <Award className="mr-2 h-4 w-4" />
                      View Certificate
                    </Link>
                  </Button>
                )}

                {nextLesson && (
                  <Button asChild>
                    <Link to={`/student/courses/${courseId}/lessons/${nextLesson.lessonId}`}>
                      <Play className="mr-2 h-4 w-4" />
                      {nextLesson.hasProgress ? 'Continue Learning' : 'Start Learning'}
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Course Content Tabs */}
        <Tabs 
          defaultValue="curriculum" 
          value={activeTab} 
          onValueChange={setActiveTab} 
          className="space-y-4"
        >
          <TabsList>
            <TabsTrigger value="curriculum" className="flex gap-2 items-center">
              <BookOpen className="h-4 w-4" />
              Curriculum
            </TabsTrigger>
            <TabsTrigger value="overview" className="flex gap-2 items-center">
              <List className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="progress" className="flex gap-2 items-center">
              <BarChart3 className="h-4 w-4" />
              My Progress
            </TabsTrigger>
          </TabsList>
          
          {/* Curriculum Tab */}
          <TabsContent value="curriculum" className="space-y-6">
            {course.modules?.map((module) => (
              <div key={module.id}>
                <h2 className="text-xl font-bold mb-4">{module.title}</h2>
                {module.description && (
                  <p className="text-muted-foreground mb-4">{module.description}</p>
                )}
                <Card>
                  <CardContent className="p-0">
                    {module.lessons?.sort((a, b) => a.position - b.position).map((lesson, index, arr) => {
                      const LessonIcon = getLessonTypeIcon(lesson.content_type);
                      const progress = progressMap[lesson.id] || { completed: false, progress: 0 };
                      
                      return (
                        <div 
                          key={lesson.id}
                          className={`flex items-center p-4 ${
                            index !== arr.length - 1 ? 'border-b' : ''
                          } hover:bg-muted/50 transition-colors`}
                        >
                          <div className="mr-4">
                            {progress.completed ? (
                              <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                                <CheckCircle2 className="h-5 w-5" />
                              </div>
                            ) : (
                              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                                <LessonIcon className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                              <div>
                                <div className="font-medium">{lesson.title}</div>
                                {lesson.description && (
                                  <div className="text-sm text-muted-foreground line-clamp-1">
                                    {lesson.description}
                                  </div>
                                )}
                              </div>
                              
                              <div className="flex items-center gap-3">
                                {lesson.duration_minutes > 0 && (
                                  <div className="flex items-center text-sm text-muted-foreground">
                                    <Clock className="h-4 w-4 mr-1" />
                                    <span>{lesson.duration_minutes} min</span>
                                  </div>
                                )}
                                
                                {lesson.is_preview && (
                                  <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800">
                                    Preview
                                  </Badge>
                                )}
                                
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  asChild
                                  className="md:ml-2"
                                >
                                  <Link to={`/student/courses/${courseId}/lessons/${lesson.id}`}>
                                    {progress.completed ? 'Review' : (progress.progress > 0 ? 'Continue' : 'Start')}
                                  </Link>
                                </Button>
                              </div>
                            </div>
                            
                            {progress.progress > 0 && progress.progress < 100 && (
                              <div className="mt-2">
                                <Progress value={progress.progress} className="h-1" />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    
                    {(!module.lessons || module.lessons.length === 0) && (
                      <div className="p-4 text-center text-muted-foreground">
                        No lessons in this module yet
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ))}
            
            {(!course.modules || course.modules.length === 0) && (
              <Card className="p-8 text-center">
                <CardContent className="pt-4">
                  <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No content yet</h3>
                  <p className="text-muted-foreground">
                    Course content is being prepared. Check back soon!
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>About This Course</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {course.description && (
                  <div>
                    <h3 className="font-semibold mb-2">Description</h3>
                    <p className="text-muted-foreground">{course.description}</p>
                  </div>
                )}
                
                {course.learning_outcomes && course.learning_outcomes.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">What You'll Learn</h3>
                    <ul className="space-y-2">
                      {course.learning_outcomes.map((outcome, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {course.requirements && course.requirements.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Requirements</h3>
                    <ul className="space-y-2">
                      {course.requirements.map((req, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Progress</CardTitle>
                <CardDescription>Track your learning journey</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-muted rounded-lg text-center">
                    <div className="text-3xl font-bold text-primary">{progressPercentage}%</div>
                    <div className="text-sm text-muted-foreground">Course Completion</div>
                  </div>
                  <div className="p-4 bg-muted rounded-lg text-center">
                    <div className="text-3xl font-bold text-primary">
                      {progressData?.completedLessons || 0}/{progressData?.totalLessons || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">Lessons Completed</div>
                  </div>
                  <div className="p-4 bg-muted rounded-lg text-center">
                    <div className="text-3xl font-bold text-primary">
                      {enrollment.status === 'completed' ? 'Completed' : 'In Progress'}
                    </div>
                    <div className="text-sm text-muted-foreground">Status</div>
                  </div>
                </div>
                
                <Progress value={progressPercentage} className="h-3" />
                
                {isCompleted && (
                  <Alert>
                    <Award className="h-4 w-4" />
                    <AlertTitle>Congratulations!</AlertTitle>
                    <AlertDescription>
                      You have completed this course. 
                      {certificate 
                        ? ' Your certificate is ready!' 
                        : ' Click the "Generate Certificate" button to get your certificate.'}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default CourseView;
