import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { BookOpen, Award, Clock, TrendingUp, PlayCircle, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { learnService, LearnEnrollment, LearnCertificate } from '@/services/learnService';
import { SITE_URL } from '@/config/urls';

const StudentDashboard: React.FC = () => {
  const { data: enrollments, isLoading: enrollmentsLoading } = useQuery({
    queryKey: ['learn-enrollments'],
    queryFn: () => learnService.getMyEnrollments()
  });

  const { data: certificates, isLoading: certificatesLoading } = useQuery({
    queryKey: ['learn-certificates'],
    queryFn: () => learnService.getMyCertificates()
  });

  const activeEnrollments = enrollments?.filter(e => e.status === 'active') || [];
  const completedEnrollments = enrollments?.filter(e => e.status === 'completed') || [];

  const stats = [
    {
      label: 'Enrolled Courses',
      value: enrollments?.length || 0,
      icon: BookOpen,
      color: 'text-blue-600'
    },
    {
      label: 'In Progress',
      value: activeEnrollments.length,
      icon: PlayCircle,
      color: 'text-amber-600'
    },
    {
      label: 'Completed',
      value: completedEnrollments.length,
      icon: TrendingUp,
      color: 'text-green-600'
    },
    {
      label: 'Certificates',
      value: certificates?.length || 0,
      icon: Award,
      color: 'text-purple-600'
    }
  ];

  return (
    <>
      <Helmet>
        <title>My Learning Dashboard | WorkCentral</title>
        <meta name="description" content="Track your learning progress, continue courses, and manage your certificates." />
        <link rel="canonical" href={`${SITE_URL}/app/learn`} />
      </Helmet>

      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Learning</h1>
            <p className="text-muted-foreground">Track your progress and continue learning</p>
          </div>
          <Button asChild>
            <Link to="/learn/courses">
              <BookOpen className="mr-2 h-4 w-4" />
              Browse Courses
            </Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Continue Learning */}
        <Card>
          <CardHeader>
            <CardTitle>Continue Learning</CardTitle>
            <CardDescription>Pick up where you left off</CardDescription>
          </CardHeader>
          <CardContent>
            {enrollmentsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-20 w-32 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-2 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activeEnrollments.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No courses in progress</h3>
                <p className="text-muted-foreground">Start learning by enrolling in a course</p>
                <Button asChild className="mt-4">
                  <Link to="/learn/courses">Browse Courses</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {activeEnrollments.slice(0, 5).map((enrollment) => (
                  <EnrollmentCard key={enrollment.id} enrollment={enrollment} />
                ))}
                {activeEnrollments.length > 5 && (
                  <Button variant="outline" className="w-full" asChild>
                    <Link to="/app/learn/courses">View All Courses</Link>
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Certificates */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>My Certificates</CardTitle>
              <CardDescription>Achievements you've earned</CardDescription>
            </div>
            {(certificates?.length || 0) > 0 && (
              <Button variant="outline" size="sm" asChild>
                <Link to="/app/learn/certificates">View All</Link>
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {certificatesLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 rounded-lg" />
                ))}
              </div>
            ) : (certificates?.length || 0) === 0 ? (
              <div className="text-center py-8">
                <Award className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No certificates yet</h3>
                <p className="text-muted-foreground">Complete a course to earn your first certificate</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {certificates?.slice(0, 6).map((cert) => (
                  <CertificateCard key={cert.id} certificate={cert} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

const EnrollmentCard: React.FC<{ enrollment: LearnEnrollment }> = ({ enrollment }) => {
  const course = enrollment.course;
  
  return (
    <Link 
      to={`/app/learn/course/${enrollment.course_id}`}
      className="flex items-center gap-4 p-4 rounded-lg border hover:bg-accent/50 transition-colors"
    >
      <div className="h-20 w-32 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
        {course?.cover_image_url ? (
          <img 
            src={course.cover_image_url} 
            alt={course.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <BookOpen className="h-8 w-8 text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold truncate">{course?.title || 'Course'}</h4>
        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{course?.duration_hours || 0}h</span>
          <Badge variant="secondary" className="ml-2">
            {enrollment.progress_percentage}% complete
          </Badge>
        </div>
        <Progress value={enrollment.progress_percentage} className="mt-2 h-2" />
      </div>
      <ChevronRight className="h-5 w-5 text-muted-foreground" />
    </Link>
  );
};

const CertificateCard: React.FC<{ certificate: LearnCertificate }> = ({ certificate }) => {
  return (
    <Card className="overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-amber-500 to-amber-600" />
      <CardContent className="pt-4">
        <div className="flex items-start gap-3">
          <Award className="h-8 w-8 text-amber-500 flex-shrink-0" />
          <div className="min-w-0">
            <h4 className="font-semibold truncate">{certificate.course_title}</h4>
            <p className="text-sm text-muted-foreground">
              Issued {new Date(certificate.issued_at).toLocaleDateString()}
            </p>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              {certificate.certificate_number}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StudentDashboard;
