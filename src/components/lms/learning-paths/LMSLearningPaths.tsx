import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Route, 
  Plus, 
  BookOpen, 
  Users, 
  Clock, 
  Target,
  ArrowRight,
  CheckCircle,
  PlayCircle
} from 'lucide-react';
import { useEnhancedLMS } from '@/hooks/useEnhancedLMS';

interface LearningPath {
  id: string;
  title: string;
  description: string;
  courses: string[];
  estimatedDuration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  enrolledStudents: number;
  completionRate: number;
  isActive: boolean;
}

const LMSLearningPaths: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');

  // Mock learning paths data - will be replaced with real data from lms_learning_paths table
  const learningPaths: LearningPath[] = [
    {
      id: '1',
      title: 'Full Stack Development Bootcamp',
      description: 'Complete journey from frontend to backend development',
      courses: ['React Fundamentals', 'Node.js Backend', 'Database Design'],
      estimatedDuration: 180,
      difficulty: 'intermediate',
      enrolledStudents: 245,
      completionRate: 78,
      isActive: true
    },
    {
      id: '2',
      title: 'Data Science Master Path',
      description: 'Comprehensive data science curriculum with machine learning',
      courses: ['Python Basics', 'Statistics', 'Machine Learning'],
      estimatedDuration: 120,
      difficulty: 'advanced',
      enrolledStudents: 189,
      completionRate: 65,
      isActive: true
    }
  ];

  const filteredPaths = learningPaths.filter(path =>
    path.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    path.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'advanced': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const CreatePathForm = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Create New Learning Path
        </CardTitle>
        <CardDescription>
          Design a structured sequence of courses for targeted learning outcomes
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input placeholder="Path title" />
          <select className="px-3 py-2 border border-border rounded-md bg-background">
            <option value="">Select difficulty</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        <textarea 
          className="w-full px-3 py-2 border border-border rounded-md bg-background"
          placeholder="Path description and learning objectives"
          rows={3}
        />
        <div className="space-y-2">
          <label className="text-sm font-medium">Course Sequence</label>
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <Route className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Drag and drop courses to create the learning path</p>
            <Button variant="outline" size="sm" className="mt-2">
              <Plus className="h-4 w-4 mr-2" />
              Add Course
            </Button>
          </div>
        </div>
        <div className="flex gap-2">
          <Button>Create Learning Path</Button>
          <Button variant="outline">Save as Draft</Button>
        </div>
      </CardContent>
    </Card>
  );

  const PathAnalytics = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Total Paths</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{learningPaths.length}</div>
          <p className="text-xs text-muted-foreground">
            +2 from last month
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Active Learners</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {learningPaths.reduce((sum, path) => sum + path.enrolledStudents, 0)}
          </div>
          <p className="text-xs text-muted-foreground">
            Across all paths
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Avg. Completion</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {Math.round(learningPaths.reduce((sum, path) => sum + path.completionRate, 0) / learningPaths.length)}%
          </div>
          <p className="text-xs text-muted-foreground">
            Overall completion rate
          </p>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Learning Paths</h2>
          <p className="text-muted-foreground">
            Create structured learning journeys with course sequences
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New Learning Path
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="create">Create Path</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="flex items-center gap-4">
            <Input
              placeholder="Search learning paths..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredPaths.map((path) => (
              <Card key={path.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="text-lg">{path.title}</CardTitle>
                      <Badge className={getDifficultyColor(path.difficulty)}>
                        {path.difficulty}
                      </Badge>
                    </div>
                    <Button variant="ghost" size="sm">
                      <PlayCircle className="h-4 w-4" />
                    </Button>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {path.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{path.completionRate}%</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${path.completionRate}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <BookOpen className="h-4 w-4" />
                      {path.courses.length} courses
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {path.estimatedDuration}d
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {path.enrolledStudents} students
                    </div>
                    <div className="flex items-center gap-1">
                      <Target className="h-4 w-4" />
                      {path.completionRate}% complete
                    </div>
                  </div>

                  <div className="pt-2 border-t">
                    <div className="text-sm font-medium mb-2">Course Sequence:</div>
                    <div className="space-y-1">
                      {path.courses.slice(0, 3).map((course, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          <span className="truncate">{course}</span>
                          {index < path.courses.length - 1 && (
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                          )}
                        </div>
                      ))}
                      {path.courses.length > 3 && (
                        <div className="text-xs text-muted-foreground">
                          +{path.courses.length - 3} more courses
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Edit Path
                    </Button>
                    <Button size="sm" className="flex-1">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="create">
          <CreatePathForm />
        </TabsContent>

        <TabsContent value="analytics">
          <PathAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export { LMSLearningPaths };
export default LMSLearningPaths;