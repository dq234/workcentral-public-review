import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { GraduationCap, Users, BookOpen, Award, TrendingUp, AlertTriangle, CheckCircle, Play, Clock, Target, Shield, Eye, FileText } from 'lucide-react';

interface TrainingModule {
  id: string;
  title: string;
  category: string;
  duration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  completionRate: number;
  participants: number;
  rating: number;
  status: 'active' | 'draft' | 'archived';
  description: string;
  lastUpdated: string;
}

interface UserProgress {
  userId: string;
  name: string;
  department: string;
  completedModules: number;
  totalModules: number;
  completionRate: number;
  lastActivity: string;
  riskScore: number;
  certifications: string[];
}

interface SecurityAssessment {
  id: string;
  title: string;
  category: string;
  questions: number;
  passingScore: number;
  attempts: number;
  averageScore: number;
  completionRate: number;
  timeLimit: number;
}

interface TrainingMetrics {
  metric: string;
  value: number;
  change: number;
  target?: number;
}

const SecurityTrainingAwareness: React.FC = () => {
  const [trainingModules, setTrainingModules] = useState<TrainingModule[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [assessments, setAssessments] = useState<SecurityAssessment[]>([]);
  const [metrics, setMetrics] = useState<TrainingMetrics[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    // Mock data
    setTrainingModules([
      {
        id: '1',
        title: 'Phishing Awareness & Email Security',
        category: 'Email Security',
        duration: 25,
        difficulty: 'beginner',
        completionRate: 94,
        participants: 245,
        rating: 4.7,
        status: 'active',
        description: 'Learn to identify and respond to phishing attempts and email-based threats',
        lastUpdated: '2024-01-10'
      },
      {
        id: '2',
        title: 'Password Security & Multi-Factor Authentication',
        category: 'Authentication',
        duration: 20,
        difficulty: 'beginner',
        completionRate: 89,
        participants: 238,
        rating: 4.5,
        status: 'active',
        description: 'Best practices for password creation and MFA usage',
        lastUpdated: '2024-01-08'
      },
      {
        id: '3',
        title: 'Social Engineering Defense',
        category: 'Social Engineering',
        duration: 35,
        difficulty: 'intermediate',
        completionRate: 76,
        participants: 189,
        rating: 4.8,
        status: 'active',
        description: 'Recognize and defend against social engineering attacks',
        lastUpdated: '2024-01-12'
      },
      {
        id: '4',
        title: 'Data Classification & Handling',
        category: 'Data Protection',
        duration: 30,
        difficulty: 'intermediate',
        completionRate: 82,
        participants: 156,
        rating: 4.6,
        status: 'active',
        description: 'Proper data classification and secure handling procedures',
        lastUpdated: '2024-01-05'
      },
      {
        id: '5',
        title: 'Incident Response for End Users',
        category: 'Incident Response',
        duration: 40,
        difficulty: 'advanced',
        completionRate: 68,
        participants: 134,
        rating: 4.9,
        status: 'active',
        description: 'How to identify, report, and respond to security incidents',
        lastUpdated: '2024-01-15'
      },
      {
        id: '6',
        title: 'Mobile Device Security',
        category: 'Device Security',
        duration: 22,
        difficulty: 'beginner',
        completionRate: 91,
        participants: 267,
        rating: 4.4,
        status: 'active',
        description: 'Securing mobile devices and remote work practices',
        lastUpdated: '2024-01-09'
      }
    ]);

    setUserProgress([
      {
        userId: '1',
        name: 'John Smith',
        department: 'Finance',
        completedModules: 5,
        totalModules: 6,
        completionRate: 83,
        lastActivity: '2024-01-15T10:30:00Z',
        riskScore: 15,
        certifications: ['Phishing Awareness', 'Password Security']
      },
      {
        userId: '2',
        name: 'Sarah Johnson',
        department: 'HR',
        completedModules: 6,
        totalModules: 6,
        completionRate: 100,
        lastActivity: '2024-01-14T16:45:00Z',
        riskScore: 8,
        certifications: ['Phishing Awareness', 'Password Security', 'Social Engineering Defense']
      },
      {
        userId: '3',
        name: 'Mike Davis',
        department: 'IT',
        completedModules: 4,
        totalModules: 6,
        completionRate: 67,
        lastActivity: '2024-01-12T09:15:00Z',
        riskScore: 22,
        certifications: ['Incident Response']
      },
      {
        userId: '4',
        name: 'Emily Chen',
        department: 'Marketing',
        completedModules: 3,
        totalModules: 6,
        completionRate: 50,
        lastActivity: '2024-01-10T14:20:00Z',
        riskScore: 35,
        certifications: ['Mobile Device Security']
      }
    ]);

    setAssessments([
      {
        id: '1',
        title: 'Phishing Identification Test',
        category: 'Email Security',
        questions: 15,
        passingScore: 80,
        attempts: 342,
        averageScore: 87,
        completionRate: 94,
        timeLimit: 20
      },
      {
        id: '2',
        title: 'Password Security Quiz',
        category: 'Authentication',
        questions: 10,
        passingScore: 70,
        attempts: 298,
        averageScore: 91,
        completionRate: 89,
        timeLimit: 15
      },
      {
        id: '3',
        title: 'Social Engineering Scenarios',
        category: 'Social Engineering',
        questions: 20,
        passingScore: 75,
        attempts: 156,
        averageScore: 82,
        completionRate: 76,
        timeLimit: 30
      }
    ]);

    setMetrics([
      { metric: 'Overall Completion Rate', value: 84, change: 6, target: 90 },
      { metric: 'Average Assessment Score', value: 87, change: 3, target: 85 },
      { metric: 'Time to Complete Training', value: 14, change: -8, target: 21 },
      { metric: 'Security Incident Reports', value: 23, change: -15, target: 10 },
      { metric: 'User Risk Score', value: 18, change: -12, target: 15 },
      { metric: 'Training Engagement', value: 92, change: 8, target: 90 }
    ]);
  }, []);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'default';
      case 'intermediate': return 'secondary';
      case 'advanced': return 'destructive';
      default: return 'outline';
    }
  };

  const getRiskColor = (score: number) => {
    if (score <= 15) return 'text-green-500';
    if (score <= 30) return 'text-yellow-500';
    if (score <= 50) return 'text-orange-500';
    return 'text-destructive';
  };

  const getRiskBadge = (score: number) => {
    if (score <= 15) return 'default';
    if (score <= 30) return 'secondary';
    if (score <= 50) return 'default';
    return 'destructive';
  };

  const filteredModules = selectedCategory === 'all' 
    ? trainingModules 
    : trainingModules.filter(module => module.category === selectedCategory);

  const categories = [...new Set(trainingModules.map(m => m.category))];

  const departmentData = [
    { department: 'Finance', completion: 83, participants: 45 },
    { department: 'HR', completion: 92, participants: 23 },
    { department: 'IT', completion: 78, participants: 56 },
    { department: 'Marketing', completion: 71, participants: 34 },
    { department: 'Sales', completion: 69, participants: 67 },
    { department: 'Operations', completion: 85, participants: 43 }
  ];

  const monthlyProgress = [
    { month: 'Sep', completed: 156, enrolled: 245 },
    { month: 'Oct', completed: 189, enrolled: 267 },
    { month: 'Nov', completed: 223, enrolled: 278 },
    { month: 'Dec', completed: 245, enrolled: 289 },
    { month: 'Jan', completed: 267, enrolled: 295 }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Security Training & Awareness</h2>
          <p className="text-muted-foreground">Comprehensive security education and awareness program</p>
        </div>
        <div className="flex gap-2">
          <Button>
            <BookOpen className="h-4 w-4 mr-2" />
            Create Module
          </Button>
          <Button variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.metric}>
            <CardContent className="pt-4">
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">
                  {metric.value}{metric.metric.includes('Rate') || metric.metric.includes('Engagement') || metric.metric.includes('Score') ? '%' : metric.metric.includes('Time') ? 'd' : ''}
                </div>
                <p className="text-sm font-medium text-muted-foreground">{metric.metric}</p>
                <div className="flex items-center justify-center gap-1 text-xs">
                  <TrendingUp className={`h-3 w-3 ${metric.change > 0 ? 'text-green-500' : 'text-destructive'} ${metric.change < 0 ? 'rotate-180' : ''}`} />
                  <span className={metric.change > 0 ? 'text-green-500' : 'text-destructive'}>
                    {Math.abs(metric.change)}%
                  </span>
                </div>
                {metric.target && (
                  <Progress value={(metric.value / metric.target) * 100} className="h-1" />
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="modules" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="modules">Training Modules</TabsTrigger>
          <TabsTrigger value="progress">User Progress</TabsTrigger>
          <TabsTrigger value="assessments">Assessments</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="modules" className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline">Bulk Actions</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredModules.map((module) => (
              <Card key={module.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-lg">{module.title}</span>
                    <Badge variant={getDifficultyColor(module.difficulty) as any}>
                      {module.difficulty}
                    </Badge>
                  </CardTitle>
                  <CardDescription>{module.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Category:</span>
                      <span className="font-medium">{module.category}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Duration:</span>
                      <span className="font-medium">{module.duration} min</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Participants:</span>
                      <span className="font-medium">{module.participants}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Completion Rate:</span>
                      <span className="font-medium">{module.completionRate}%</span>
                    </div>
                    <Progress value={module.completionRate} className="h-2" />
                    <div className="flex justify-between text-sm">
                      <span>Rating:</span>
                      <div className="flex items-center gap-1">
                        <span className="font-medium">{module.rating}</span>
                        <div className="flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className={`w-3 h-3 ${i < Math.floor(module.rating) ? 'text-yellow-400' : 'text-gray-300'}`}>
                              ⭐
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button size="sm" className="flex-1">
                        <Play className="h-3 w-3 mr-1" />
                        Launch
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Eye className="h-3 w-3 mr-1" />
                        Preview
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <div className="space-y-4">
            {userProgress.map((user) => (
              <Card key={user.userId}>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{user.name}</h4>
                        <p className="text-sm text-muted-foreground">{user.department}</p>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={getRiskBadge(user.riskScore) as any}>
                          Risk: {user.riskScore}
                        </Badge>
                        <span className="font-semibold">{user.completionRate}%</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {user.completedModules} of {user.totalModules} modules
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-4 space-y-3">
                    <Progress value={user.completionRate} />
                    
                    <div className="flex justify-between text-sm">
                      <span>Last Activity:</span>
                      <span>{new Date(user.lastActivity).toLocaleDateString()}</span>
                    </div>
                    
                    {user.certifications.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-2">Certifications:</p>
                        <div className="flex flex-wrap gap-1">
                          {user.certifications.map((cert) => (
                            <Badge key={cert} variant="outline" className="text-xs">
                              <Award className="h-3 w-3 mr-1" />
                              {cert}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="assessments" className="space-y-4">
          <div className="space-y-4">
            {assessments.map((assessment) => (
              <Card key={assessment.id}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg">{assessment.title}</h4>
                      <p className="text-sm text-muted-foreground mb-3">{assessment.category}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Questions:</span>
                          <p className="font-medium">{assessment.questions}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Passing Score:</span>
                          <p className="font-medium">{assessment.passingScore}%</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Average Score:</span>
                          <p className="font-medium text-green-500">{assessment.averageScore}%</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Time Limit:</span>
                          <p className="font-medium">{assessment.timeLimit} min</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-center space-y-2">
                      <div className="text-2xl font-bold">{assessment.completionRate}%</div>
                      <p className="text-xs text-muted-foreground">Completion Rate</p>
                      <p className="text-xs text-muted-foreground">{assessment.attempts} attempts</p>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <Progress value={assessment.completionRate} />
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" variant="outline">Edit Assessment</Button>
                      <Button size="sm" variant="outline">View Results</Button>
                      <Button size="sm" variant="outline">Download Report</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Training Progress by Department</CardTitle>
                <CardDescription>Completion rates across organizational units</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="department" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="completion" fill="hsl(var(--primary))" name="Completion %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Training Progress</CardTitle>
                <CardDescription>Training enrollment and completion trends</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyProgress}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="enrolled" stroke="hsl(var(--primary))" strokeWidth={2} name="Enrolled" />
                    <Line type="monotone" dataKey="completed" stroke="hsl(var(--secondary))" strokeWidth={2} name="Completed" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Module Popularity</CardTitle>
                <CardDescription>Most completed training modules</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={trainingModules.map(m => ({ name: m.title.split(' ')[0], value: m.participants }))}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {trainingModules.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={`hsl(${index * 45}, 70%, 60%)`} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Training Effectiveness</CardTitle>
                <CardDescription>Impact of training on security incidents</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Phishing Click Rate</span>
                    <span className="font-semibold text-green-500">-67%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Security Incident Reports</span>
                    <span className="font-semibold text-green-500">+156%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Password Policy Compliance</span>
                    <span className="font-semibold text-green-500">+89%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">MFA Adoption Rate</span>
                    <span className="font-semibold text-green-500">+234%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Overall Risk Score</span>
                    <span className="font-semibold text-green-500">-43%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Training Configuration</CardTitle>
                <CardDescription>Configure training program settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Mandatory Training</label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Automatic Enrollment</label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Progress Tracking</label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Completion Certificates</label>
                    <Switch />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Training Frequency</label>
                  <Select defaultValue="quarterly">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="biannual">Bi-annual</SelectItem>
                      <SelectItem value="annual">Annual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Completion Deadline (days)</label>
                  <Input type="number" defaultValue="30" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notification Settings</CardTitle>
                <CardDescription>Configure training notifications and reminders</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Email Reminders</label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Manager Notifications</label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Slack Integration</label>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">SMS Alerts</label>
                    <Switch />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Reminder Schedule</label>
                  <Select defaultValue="weekly">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="biweekly">Bi-weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Custom Message</label>
                  <Textarea placeholder="Optional custom message for training notifications..." />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SecurityTrainingAwareness;