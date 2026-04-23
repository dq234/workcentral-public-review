import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ChevronLeft, ChevronRight, CheckCircle, Circle, PlayCircle, 
  FileText, HelpCircle, Download, Award, Menu, X, Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { learnService, LearnLesson, LearnModule } from '@/services/learnService';
import { SITE_URL } from '@/config/urls';
import { cn } from '@/lib/utils';

const CoursePlayer: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['learn-course', courseId],
    queryFn: () => learnService.getCourseById(courseId!),
    enabled: !!courseId
  });

  const { data: enrollment, isLoading: enrollmentLoading } = useQuery({
    queryKey: ['learn-enrollment', courseId],
    queryFn: () => learnService.getEnrollment(courseId!),
    enabled: !!courseId
  });

  const { mutate: markComplete, isPending: marking } = useMutation({
    mutationFn: (lessonId: string) => 
      learnService.updateLessonProgress(enrollment!.id, lessonId, 'completed'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['learn-enrollment', courseId] });
      toast.success('Lesson completed!');
    }
  });

  const { mutate: generateCertificate, isPending: generatingCert } = useMutation({
    mutationFn: () => learnService.generateCertificate(enrollment!.id),
    onSuccess: (data) => {
      toast.success('Certificate generated!');
      navigate(`/app/learn/certificates`);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to generate certificate');
    }
  });

  // Flatten lessons for navigation
  const allLessons = React.useMemo(() => {
    if (!course?.modules) return [];
    return course.modules.flatMap(m => m.lessons || []);
  }, [course]);

  const currentLesson = allLessons.find(l => l.id === currentLessonId);
  const currentLessonIndex = allLessons.findIndex(l => l.id === currentLessonId);
  const prevLesson = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : null;
  const nextLesson = currentLessonIndex < allLessons.length - 1 ? allLessons[currentLessonIndex + 1] : null;

  // Set first lesson on load
  useEffect(() => {
    if (allLessons.length > 0 && !currentLessonId) {
      setCurrentLessonId(allLessons[0].id);
    }
  }, [allLessons, currentLessonId]);

  if (courseLoading || enrollmentLoading) {
    return (
      <div className="flex h-screen">
        <div className="w-80 border-r p-4 hidden lg:block">
          <Skeleton className="h-8 w-full mb-4" />
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-12 w-full mb-2" />
          ))}
        </div>
        <div className="flex-1 p-8">
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="aspect-video w-full" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Course not found</h2>
          <Button asChild className="mt-4">
            <Link to="/app/learn">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!enrollment) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Not enrolled in this course</h2>
          <p className="text-muted-foreground mt-2">Please enroll to access the content</p>
          <Button asChild className="mt-4">
            <Link to={`/learn/courses/${course.slug}`}>View Course</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isCompleted = enrollment.status === 'completed';

  const LessonIcon: React.FC<{ lesson: LearnLesson }> = ({ lesson }) => {
    const icons = {
      video: PlayCircle,
      article: FileText,
      quiz: HelpCircle,
      download: Download,
      assignment: FileText
    };
    const Icon = icons[lesson.content_type] || FileText;
    return <Icon className="h-4 w-4" />;
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <Link 
          to="/app/learn" 
          className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <h2 className="font-semibold mt-2 line-clamp-2">{course.title}</h2>
        <div className="mt-2">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-1">
            <span>{enrollment.progress_percentage}% complete</span>
            <span>{allLessons.length} lessons</span>
          </div>
          <Progress value={enrollment.progress_percentage} className="h-2" />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {course.modules?.map((module) => (
            <ModuleSection 
              key={module.id} 
              module={module} 
              currentLessonId={currentLessonId}
              onSelectLesson={(id) => {
                setCurrentLessonId(id);
                setSidebarOpen(false);
              }}
            />
          ))}
        </div>
      </ScrollArea>

      {isCompleted && (
        <div className="p-4 border-t">
          <Button 
            className="w-full" 
            onClick={() => generateCertificate()}
            disabled={generatingCert}
          >
            <Award className="mr-2 h-4 w-4" />
            {generatingCert ? 'Generating...' : 'Get Certificate'}
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{currentLesson?.title || course.title} | WorkCentral Learning</title>
        <meta name="robots" content="noindex" />
        <link rel="canonical" href={`${SITE_URL}/app/learn/course/${courseId}`} />
      </Helmet>

      <div className="flex h-screen bg-background">
        {/* Desktop Sidebar */}
        <div className="w-80 border-r hidden lg:flex flex-col">
          <Sidebar />
        </div>

        {/* Mobile Sidebar */}
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="w-80 p-0">
            <Sidebar />
          </SheetContent>
        </Sheet>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <div className="border-b p-4 flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="font-semibold truncate">{currentLesson?.title}</h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <LessonIcon lesson={currentLesson!} />
                <span className="capitalize">{currentLesson?.content_type}</span>
                {currentLesson?.duration_minutes && (
                  <>
                    <span>•</span>
                    <Clock className="h-3 w-3" />
                    <span>{currentLesson.duration_minutes} min</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-auto p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
              <LessonContent lesson={currentLesson} />
            </div>
          </div>

          {/* Bottom Navigation */}
          <div className="border-t p-4 flex items-center justify-between gap-4">
            <Button 
              variant="outline" 
              disabled={!prevLesson}
              onClick={() => prevLesson && setCurrentLessonId(prevLesson.id)}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>

            <Button 
              onClick={() => currentLesson && markComplete(currentLesson.id)}
              disabled={marking}
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              {marking ? 'Marking...' : 'Mark Complete'}
            </Button>

            <Button 
              variant="outline"
              disabled={!nextLesson}
              onClick={() => nextLesson && setCurrentLessonId(nextLesson.id)}
            >
              Next
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

const ModuleSection: React.FC<{
  module: LearnModule;
  currentLessonId: string | null;
  onSelectLesson: (id: string) => void;
}> = ({ module, currentLessonId, onSelectLesson }) => {
  return (
    <div>
      <h3 className="font-medium text-sm mb-2">{module.title}</h3>
      <div className="space-y-1">
        {module.lessons?.map((lesson) => (
          <button
            key={lesson.id}
            onClick={() => onSelectLesson(lesson.id)}
            className={cn(
              "w-full flex items-center gap-3 p-2 rounded-lg text-sm text-left transition-colors",
              currentLessonId === lesson.id
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            )}
          >
            <Circle className="h-4 w-4 flex-shrink-0" />
            <span className="flex-1 truncate">{lesson.title}</span>
            <span className="text-xs opacity-70">{lesson.duration_minutes}m</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const LessonContent: React.FC<{ lesson?: LearnLesson }> = ({ lesson }) => {
  if (!lesson) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Select a lesson to begin</p>
      </div>
    );
  }

  if (lesson.content_type === 'video' && lesson.content_url) {
    return (
      <div className="space-y-6">
        <div className="aspect-video rounded-lg overflow-hidden bg-black">
          <iframe
            src={lesson.content_url}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        {lesson.description && (
          <Card>
            <CardHeader>
              <CardTitle>About this lesson</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{lesson.description}</p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  if (lesson.content_type === 'article' && lesson.content_html) {
    return (
      <Card>
        <CardContent className="prose prose-sm max-w-none dark:prose-invert pt-6">
          <div dangerouslySetInnerHTML={{ __html: lesson.content_html }} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="py-12 text-center">
        <p className="text-muted-foreground">Content not available</p>
      </CardContent>
    </Card>
  );
};

export default CoursePlayer;
