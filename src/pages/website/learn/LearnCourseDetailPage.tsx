import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft,
  Clock, 
  GraduationCap, 
  Star,
  CheckCircle,
  PlayCircle,
  BookOpen,
  Award,
  Users
} from 'lucide-react';
import { LearnCanonical } from '@/components/seo/LearnCanonical';
import { SingleCourseStructuredData } from '@/components/seo/CourseStructuredData';
import { learnService, LearnModule } from '@/services/learnService';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';

const LearnCourseDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();

  // Fetch course from learn_courses table with modules and lessons
  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['learn-course-detail', slug],
    queryFn: async () => {
      if (!slug) return null;
      return learnService.getCourseBySlug(slug);
    },
    enabled: !!slug
  });

  // Calculate totals from modules/lessons
  const totalLessons = React.useMemo(() => {
    if (!course?.modules) return 0;
    return course.modules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
  }, [course]);

  const totalDuration = React.useMemo(() => {
    if (!course?.modules) return course?.duration_hours || 0;
    return course.modules.reduce((acc, m) => 
      acc + (m.lessons?.reduce((lAcc, l) => lAcc + (l.duration_minutes || 0), 0) || 0), 0
    ) / 60; // Convert minutes to hours
  }, [course]);

  if (courseLoading) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="container mx-auto max-w-5xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-12 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-64" />
              <Skeleton className="h-48" />
            </div>
            <Skeleton className="h-80" />
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background py-16 px-4">
        <div className="container mx-auto max-w-5xl text-center">
          <GraduationCap className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Course Not Found</h1>
          <p className="text-muted-foreground mb-6">
            This course may have been removed or is no longer available.
          </p>
          <Link to="/learn/courses">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Courses
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const learningObjectives = course.learning_outcomes || [];

  return (
    <>
      <LearnCanonical
        title={`${course.title} | Recraft Learning`}
        description={course.short_description || course.description || `Enroll in ${course.title} to advance your skills with AI-powered learning.`}
        keywords={course.tags || ['online course', 'professional development']}
        ogImage={course.cover_image_url || undefined}
      />
      
      <SingleCourseStructuredData 
        course={{
          id: course.id,
          title: course.title,
          description: course.description || '',
          slug: course.slug,
          price: course.price,
          currency: course.currency,
          duration: course.duration_hours,
          difficulty: course.level,
          instructor_name: course.instructor_name,
          thumbnail_url: course.cover_image_url,
          tags: course.tags,
          learning_objectives: learningObjectives,
          certificate_awarded: true
        }} 
      />

      <div className="min-h-screen bg-background">
        {/* Hero */}
        <section className="bg-gradient-to-br from-primary/10 to-secondary/10 py-12 px-4">
          <div className="container mx-auto max-w-5xl">
            <Link to="/learn/courses" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Courses
            </Link>

            <div className="grid md:grid-cols-3 gap-8 items-start">
              <div className="md:col-span-2">
                <div className="flex items-center gap-2 mb-4 flex-wrap">
                  {course.category && (
                    <Badge variant="secondary">
                      {course.category}
                    </Badge>
                  )}
                  {course.level && (
                    <Badge variant="outline" className="capitalize">
                      {course.level}
                    </Badge>
                  )}
                  {course.featured && (
                    <Badge className="bg-primary">
                      <Star className="h-3 w-3 mr-1" />
                      Featured
                    </Badge>
                  )}
                  {course.rating > 0 && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      {course.rating.toFixed(1)} ({course.total_reviews} reviews)
                    </Badge>
                  )}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-4">{course.title}</h1>
                <p className="text-lg text-muted-foreground mb-6">{course.description}</p>
                
                {course.instructor_name && (
                  <div className="flex items-center gap-3 mb-6">
                    {course.instructor_avatar_url && (
                      <img 
                        src={course.instructor_avatar_url} 
                        alt={course.instructor_name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    )}
                    <div>
                      <p className="text-sm text-muted-foreground">Instructor</p>
                      <p className="font-medium">{course.instructor_name}</p>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center gap-6 text-sm text-muted-foreground flex-wrap">
                  <div className="flex items-center gap-1">
                    <BookOpen className="h-4 w-4" />
                    <span>{totalLessons} Lessons</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{(course.duration_hours || totalDuration).toFixed(1)}h Total</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{course.total_enrollments || 0} Students</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Award className="h-4 w-4" />
                    <span>Certificate Included</span>
                  </div>
                </div>
              </div>

              {course.cover_image_url && (
                <div className="relative rounded-lg overflow-hidden shadow-lg">
                  <img 
                    src={course.cover_image_url} 
                    alt={course.title}
                    className="w-full aspect-video object-cover"
                  />
                  {course.preview_video_url && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center cursor-pointer hover:bg-black/40 transition-colors">
                      <PlayCircle className="h-16 w-16 text-white" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="py-12 px-4">
          <div className="container mx-auto max-w-5xl">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="md:col-span-2 space-y-8">
                {/* Learning Objectives */}
                {learningObjectives.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>What You'll Learn</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="grid md:grid-cols-2 gap-3">
                        {learningObjectives.map((objective: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>{objective}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Prerequisites */}
                {course.requirements && course.requirements.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Requirements</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {course.requirements.map((req, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-primary" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Curriculum */}
                <Card>
                  <CardHeader>
                    <CardTitle>Course Curriculum</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!course.modules || course.modules.length === 0 ? (
                      <p className="text-muted-foreground">Curriculum being prepared...</p>
                    ) : (
                      <div className="space-y-4">
                        {course.modules.map((module: LearnModule) => (
                          <div key={module.id} className="border rounded-lg">
                            <div className="p-4 bg-muted/50 font-medium">
                              {module.title}
                              <span className="text-sm text-muted-foreground ml-2">
                                ({module.lessons?.length || 0} lessons)
                              </span>
                            </div>
                            {module.lessons && module.lessons.length > 0 && (
                              <div className="divide-y">
                                {module.lessons.map((lesson) => (
                                  <div key={lesson.id} className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <PlayCircle className="h-4 w-4 text-muted-foreground" />
                                      <span>{lesson.title}</span>
                                      {lesson.is_preview && (
                                        <Badge variant="secondary" className="text-xs">Preview</Badge>
                                      )}
                                    </div>
                                    {lesson.duration_minutes && (
                                      <span className="text-sm text-muted-foreground">
                                        {lesson.duration_minutes} min
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Instructor Bio */}
                {course.instructor_bio && (
                  <Card>
                    <CardHeader>
                      <CardTitle>About the Instructor</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-start gap-4">
                        {course.instructor_avatar_url && (
                          <img 
                            src={course.instructor_avatar_url} 
                            alt={course.instructor_name || 'Instructor'}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                        )}
                        <div>
                          <h4 className="font-semibold">{course.instructor_name}</h4>
                          <p className="text-muted-foreground mt-2">{course.instructor_bio}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                <Card className="sticky top-4">
                  <CardContent className="p-6 space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary mb-1">
                        {course.price === 0 ? (
                          <span className="text-green-600">Free</span>
                        ) : (
                          <span>{course.currency === 'NGN' ? '₦' : '$'}{course.price?.toLocaleString()}</span>
                        )}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-3 text-sm">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                        <span>{totalLessons} Lessons</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{(course.duration_hours || totalDuration).toFixed(1)} Hours</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-muted-foreground" />
                        <span>Certificate of Completion</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>Lifetime Access</span>
                      </div>
                    </div>

                    <Separator />

                    {user ? (
                      <Link to={`/learn/checkout/${course.id}`}>
                        <Button className="w-full" size="lg">
                          {course.price === 0 ? 'Enroll for Free' : 'Enroll Now'}
                        </Button>
                      </Link>
                    ) : (
                      <Link 
                        to={`/auth?signup=true&redirect=/learn/courses/${course.slug}`}
                        onClick={() => {
                          // Store the course page as the return destination
                          sessionStorage.setItem('auth_redirect', `/learn/courses/${course.slug}`);
                        }}
                      >
                        <Button className="w-full" size="lg">
                          Sign Up to Enroll
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>

                {/* Tags */}
                {course.tags && course.tags.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Topics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {course.tags.map((tag, idx) => (
                          <Badge key={idx} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default LearnCourseDetailPage;
