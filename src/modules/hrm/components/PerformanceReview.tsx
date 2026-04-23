
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Star, 
  TrendingUp, 
  User, 
  Calendar, 
  Target,
  Plus,
  MoreHorizontal,
  Award,
  MessageSquare
} from 'lucide-react';
import { useHRData } from '../hooks/useHRData';

const PerformanceReviewComponent: React.FC = () => {
  const { employees, performanceReviews, isLoading } = useHRData();
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);

  const upcomingReviews = [
    {
      id: '1',
      employeeId: '1',
      employeeName: 'Sarah Johnson',
      position: 'Frontend Developer',
      reviewType: 'Annual',
      dueDate: '2024-02-15',
      status: 'scheduled',
      lastReviewScore: 4.2
    },
    {
      id: '2',
      employeeId: '2',
      employeeName: 'Michael Chen',
      position: 'Marketing Specialist',
      reviewType: 'Quarterly',
      dueDate: '2024-02-20',
      status: 'in_progress',
      lastReviewScore: 3.8
    },
    {
      id: '3',
      employeeId: '3',
      employeeName: 'Emily Rodriguez',
      position: 'Sales Representative',
      reviewType: 'Mid-Year',
      dueDate: '2024-02-25',
      status: 'pending',
      lastReviewScore: 4.5
    }
  ];

  const reviewTemplates = [
    {
      id: '1',
      name: 'Annual Performance Review',
      categories: ['Goals Achievement', 'Skills Development', 'Team Collaboration', 'Leadership'],
      duration: '60 minutes',
      type: 'comprehensive'
    },
    {
      id: '2',
      name: 'Quarterly Check-in',
      categories: ['Progress Update', 'Challenges', 'Support Needed'],
      duration: '30 minutes',
      type: 'quick'
    },
    {
      id: '3',
      name: '360-Degree Review',
      categories: ['Self Assessment', 'Peer Feedback', 'Manager Evaluation'],
      duration: '90 minutes',
      type: 'comprehensive'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'scheduled':
        return 'bg-yellow-100 text-yellow-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 4.5) return 'text-green-600';
    if (score >= 3.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`h-4 w-4 ${
          index < Math.floor(rating) 
            ? 'fill-yellow-400 text-yellow-400' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Helmet>
        <title>Performance Reviews | WorkCentral</title>
        <meta name="description" content="Manage employee performance reviews and evaluations." />
      </Helmet>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Performance Reviews</h1>
        <p className="text-muted-foreground">
          Track and manage employee performance evaluations and development
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Reviews</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingReviews.length}</div>
            <p className="text-xs text-muted-foreground">Due this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.2</div>
            <p className="text-xs text-muted-foreground">Out of 5.0</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28</div>
            <p className="text-xs text-muted-foreground">This quarter</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Performers</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18</div>
            <p className="text-xs text-muted-foreground">Score ≥ 4.0</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="reviews" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="reviews">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Upcoming Reviews</CardTitle>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Schedule Review
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {upcomingReviews.map((review) => (
                    <div
                      key={review.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedEmployee === review.id ? 'border-primary bg-primary/5' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedEmployee(review.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="font-medium">{review.employeeName}</div>
                          <div className="text-sm text-muted-foreground">{review.position}</div>
                        </div>
                        <Badge className={getStatusColor(review.status)}>
                          {review.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Type:</span>
                          <span>{review.reviewType}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-muted-foreground">Last:</span>
                          <span className={getScoreColor(review.lastReviewScore)}>
                            {review.lastReviewScore}
                          </span>
                          <div className="flex">{renderStars(review.lastReviewScore)}</div>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-2">
                        Due: {new Date(review.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Completed Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performanceReviews.slice(0, 5).map((review) => {
                    const employee = employees.find(emp => emp.id === review.employee_id);
                    return (
                      <div key={review.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="font-medium">
                              {employee ? `${employee.first_name} ${employee.last_name}` : 'Unknown Employee'}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {employee?.department} • {new Date(review.review_date).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <div className={`font-medium ${getScoreColor(review.overall_score)}`}>
                              {review.overall_score}
                            </div>
                            <div className="flex">{renderStars(review.overall_score)}</div>
                          </div>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>Review Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reviewTemplates.map((template) => (
                  <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <div className="text-sm font-medium">Categories:</div>
                          <div className="flex flex-wrap gap-1">
                            {template.categories.map((category, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {category}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Duration:</span>
                          <span>{template.duration}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Type:</span>
                          <Badge variant="outline">{template.type}</Badge>
                        </div>
                      </div>
                      <Button className="w-full mt-4" variant="outline">
                        Use Template
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { range: '4.5 - 5.0', count: 12, percentage: 24, color: 'bg-green-500' },
                    { range: '4.0 - 4.4', count: 18, percentage: 36, color: 'bg-blue-500' },
                    { range: '3.5 - 3.9', count: 15, percentage: 30, color: 'bg-yellow-500' },
                    { range: '3.0 - 3.4', count: 4, percentage: 8, color: 'bg-orange-500' },
                    { range: '< 3.0', count: 1, percentage: 2, color: 'bg-red-500' }
                  ].map((item, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{item.range}</span>
                        <span>{item.count} employees ({item.percentage}%)</span>
                      </div>
                      <Progress value={item.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Review Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { status: 'Completed', count: 28, color: 'bg-green-100 text-green-800' },
                    { status: 'In Progress', count: 5, color: 'bg-blue-100 text-blue-800' },
                    { status: 'Scheduled', count: 8, color: 'bg-yellow-100 text-yellow-800' },
                    { status: 'Overdue', count: 2, color: 'bg-red-100 text-red-800' }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Badge className={item.color}>
                          {item.status}
                        </Badge>
                      </div>
                      <div className="font-medium">{item.count}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="goals">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Performance Goals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Goals Management</h3>
                <p className="text-muted-foreground">
                  Performance goals and tracking functionality will be available here
                </p>
                <Button className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Set Goals
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PerformanceReviewComponent;
