import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';
import { 
  GraduationCap, 
  BookOpen, 
  Award, 
  Calendar, 
  Clock,
  Users,
  TrendingUp,
  Plus,
  Search,
  Filter,
  Play,
  CheckCircle2,
  Star,
  BarChart3,
  Brain,
  Target
} from 'lucide-react';

interface TrainingCourse {
  id: string;
  title: string;
  description: string;
  category: 'technical' | 'leadership' | 'compliance' | 'soft_skills' | 'certification';
  level: 'beginner' | 'intermediate' | 'advanced';
  format: 'online' | 'in_person' | 'hybrid' | 'self_paced';
  duration: number; // in hours
  provider: string;
  instructor?: string;
  rating: number;
  reviewCount: number;
  enrolledCount: number;
  status: 'available' | 'coming_soon' | 'archived';
  tags: string[];
  prerequisites?: string[];
  learningObjectives: string[];
  cost?: number;
  thumbnailUrl?: string;
}

interface TrainingEnrollment {
  id: string;
  courseId: string;
  employeeId: string;
  employeeName: string;
  enrolledDate: string;
  startedDate?: string;
  completedDate?: string;
  progress: number;
  status: 'enrolled' | 'in_progress' | 'completed' | 'dropped';
  timeSpent: number; // in hours
  score?: number;
  certificateUrl?: string;
}

interface DevelopmentPlan {
  id: string;
  employeeId: string;
  employeeName: string;
  position: string;
  createdDate: string;
  goals: {
    id: string;
    title: string;
    description: string;
    targetDate: string;
    status: 'not_started' | 'in_progress' | 'completed';
    courses: string[]; // course IDs
  }[];
  skills: {
    name: string;
    currentLevel: number;
    targetLevel: number;
    priority: 'high' | 'medium' | 'low';
  }[];
  budget: number;
  spent: number;
}

const TrainingDevelopment: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'courses' | 'enrollments' | 'plans'>('courses');
  const { trainingPrograms, trainingEnrollments, isLoading } = useComprehensiveHR();

  // Use real data from database  
  const courses = trainingPrograms || [];
  const enrollments = trainingEnrollments || [];
  
  // Development plans — empty until created by users
  const developmentPlans: DevelopmentPlan[] = [];


  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading training data...</p>
        </div>
      </div>
    );
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical':
        return <BookOpen className="h-4 w-4" />;
      case 'leadership':
        return <Users className="h-4 w-4" />;
      case 'compliance':
        return <Award className="h-4 w-4" />;
      case 'soft_skills':
        return <Brain className="h-4 w-4" />;
      case 'certification':
        return <GraduationCap className="h-4 w-4" />;
      default:
        return <BookOpen className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'technical':
        return 'bg-blue-100 text-blue-800';
      case 'leadership':
        return 'bg-purple-100 text-purple-800';
      case 'compliance':
        return 'bg-orange-100 text-orange-800';
      case 'soft_skills':
        return 'bg-green-100 text-green-800';
      case 'certification':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'enrolled':
        return 'bg-gray-100 text-gray-800';
      case 'dropped':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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

  const filteredCourses = courses.filter(course => {
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Training & Development</h2>
          <p className="text-muted-foreground">Employee learning, skill development, and career growth</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Course
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Enrollments</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enrollments.filter(e => e.status === 'in_progress').length}</div>
            <p className="text-xs text-muted-foreground">Currently learning</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89%</div>
            <p className="text-xs text-muted-foreground">Average completion</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Certificates Earned</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enrollments.filter(e => e.certificate_issued).length}</div>
            <p className="text-xs text-muted-foreground">This quarter</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Training Budget</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${developmentPlans.reduce((sum, plan) => sum + plan.spent, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Spent this year</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="courses" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="courses">Course Catalog</TabsTrigger>
          <TabsTrigger value="enrollments">Enrollments</TabsTrigger>
          <TabsTrigger value="development">Development Plans</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="courses">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="leadership">Leadership</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="soft_skills">Soft Skills</SelectItem>
                  <SelectItem value="certification">Certification</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <Card key={course.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <Badge className={getCategoryColor(course.category)}>
                        {getCategoryIcon(course.category)}
                        <span className="ml-1 capitalize">{course.category.replace('_', ' ')}</span>
                      </Badge>
                      <Badge className={getLevelColor(course.level)}>
                        {course.level}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{course.title}</CardTitle>
                    <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1">
                        <div className="flex">{renderStars(4.5)}</div>
                        <span className="font-medium">4.5</span>
                        <span className="text-muted-foreground">(32)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{course.duration_hours}h</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">By Training Provider</span>
                      <span className="font-medium">$299</span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      <Badge variant="outline" className="text-xs">
                        {course.category}
                      </Badge>
                    </div>

                    <Button className="w-full">
                      <Play className="h-4 w-4 mr-2" />
                      Enroll Now
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="enrollments">
          <Card>
            <CardHeader>
              <CardTitle>Training Enrollments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {enrollments.map((enrollment) => {
                const course = courses.find(c => c.id === enrollment.program_id);
                return (
                  <div key={enrollment.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium">{enrollment.hr_training_programs?.title || 'Training Program'}</div>
                        <div className="text-sm text-muted-foreground">Employee ID: {enrollment.employee_id}</div>
                        <div className="text-xs text-muted-foreground">
                          Enrolled: {new Date(enrollment.enrolled_at).toLocaleDateString()}
                        </div>
                      </div>
                      <Badge className={getStatusColor(enrollment.status)}>
                        {enrollment.status === 'in_progress' ? 'In Progress' : enrollment.status}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Progress</span>
                        <span className="font-medium">{enrollment.progress}%</span>
                      </div>
                      <Progress value={enrollment.progress} className="h-2" />
                    </div>

                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Score: {enrollment.score || 0}%</span>
                      {enrollment.certificate_issued && (
                        <Button variant="outline" size="sm">
                          <Award className="h-4 w-4 mr-1" />
                          Certificate
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="development">
          <div className="space-y-6">
            {developmentPlans.map((plan) => (
              <Card key={plan.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{plan.employeeName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{plan.position}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Budget</div>
                      <div className="font-medium">${plan.spent.toLocaleString()} / ${plan.budget.toLocaleString()}</div>
                      <Progress value={(plan.spent / plan.budget) * 100} className="w-24 h-2 mt-1" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-3">Development Goals</h4>
                    <div className="space-y-3">
                      {plan.goals.map((goal) => (
                        <div key={goal.id} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-medium">{goal.title}</div>
                            <Badge className={goal.status === 'completed' ? 'bg-green-100 text-green-800' : 
                                             goal.status === 'in_progress' ? 'bg-blue-100 text-blue-800' : 
                                             'bg-gray-100 text-gray-800'}>
                              {goal.status.replace('_', ' ')}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{goal.description}</p>
                          <div className="text-xs text-muted-foreground">
                            Target: {new Date(goal.targetDate).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-3">Skills Development</h4>
                    <div className="space-y-3">
                      {plan.skills.map((skill, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{skill.name}</span>
                            <div className="flex items-center gap-2">
                              <Badge className={skill.priority === 'high' ? 'bg-red-100 text-red-800' :
                                              skill.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                              'bg-green-100 text-green-800'}>
                                {skill.priority}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {skill.currentLevel}/10 → {skill.targetLevel}/10
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Progress value={(skill.currentLevel / 10) * 100} className="flex-1 h-2" />
                            <Progress value={(skill.targetLevel / 10) * 100} className="flex-1 h-2 opacity-30" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Training Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Analytics Dashboard</h3>
                <p className="text-muted-foreground">
                  Comprehensive training analytics and insights will be available here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TrainingDevelopment;