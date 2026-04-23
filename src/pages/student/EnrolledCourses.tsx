/**
 * EnrolledCourses - Student's enrolled courses page
 * Uses REAL data from learn_* tables - no mocks
 */

import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { 
  BookOpen, Clock, Search, PlayCircle, 
  CheckCircle2, Award, ChevronRight, CalendarDays 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudentEnrollments, StudentEnrollment } from '@/hooks/learn/useStudentEnrollments';

const EnrolledCourses: React.FC = () => {
  const { data: enrollments = [], isLoading, error } = useStudentEnrollments();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  // Filter enrollments
  const filteredEnrollments = useMemo(() => {
    let filtered = enrollments;
    
    if (statusFilter) {
      filtered = filtered.filter(enrollment => enrollment.status === statusFilter);
    }
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(enrollment => 
        enrollment.course?.title?.toLowerCase().includes(searchLower) ||
        enrollment.course?.description?.toLowerCase().includes(searchLower)
      );
    }
    
    return filtered;
  }, [enrollments, statusFilter, searchTerm]);

  // Get difficulty badge color
  const getDifficultyColor = (level?: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'intermediate':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'advanced':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'expert':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  // Get status badge color and icon
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return {
          color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
          icon: <PlayCircle className="h-3.5 w-3.5 mr-1" />
        };
      case 'completed':
        return {
          color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
          icon: <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
        };
      case 'cancelled':
      case 'expired':
        return {
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
          icon: null
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
          icon: null
        };
    }
  };

  // Format date for display
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[80vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-4">Error loading courses</h2>
        <p className="text-muted-foreground mb-6">
          {error instanceof Error ? error.message : 'Failed to load your courses'}
        </p>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>My Courses | WorkCentral Learning</title>
      </Helmet>

      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Courses</h1>
          <p className="text-muted-foreground">
            Manage and track your enrolled courses
          </p>
        </div>
        
        {/* Search and filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute top-[13px] left-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search courses..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant={statusFilter === null ? "default" : "outline"} 
              size="sm"
              onClick={() => setStatusFilter(null)}
            >
              All
            </Button>
            <Button 
              variant={statusFilter === 'active' ? "default" : "outline"} 
              size="sm"
              onClick={() => setStatusFilter('active')}
            >
              In Progress
            </Button>
            <Button 
              variant={statusFilter === 'completed' ? "default" : "outline"} 
              size="sm"
              onClick={() => setStatusFilter('completed')}
            >
              Completed
            </Button>
          </div>
        </div>
        
        {/* Course list */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredEnrollments.map(enrollment => {
            const status = getStatusBadge(enrollment.status);
            const course = enrollment.course;
            
            if (!course) return null;
            
            return (
              <Card key={enrollment.id} className="overflow-hidden flex flex-col">
                <div className="aspect-video relative bg-muted">
                  {course.cover_image_url ? (
                    <img 
                      src={course.cover_image_url} 
                      alt={course.title}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full bg-gradient-to-br from-primary/20 to-secondary/20">
                      <BookOpen className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-3">
                    <div className="text-white text-sm font-medium">
                      {enrollment.progress_percentage || 0}% Complete
                    </div>
                    <Progress value={enrollment.progress_percentage || 0} className="h-2 mt-1" />
                  </div>
                </div>
                
                <CardHeader className="pb-2">
                  <div className="flex gap-2 mb-2">
                    {course.level && (
                      <Badge className={getDifficultyColor(course.level)}>
                        {course.level}
                      </Badge>
                    )}
                    <Badge className={status.color}>
                      <div className="flex items-center">
                        {status.icon}
                        {enrollment.status === 'active' ? 'In Progress' : 
                          enrollment.status.charAt(0).toUpperCase() + enrollment.status.slice(1)}
                      </div>
                    </Badge>
                  </div>
                  <CardTitle className="text-lg line-clamp-1">{course.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{course.description || course.short_description}</CardDescription>
                </CardHeader>
                
                <CardContent className="pb-2 flex-grow">
                  {course.duration_hours && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Clock className="h-4 w-4" />
                      <span>{course.duration_hours} hours</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarDays className="h-4 w-4" />
                    <span>Enrolled on {formatDate(enrollment.started_at)}</span>
                  </div>
                </CardContent>
                
                <CardFooter className="mt-auto">
                  {enrollment.status === 'completed' ? (
                    <Button variant="outline" className="w-full gap-2" asChild>
                      <Link to={`/student/certificates?courseId=${course.id}`}>
                        <Award className="h-4 w-4" />
                        View Certificate
                      </Link>
                    </Button>
                  ) : (
                    <Button className="w-full gap-2" asChild>
                      <Link to={`/student/courses/${course.id}`}>
                        {enrollment.status === 'active' ? (
                          <>
                            <PlayCircle className="h-4 w-4" />
                            Continue Learning
                          </>
                        ) : (
                          <>
                            <ChevronRight className="h-4 w-4" />
                            View Course
                          </>
                        )}
                      </Link>
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
        
        {filteredEnrollments.length === 0 && (
          <Card className="p-8 text-center">
            <CardContent className="pt-4 flex flex-col items-center">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              {searchTerm || statusFilter ? (
                <>
                  <h3 className="text-lg font-medium mb-2">No courses found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your search or filters
                  </p>
                  <Button onClick={() => { setSearchTerm(''); setStatusFilter(null); }}>
                    Clear Filters
                  </Button>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-medium mb-2">No courses enrolled</h3>
                  <p className="text-muted-foreground mb-4">
                    Explore our course catalog to start your learning journey
                  </p>
                  <Button asChild>
                    <Link to="/courses">Browse Courses</Link>
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
};

export default EnrolledCourses;
