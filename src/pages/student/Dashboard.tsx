/**
 * Student Dashboard
 * Uses REAL data only from learn_* tables - NO MOCKS
 */

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, Clock, Calendar, Award, TrendingUp, 
  ChevronRight, PlayCircle, FileText, CheckCircle2 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStudentDashboard } from '@/hooks/learn/useStudentDashboard';
import { format } from 'date-fns';

const StudentDashboard: React.FC = () => {
  const { data, isLoading, error } = useStudentDashboard();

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
        <p className="text-destructive">Failed to load dashboard. Please try again.</p>
        <Button onClick={() => window.location.reload()} className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  const { enrollments, certificates, stats } = data || {
    enrollments: [],
    certificates: [],
    stats: { coursesInProgress: 0, coursesCompleted: 0, totalHoursLearned: 0, certificatesEarned: 0 }
  };

  const activeEnrollments = enrollments.filter(e => e.status === 'active');

  return (
    <>
      <Helmet>
        <title>Student Dashboard | Recraft LMS</title>
      </Helmet>

      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Student Dashboard</h1>
          <p className="text-muted-foreground">
            Track your learning progress and manage your courses
          </p>
        </div>
        
        {/* Stats Overview */}
        <div className="grid gap-6 grid-cols-2 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Courses In Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.coursesInProgress}</div>
              <BookOpen className="h-4 w-4 text-muted-foreground mt-1" />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Completed Courses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.coursesCompleted}</div>
              <CheckCircle2 className="h-4 w-4 text-green-500 mt-1" />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Hours Learned</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalHoursLearned}</div>
              <Clock className="h-4 w-4 text-muted-foreground mt-1" />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Certificates Earned</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.certificatesEarned}</div>
              <Award className="h-4 w-4 text-primary mt-1" />
            </CardContent>
          </Card>
        </div>
        
        {/* Continue Learning Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Continue Learning</h2>
            <Button variant="outline" size="sm" asChild>
              <Link to="/student/courses">View All Courses</Link>
            </Button>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeEnrollments.slice(0, 3).map(enrollment => (
              <Card key={enrollment.id} className="overflow-hidden">
                <div className="aspect-video relative bg-muted">
                  {enrollment.course.cover_image_url ? (
                    <img 
                      src={enrollment.course.cover_image_url} 
                      alt={enrollment.course.title}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <BookOpen className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-3">
                    <div className="text-white text-sm">
                      Progress: {enrollment.progress_percentage || 0}%
                    </div>
                    <Progress value={enrollment.progress_percentage || 0} className="h-2 mt-1" />
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{enrollment.course.title}</CardTitle>
                </CardHeader>
                <CardContent className="pb-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{enrollment.course.duration_hours || 0} hours</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full gap-2">
                    <Link to={`/student/courses/${enrollment.course.id}`}>
                      <PlayCircle className="h-4 w-4" />
                      Continue Learning
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
            
            {activeEnrollments.length === 0 && (
              <Card className="col-span-full p-8 text-center">
                <CardContent className="pt-4 flex flex-col items-center">
                  <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No courses in progress</h3>
                  <p className="text-muted-foreground mb-4">
                    Explore our course catalog to start your learning journey
                  </p>
                  <Button asChild>
                    <Link to="/courses">Browse Courses</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
        
        {/* Recent Certificates */}
        {certificates.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Recent Certificates</h2>
              <Button variant="outline" size="sm" asChild>
                <Link to="/student/achievements">View All Achievements</Link>
              </Button>
            </div>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {certificates.slice(0, 3).map((certificate) => (
                <Card key={certificate.id} className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <Award className="h-8 w-8 text-primary" />
                      <small className="text-muted-foreground">
                        {format(new Date(certificate.issued_at), 'MMM d, yyyy')}
                      </small>
                    </div>
                    <CardTitle className="mt-4">{certificate.course_title}</CardTitle>
                    <CardDescription>
                      Certificate #{certificate.certificate_number}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Button variant="outline" className="w-full gap-2" asChild>
                      <Link to="/student/certificates">
                        <FileText className="h-4 w-4" />
                        View Certificate
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Empty state for certificates if none exist */}
        {certificates.length === 0 && enrollments.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4">Certificates</h2>
            <Card className="p-8 text-center">
              <CardContent className="pt-4 flex flex-col items-center">
                <Award className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No certificates yet</h3>
                <p className="text-muted-foreground">
                  Complete courses to earn certificates
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </>
  );
};

export default StudentDashboard;
