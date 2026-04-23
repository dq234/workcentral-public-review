import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen, 
  Clock, 
  Trophy, 
  TrendingUp, 
  Target,
  Calendar,
  CheckCircle,
  PlayCircle,
  Award
} from 'lucide-react';
import { analyticsService, EngagementMetrics } from '@/services/analyticsService';
import { progressService } from '@/services/progressService';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface StudentProgressDashboardProps {
  userId?: string;
}

export const StudentProgressDashboard: React.FC<StudentProgressDashboardProps> = ({ userId }) => {
  const [engagementMetrics, setEngagementMetrics] = useState<EngagementMetrics[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [userId]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [metricsData, certificatesData, recommendationsData] = await Promise.all([
        analyticsService.getEngagementMetrics(userId),
        progressService.getUserCertificates(userId),
        progressService.getLearningRecommendations(userId)
      ]);

      setEngagementMetrics(metricsData);
      setCertificates(certificatesData);
      setRecommendations(recommendationsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const getEngagementLevel = (score: number) => {
    if (score >= 80) return { level: 'High', color: 'bg-green-500' };
    if (score >= 60) return { level: 'Medium', color: 'bg-yellow-500' };
    return { level: 'Low', color: 'bg-red-500' };
  };

  // Calculate summary statistics
  const totalTimeSpent = engagementMetrics.reduce((sum, metric) => sum + metric.total_time_spent, 0);
  const totalLessonsCompleted = engagementMetrics.reduce((sum, metric) => sum + metric.lessons_completed, 0);
  const totalQuizzesTaken = engagementMetrics.reduce((sum, metric) => sum + metric.quizzes_taken, 0);
  const averageEngagementScore = engagementMetrics.length > 0 
    ? engagementMetrics.reduce((sum, metric) => sum + metric.engagement_score, 0) / engagementMetrics.length 
    : 0;

  const engagementLevel = getEngagementLevel(averageEngagementScore);

  // Prepare chart data
  const chartData = engagementMetrics.map(metric => ({
    date: new Date(metric.metric_date).toLocaleDateString(),
    engagement: metric.engagement_score,
    timeSpent: metric.total_time_spent / 3600, // Convert to hours
    lessons: metric.lessons_completed,
    quizzes: metric.quizzes_taken
  })).reverse();

  const pieData = [
    { name: 'Videos Watched', value: engagementMetrics.reduce((sum, m) => sum + m.videos_watched, 0), fill: '#8884d8' },
    { name: 'Lessons Completed', value: totalLessonsCompleted, fill: '#82ca9d' },
    { name: 'Quizzes Taken', value: totalQuizzesTaken, fill: '#ffc658' }
  ];

  if (loading) {
    return (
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
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Study Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatTime(totalTimeSpent)}</div>
            <p className="text-xs text-muted-foreground">
              Across all courses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lessons Completed</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLessonsCompleted}</div>
            <p className="text-xs text-muted-foreground">
              Learning progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quizzes Taken</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuizzesTaken}</div>
            <p className="text-xs text-muted-foreground">
              Assessment attempts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement Level</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <div className="text-2xl font-bold">{Math.round(averageEngagementScore)}</div>
              <Badge variant="secondary" className={`${engagementLevel.color} text-white`}>
                {engagementLevel.level}
              </Badge>
            </div>
            <Progress value={averageEngagementScore} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="analytics" className="space-y-4">
        <TabsList>
          <TabsTrigger value="analytics">Learning Analytics</TabsTrigger>
          <TabsTrigger value="certificates">Certificates</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Engagement Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Engagement Trend</CardTitle>
                <CardDescription>Your learning engagement over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="engagement" 
                      stroke="hsl(var(--primary))" 
                      fill="hsl(var(--primary))" 
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Activity Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Activity Distribution</CardTitle>
                <CardDescription>Your learning activities breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Study Time Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Study Time</CardTitle>
                <CardDescription>Daily study hours</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}h`, 'Study Time']} />
                    <Line 
                      type="monotone" 
                      dataKey="timeSpent" 
                      stroke="hsl(var(--secondary))" 
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Activity Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your learning activities this week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {chartData.slice(-7).map((day, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{day.date}</span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          <span>{day.lessons} lessons</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <PlayCircle className="h-3 w-3 text-blue-500" />
                          <span>{day.timeSpent.toFixed(1)}h</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="certificates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-5 w-5" />
                <span>Your Certificates</span>
              </CardTitle>
              <CardDescription>
                Certificates earned for completing courses
              </CardDescription>
            </CardHeader>
            <CardContent>
              {certificates.length === 0 ? (
                <div className="text-center py-8">
                  <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No certificates earned yet</p>
                  <p className="text-sm text-muted-foreground">Complete a course to earn your first certificate!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {certificates.map((certificate) => (
                    <Card key={certificate.id} className="border-2 border-yellow-200">
                      <CardContent className="p-6">
                        <div className="text-center space-y-4">
                          <Trophy className="h-12 w-12 text-yellow-500 mx-auto" />
                          <div>
                            <h3 className="font-semibold">{certificate.course?.title}</h3>
                            <p className="text-sm text-muted-foreground">
                              Completed on {new Date(certificate.issued_at).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                            Certificate of Completion
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Learning Recommendations</CardTitle>
              <CardDescription>
                Personalized suggestions to enhance your learning
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recommendations.length === 0 ? (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No recommendations available</p>
                  <p className="text-sm text-muted-foreground">Continue learning to get personalized recommendations!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recommendations.map((rec) => (
                    <div key={rec.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                      <div className="flex-shrink-0">
                        <div className={`w-2 h-2 rounded-full ${
                          rec.priority >= 4 ? 'bg-red-500' : 
                          rec.priority >= 3 ? 'bg-yellow-500' : 'bg-green-500'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{rec.recommendation_type.replace('_', ' ').toUpperCase()}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {rec.recommendation_data.message || 'Continue your learning journey'}
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant="outline">
                            Priority: {rec.priority}/5
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(rec.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};