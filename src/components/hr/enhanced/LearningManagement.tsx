import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  BookOpen, 
  Play, 
  CheckCircle, 
  Clock, 
  Star, 
  TrendingUp,
  Brain,
  Award,
  Search,
  Filter,
  Target,
  BarChart3,
  Users,
  Calendar
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

const LearningManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const { employees, departments, isLoading } = useComprehensiveHR();
  
  // Generate learning data based on departments
  const courses = departments.map((dept, index) => ({
    id: index + 1,
    title: `${dept.name} Professional Development`,
    category: 'Professional',
    duration: '8 hours',
    difficulty: 'Intermediate',
    enrolled: Math.floor(Math.random() * 50) + 10,
    rating: 4.2 + Math.random() * 0.8,
    instructor: 'Training Team',
    progress: Math.floor(Math.random() * 100),
    status: 'available',
    skills: ['Professional Skills', 'Leadership', 'Communication'],
    thumbnail: null
  })).concat([
    {
      id: 999,
      title: 'General Skills Training',
      category: 'General',
      duration: '6 hours',
      difficulty: 'Beginner',
      enrolled: 45,
      rating: 4.5,
      instructor: 'Expert Trainer',
      progress: 0,
      status: 'available',
      skills: ['Basic Skills', 'Fundamentals'],
      thumbnail: null
    },
    {
      id: 2,
      title: 'Leadership in Tech',
      category: 'Leadership',
      duration: '4 hours',
      difficulty: 'Intermediate',
      enrolled: 32,
      rating: 4.6,
      instructor: 'Michael Johnson',
      progress: 0,
      status: 'not-started',
      skills: ['Leadership', 'Management', 'Communication'],
      thumbnail: null
    },
    {
      id: 3,
      title: 'Data Analysis with Python',
      category: 'Technical',
      duration: '8 hours',
      difficulty: 'Beginner',
      enrolled: 28,
      rating: 4.9,
      instructor: 'Lisa Park',
      progress: 100,
      status: 'completed',
      skills: ['Python', 'Data Science', 'Analytics'],
      thumbnail: null
    },
    {
      id: 4,
      title: 'Effective Communication',
      category: 'Soft Skills',
      duration: '3 hours',
      difficulty: 'Beginner',
      enrolled: 67,
      rating: 4.7,
      instructor: 'James Wilson',
      progress: 30,
      status: 'in-progress',
      skills: ['Communication', 'Presentation', 'Public Speaking'],
      thumbnail: null
    }
  ]);

  const learningPaths = [
    {
      id: 1,
      title: 'Full Stack Developer',
      description: 'Complete path from frontend to backend development',
      courses: 8,
      duration: '40 hours',
      progress: 45,
      level: 'Beginner to Advanced',
      skills: ['React', 'Node.js', 'Database', 'DevOps']
    },
    {
      id: 2,
      title: 'Product Management',
      description: 'Learn product strategy, user research, and agile methodologies',
      courses: 6,
      duration: '25 hours',
      progress: 70,
      level: 'Intermediate',
      skills: ['Product Strategy', 'User Research', 'Agile', 'Analytics']
    },
    {
      id: 3,
      title: 'Data Science & AI',
      description: 'Master data analysis, machine learning, and AI fundamentals',
      courses: 10,
      duration: '60 hours',
      progress: 20,
      level: 'Advanced',
      skills: ['Python', 'Machine Learning', 'Statistics', 'AI']
    }
  ];

  const skillGaps = [
    {
      skill: 'Cloud Computing',
      currentLevel: 2,
      targetLevel: 4,
      gap: 2,
      priority: 'high',
      recommendedCourses: ['AWS Fundamentals', 'Azure Basics']
    },
    {
      skill: 'Project Management',
      currentLevel: 3,
      targetLevel: 4,
      gap: 1,
      priority: 'medium',
      recommendedCourses: ['PMP Certification Prep']
    },
    {
      skill: 'Data Visualization',
      currentLevel: 1,
      targetLevel: 3,
      gap: 2,
      priority: 'high',
      recommendedCourses: ['Tableau Basics', 'Power BI Fundamentals']
    }
  ];

  const certifications = [
    {
      id: 1,
      name: 'AWS Cloud Practitioner',
      issuer: 'Amazon Web Services',
      earnedDate: '2024-01-15',
      expiryDate: '2027-01-15',
      status: 'active',
      employee: 'John Doe'
    },
    {
      id: 2,
      name: 'Scrum Master Certified',
      issuer: 'Scrum Alliance',
      earnedDate: '2023-11-20',
      expiryDate: '2025-11-20',
      status: 'active',
      employee: 'Jane Smith'
    },
    {
      id: 3,
      name: 'Google Analytics Individual Qualification',
      issuer: 'Google',
      earnedDate: '2024-02-01',
      expiryDate: '2025-02-01',
      status: 'expiring-soon',
      employee: 'Mike Johnson'
    }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'Advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'not-started': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCertificationStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'expiring-soon': return 'bg-yellow-100 text-yellow-800';
      case 'expired': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Learning Management System</h2>
          <p className="text-muted-foreground">AI-powered skill development and training platform</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            Schedule Training
          </Button>
          <Button>
            <BookOpen className="h-4 w-4 mr-2" />
            Create Course
          </Button>
        </div>
      </div>

      <Tabs defaultValue="courses" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="paths">Learning Paths</TabsTrigger>
          <TabsTrigger value="skills">Skill Gaps</TabsTrigger>
          <TabsTrigger value="certifications">Certifications</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="space-y-6">
          {/* Search and Filters */}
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
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card key={course.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="text-lg line-clamp-2">{course.title}</CardTitle>
                      <CardDescription>{course.category}</CardDescription>
                    </div>
                    <Badge className={getDifficultyColor(course.difficulty)}>
                      {course.difficulty}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {course.duration}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {course.enrolled}
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      {course.rating}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progress</span>
                      <span>{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Instructor: {course.instructor}</p>
                    <div className="flex items-center justify-between">
                      <Badge className={getStatusColor(course.status)}>
                        {course.status.replace('-', ' ')}
                      </Badge>
                      <Button size="sm" className="flex items-center gap-1">
                        {course.status === 'completed' ? (
                          <CheckCircle className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                        {course.status === 'completed' ? 'Review' : 'Continue'}
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {course.skills.slice(0, 3).map((skill) => (
                      <Badge key={skill} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {course.skills.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{course.skills.length - 3}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="paths" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {learningPaths.map((path) => (
              <Card key={path.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle>{path.title}</CardTitle>
                  <CardDescription>{path.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Courses: </span>
                      <span className="font-medium">{path.courses}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Duration: </span>
                      <span className="font-medium">{path.duration}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground">Level: </span>
                      <span className="font-medium">{path.level}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Overall Progress</span>
                      <span>{path.progress}%</span>
                    </div>
                    <Progress value={path.progress} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Skills you'll learn:</p>
                    <div className="flex flex-wrap gap-1">
                      {path.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Button className="w-full">
                    {path.progress > 0 ? 'Continue Path' : 'Start Learning Path'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Skill Gap Analysis
              </CardTitle>
              <CardDescription>
                Identify skills gaps and get personalized learning recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {skillGaps.map((gap, index) => (
                  <div key={index} className="p-4 border rounded-lg space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{gap.skill}</h3>
                      <Badge className={getPriorityColor(gap.priority)}>
                        {gap.priority} priority
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Current Level</span>
                        <span>Target Level</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <Progress value={(gap.currentLevel / 5) * 100} className="h-2" />
                          <p className="text-xs text-muted-foreground mt-1">Level {gap.currentLevel}/5</p>
                        </div>
                        <Target className="h-4 w-4 text-muted-foreground" />
                        <div className="flex-1">
                          <Progress value={(gap.targetLevel / 5) * 100} className="h-2" />
                          <p className="text-xs text-muted-foreground mt-1">Level {gap.targetLevel}/5</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium mb-2">Recommended Courses:</p>
                      <div className="flex flex-wrap gap-2">
                        {gap.recommendedCourses.map((course) => (
                          <Button key={course} variant="outline" size="sm">
                            {course}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="certifications" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Active Certifications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {certifications.map((cert) => (
                    <div key={cert.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Award className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{cert.name}</p>
                          <p className="text-xs text-muted-foreground">{cert.issuer}</p>
                          <p className="text-xs text-muted-foreground">Holder: {cert.employee}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={getCertificationStatusColor(cert.status)}>
                          {cert.status.replace('-', ' ')}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          Expires: {cert.expiryDate}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Certification Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">24</div>
                      <p className="text-sm text-muted-foreground">Active Certs</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">3</div>
                      <p className="text-sm text-muted-foreground">Expiring Soon</p>
                    </div>
                  </div>
                  <Button className="w-full">
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Renewals
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total Enrollments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,247</div>
                <div className="flex items-center gap-1 text-sm text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  +12% this month
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">78%</div>
                <div className="flex items-center gap-1 text-sm text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  +5% this month
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Avg. Course Rating</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">4.7</div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm text-muted-foreground">out of 5</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Training ROI</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">320%</div>
                <div className="flex items-center gap-1 text-sm text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  +45% this quarter
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Learning & Development Reports
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Award className="h-6 w-6 mb-2" />
                  <span>Skills Assessment Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <TrendingUp className="h-6 w-6 mb-2" />
                  <span>Training Effectiveness Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <Users className="h-6 w-6 mb-2" />
                  <span>Department Learning Report</span>
                </Button>
                <Button variant="outline" className="h-24 flex flex-col items-center justify-center">
                  <BarChart3 className="h-6 w-6 mb-2" />
                  <span>Learning ROI Analysis</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LearningManagement;