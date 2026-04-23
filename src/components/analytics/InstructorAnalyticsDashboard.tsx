import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  Award,
  Clock,
  Target,
  Download,
  Eye,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { analyticsService, CourseAnalytics } from '@/services/analyticsService';
import { progressService } from '@/services/progressService';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';

interface InstructorAnalyticsDashboardProps {
  courseId?: string;
}

export const InstructorAnalyticsDashboard: React.FC<InstructorAnalyticsDashboardProps> = ({ courseId }) => {
  const [selectedCourse, setSelectedCourse] = useState<string>(courseId || '');
  const [courses, setCourses] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<CourseAnalytics | null>(null);
  const [studentProgress, setStudentProgress] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      loadCourseAnalytics();
    }
  }, [selectedCourse]);

  const loadCourses = async () => {
    try {
      // Empty state — populated when instructor courses are fetched
      setCourses([]);
    } catch (error) {
      console.error('Error loading courses:', error);
    }
  };

  const loadCourseAnalytics = async () => {
    if (!selectedCourse) return;
    
    setLoading(true);
    try {
      const [analyticsData, progressData] = await Promise.all([
        analyticsService.getCourseAnalytics(selectedCourse),
        progressService.getStudentProgressForCourse(selectedCourse)
      ]);

      setAnalytics(analyticsData);
      setStudentProgress(progressData);
    } catch (error) {
      console.error('Error loading course analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!selectedCourse) return;

    try {
      const reportId = await analyticsService.generatePerformanceReport(
        selectedCourse,
        'course_analytics',
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        new Date().toISOString().split('T')[0]
      );
      toast.success('Performance report generated successfully');
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'text-green-600';
    if (progress >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      'completed': { label: 'Completed', variant: 'default' as const, color: 'bg-green-500' },
      'active': { label: 'In Progress', variant: 'secondary' as const, color: 'bg-blue-500' },
      'enrolled': { label: 'Enrolled', variant: 'outline' as const, color: 'bg-gray-500' },
      'dropped': { label: 'Dropped', variant: 'destructive' as const, color: 'bg-red-500' }
    };
    
    const config = statusMap[status as keyof typeof statusMap] || statusMap.enrolled;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  // Fallback empty data for charts when real data is not available
  const fallbackEngagementData: { date: string; active_students: number; completion_count: number }[] = [];

  const performanceData: { topic: string; average_score: number; attempts: number }[] = [];

  if (loading && selectedCourse) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-4">
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Course Selection */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Select Course</label>
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Choose a course to analyze" />
              </SelectTrigger>
              <SelectContent>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <Button onClick={handleGenerateReport} className="flex items-center space-x-2">
          <Download className="h-4 w-4" />
          <span>Generate Report</span>
        </Button>
      </div>

      {selectedCourse && analytics && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Enrollments</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.total_enrollments}</div>
                <p className="text-xs text-muted-foreground">
                  Students enrolled
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                <Award className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.completion_rate.toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">
                  Students completed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Progress</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.average_progress.toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">
                  Course completion
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Quiz Performance</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.quiz_performance.average_score.toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">
                  Average quiz score
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="students">Student Progress</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="engagement">Engagement</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Engagement Trends */}
                <Card>
                  <CardHeader>
                    <CardTitle>Engagement Trends</CardTitle>
                    <CardDescription>Student activity over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={analytics.engagement_trends.length > 0 ? analytics.engagement_trends : fallbackEngagementData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Line 
                          type="monotone" 
                          dataKey="active_students" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          name="Active Students"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="completion_count" 
                          stroke="hsl(var(--secondary))" 
                          strokeWidth={2}
                          name="Completions"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Quiz Performance */}
                <Card>
                  <CardHeader>
                    <CardTitle>Quiz Performance by Topic</CardTitle>
                    <CardDescription>Average scores across different topics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={performanceData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="topic" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="average_score" fill="hsl(var(--primary))" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="students" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Student Progress Overview</CardTitle>
                  <CardDescription>
                    Track individual student progress and performance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {studentProgress.length === 0 ? (
                      <div className="text-center py-8">
                        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No student data available</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {studentProgress.map((student) => (
                          <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center space-x-4">
                              <div>
                                <h4 className="font-medium">
                                  {student.user?.first_name} {student.user?.last_name}
                                </h4>
                                <p className="text-sm text-muted-foreground">
                                  {student.user?.email}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-4">
                              <div className="text-right">
                                <div className={`font-medium ${getProgressColor(student.progress_percentage)}`}>
                                  {student.progress_percentage}% Complete
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  Enrolled: {new Date(student.enrolled_at).toLocaleDateString()}
                                </div>
                              </div>
                              
                              {getStatusBadge(student.status)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="performance" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Assessment Statistics</CardTitle>
                    <CardDescription>Quiz and assignment performance metrics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Total Attempts</span>
                        <span className="font-medium">{analytics.quiz_performance.total_attempts}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Average Score</span>
                        <span className="font-medium">{analytics.quiz_performance.average_score.toFixed(1)}%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Pass Rate</span>
                        <span className="font-medium">{analytics.quiz_performance.pass_rate.toFixed(1)}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Learning Insights</CardTitle>
                    <CardDescription>Key insights about student learning</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium">Strong Performance</p>
                          <p className="text-sm text-muted-foreground">
                            {Math.round(analytics.completion_rate)}% of students are completing the course
                          </p>
                        </div>
                      </div>
                      
                      {analytics.quiz_performance.average_score < 70 && (
                        <div className="flex items-start space-x-3">
                          <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">Needs Attention</p>
                            <p className="text-sm text-muted-foreground">
                              Quiz scores are below 70% average - consider reviewing content
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="engagement" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Student Engagement Analysis</CardTitle>
                  <CardDescription>
                    Detailed analysis of student interaction and engagement patterns
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Engagement analytics being developed</p>
                    <p className="text-sm text-muted-foreground">
                      Detailed engagement metrics will be available as students interact with the course
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
};