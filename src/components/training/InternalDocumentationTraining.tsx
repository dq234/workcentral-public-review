import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  BookOpen, 
  GraduationCap, 
  Users, 
  PlayCircle, 
  FileText, 
  Search,
  Eye,
  Star,
  Clock,
  CheckCircle,
  Video,
  MessageSquare,
  Download,
  Share2,
  Edit,
  Plus,
  Filter,
  Bookmark,
  Award,
  Target,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';

interface TrainingModule {
  id: string;
  title: string;
  description: string;
  category: 'onboarding' | 'product' | 'process' | 'compliance' | 'skills';
  type: 'video' | 'document' | 'interactive' | 'quiz';
  duration: number; // in minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  status: 'published' | 'draft' | 'archived';
  completionRate: number;
  rating: number;
  enrollments: number;
  lastUpdated: string;
  author: User;
  content: ModuleContent[];
  prerequisites?: string[];
  learningObjectives: string[];
}

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
}

interface ModuleContent {
  id: string;
  type: 'text' | 'video' | 'quiz' | 'resource';
  title: string;
  content: string;
  duration?: number;
  completed?: boolean;
}

interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  author: User;
  createdAt: string;
  updatedAt: string;
  views: number;
  likes: number;
  status: 'published' | 'draft';
  featured: boolean;
}

interface UserProgress {
  id: string;
  userId: string;
  moduleId: string;
  progress: number;
  completedAt?: string;
  timeSpent: number;
  score?: number;
  certificateIssued?: boolean;
}

const InternalDocumentationTraining: React.FC = () => {
  const [trainingModules, setTrainingModules] = useState<TrainingModule[]>([
    {
      id: '1',
      title: 'WorkCentral Platform Overview',
      description: 'Complete introduction to all WorkCentral features and capabilities',
      category: 'onboarding',
      type: 'interactive',
      duration: 45,
      difficulty: 'beginner',
      status: 'published',
      completionRate: 87,
      rating: 4.8,
      enrollments: 142,
      lastUpdated: '2024-01-20T10:30:00Z',
      author: { id: '1', name: 'Sarah Wilson', email: 'sarah@workcentral.com', role: 'Training Manager' },
      content: [
        { id: '1', type: 'video', title: 'Welcome to WorkCentral', content: 'Introduction video', duration: 10 },
        { id: '2', type: 'text', title: 'Platform Navigation', content: 'How to navigate the platform', duration: 15 },
        { id: '3', type: 'quiz', title: 'Knowledge Check', content: 'Test your understanding', duration: 20 }
      ],
      learningObjectives: [
        'Navigate the main dashboard effectively',
        'Understand core platform features',
        'Complete basic workflow tasks',
        'Access help and support resources'
      ]
    },
    {
      id: '2',
      title: 'Advanced Document Management',
      description: 'Master document versioning, collaboration, and approval workflows',
      category: 'product',
      type: 'video',
      duration: 60,
      difficulty: 'intermediate',
      status: 'published',
      completionRate: 72,
      rating: 4.6,
      enrollments: 89,
      lastUpdated: '2024-01-19T14:15:00Z',
      author: { id: '2', name: 'Mike Johnson', email: 'mike@workcentral.com', role: 'Product Specialist' },
      content: [
        { id: '4', type: 'video', title: 'Document Version Control', content: 'Managing document versions', duration: 20 },
        { id: '5', type: 'video', title: 'Collaboration Features', content: 'Real-time collaboration', duration: 25 },
        { id: '6', type: 'quiz', title: 'Practical Exercise', content: 'Apply your knowledge', duration: 15 }
      ],
      prerequisites: ['1'],
      learningObjectives: [
        'Set up document approval workflows',
        'Manage document versions effectively',
        'Collaborate on documents in real-time',
        'Configure access permissions'
      ]
    },
    {
      id: '3',
      title: 'Data Security & Compliance',
      description: 'Essential security practices and compliance requirements',
      category: 'compliance',
      type: 'document',
      duration: 30,
      difficulty: 'intermediate',
      status: 'published',
      completionRate: 95,
      rating: 4.9,
      enrollments: 156,
      lastUpdated: '2024-01-18T09:00:00Z',
      author: { id: '3', name: 'Alex Chen', email: 'alex@workcentral.com', role: 'Security Officer' },
      content: [
        { id: '7', type: 'text', title: 'Security Fundamentals', content: 'Basic security principles', duration: 10 },
        { id: '8', type: 'text', title: 'Compliance Requirements', content: 'Legal and regulatory compliance', duration: 15 },
        { id: '9', type: 'quiz', title: 'Security Assessment', content: 'Test your knowledge', duration: 5 }
      ],
      learningObjectives: [
        'Understand security best practices',
        'Implement data protection measures',
        'Ensure compliance with regulations',
        'Respond to security incidents'
      ]
    }
  ]);

  const [knowledgeArticles, setKnowledgeArticles] = useState<KnowledgeArticle[]>([
    {
      id: '1',
      title: 'How to Set Up Your First Workspace',
      content: 'Step-by-step guide to creating and configuring your workspace...',
      category: 'Getting Started',
      tags: ['workspace', 'setup', 'configuration'],
      author: { id: '1', name: 'Sarah Wilson', email: 'sarah@workcentral.com', role: 'Training Manager' },
      createdAt: '2024-01-20T10:30:00Z',
      updatedAt: '2024-01-20T10:30:00Z',
      views: 245,
      likes: 18,
      status: 'published',
      featured: true
    },
    {
      id: '2',
      title: 'Troubleshooting Common Integration Issues',
      content: 'Solutions for the most common integration problems...',
      category: 'Troubleshooting',
      tags: ['integrations', 'troubleshooting', 'api'],
      author: { id: '2', name: 'Mike Johnson', email: 'mike@workcentral.com', role: 'Product Specialist' },
      createdAt: '2024-01-19T14:15:00Z',
      updatedAt: '2024-01-19T14:15:00Z',
      views: 189,
      likes: 24,
      status: 'published',
      featured: false
    }
  ]);

  const [userProgress, setUserProgress] = useState<UserProgress[]>([
    { id: '1', userId: 'current', moduleId: '1', progress: 100, completedAt: '2024-01-20T15:30:00Z', timeSpent: 42, score: 92, certificateIssued: true },
    { id: '2', userId: 'current', moduleId: '2', progress: 65, timeSpent: 25 },
    { id: '3', userId: 'current', moduleId: '3', progress: 0, timeSpent: 0 }
  ]);

  const [activeTab, setActiveTab] = useState('training');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedModule, setSelectedModule] = useState<TrainingModule | null>(null);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'onboarding': return Users;
      case 'product': return Target;
      case 'process': return FileText;
      case 'compliance': return Award;
      case 'skills': return TrendingUp;
      default: return BookOpen;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return Video;
      case 'document': return FileText;
      case 'interactive': return PlayCircle;
      case 'quiz': return CheckCircle;
      default: return BookOpen;
    }
  };

  const startModule = (moduleId: string) => {
    const module = trainingModules.find(m => m.id === moduleId);
    if (module) {
      setSelectedModule(module);
      toast.success(`Started "${module.title}"`);
    }
  };

  const completeModule = (moduleId: string) => {
    setUserProgress(prev => prev.map(progress => 
      progress.moduleId === moduleId 
        ? { ...progress, progress: 100, completedAt: new Date().toISOString(), certificateIssued: true }
        : progress
    ));
    toast.success('Module completed! Certificate awarded.');
  };

  const filteredModules = trainingModules.filter(module => {
    const matchesSearch = module.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         module.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || module.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredArticles = knowledgeArticles.filter(article =>
    article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const completedModules = userProgress.filter(p => p.progress === 100).length;
  const averageProgress = userProgress.reduce((sum, p) => sum + p.progress, 0) / userProgress.length;
  const totalTimeSpent = userProgress.reduce((sum, p) => sum + p.timeSpent, 0);
  const certificatesEarned = userProgress.filter(p => p.certificateIssued).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Learning & Documentation Center</h1>
          <p className="text-muted-foreground">
            Access training modules, documentation, and knowledge resources
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Download Resources
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Content
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{completedModules}</div>
              <div className="text-sm text-muted-foreground">Completed Modules</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{averageProgress.toFixed(0)}%</div>
              <div className="text-sm text-muted-foreground">Avg. Progress</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold">{totalTimeSpent}h</div>
              <div className="text-sm text-muted-foreground">Time Spent</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{certificatesEarned}</div>
              <div className="text-sm text-muted-foreground">Certificates</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="training">Training Modules</TabsTrigger>
          <TabsTrigger value="knowledge">Knowledge Base</TabsTrigger>
          <TabsTrigger value="progress">My Progress</TabsTrigger>
          <TabsTrigger value="certificates">Certificates</TabsTrigger>
        </TabsList>

        <TabsContent value="training" className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search training modules..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-input rounded-md bg-background"
            >
              <option value="all">All Categories</option>
              <option value="onboarding">Onboarding</option>
              <option value="product">Product</option>
              <option value="process">Process</option>
              <option value="compliance">Compliance</option>
              <option value="skills">Skills</option>
            </select>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredModules.map((module) => {
              const CategoryIcon = getCategoryIcon(module.category);
              const TypeIcon = getTypeIcon(module.type);
              const progress = userProgress.find(p => p.moduleId === module.id);
              
              return (
                <Card key={module.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <CategoryIcon className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-lg leading-6">{module.title}</CardTitle>
                        </div>
                      </div>
                      <TypeIcon className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {module.description}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4" />
                        <span>{module.duration} min</span>
                      </div>
                      <Badge className={getDifficultyColor(module.difficulty)}>
                        {module.difficulty}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <span>{module.rating}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Users className="h-4 w-4" />
                          <span>{module.enrollments}</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="capitalize">
                        {module.category}
                      </Badge>
                    </div>
                    
                    {progress && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{progress.progress}%</span>
                        </div>
                        <Progress value={progress.progress} />
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center pt-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setSelectedModule(module)}
                      >
                        View Details
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => startModule(module.id)}
                      >
                        {progress?.progress === 100 ? 'Review' : progress?.progress ? 'Continue' : 'Start'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="knowledge" className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search knowledge base..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Article
            </Button>
          </div>

          <div className="grid gap-4">
            {filteredArticles.map((article) => (
              <Card key={article.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-semibold text-lg">{article.title}</h3>
                        {article.featured && (
                          <Star className="h-4 w-4 text-yellow-500" />
                        )}
                      </div>
                      <p className="text-muted-foreground mb-3 line-clamp-2">
                        {article.content}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>by {article.author.name}</span>
                        <span>{new Date(article.updatedAt).toLocaleDateString()}</span>
                        <div className="flex items-center space-x-1">
                          <Eye className="h-4 w-4" />
                          <span>{article.views}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4" />
                          <span>{article.likes}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 mt-3">
                        <Badge variant="outline">{article.category}</Badge>
                        {article.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <BookOpen className="h-4 w-4 mr-1" />
                        Read
                      </Button>
                      <Button size="sm" variant="outline">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Learning Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {trainingModules.map((module) => {
                  const progress = userProgress.find(p => p.moduleId === module.id);
                  const CategoryIcon = getCategoryIcon(module.category);
                  
                  return (
                    <div key={module.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <CategoryIcon className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{module.title}</h4>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                          <span>{progress?.timeSpent || 0} min spent</span>
                          {progress?.score && <span>Score: {progress.score}%</span>}
                          {progress?.completedAt && (
                            <span>Completed {new Date(progress.completedAt).toLocaleDateString()}</span>
                          )}
                        </div>
                        <div className="mt-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Progress</span>
                            <span>{progress?.progress || 0}%</span>
                          </div>
                          <Progress value={progress?.progress || 0} />
                        </div>
                      </div>
                      {progress?.certificateIssued && (
                        <Award className="h-6 w-6 text-yellow-500" />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="certificates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>My Certificates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                {userProgress
                  .filter(p => p.certificateIssued)
                  .map((progress) => {
                    const module = trainingModules.find(m => m.id === progress.moduleId);
                    return (
                      <Card key={progress.id} className="border-2 border-yellow-200">
                        <CardContent className="p-6 text-center">
                          <Award className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                          <h3 className="font-bold text-lg mb-2">{module?.title}</h3>
                          <p className="text-muted-foreground mb-4">
                            Completed on {new Date(progress.completedAt!).toLocaleDateString()}
                          </p>
                          <div className="flex justify-center space-x-2">
                            <Button size="sm" variant="outline">
                              <Download className="h-4 w-4 mr-1" />
                              Download
                            </Button>
                            <Button size="sm" variant="outline">
                              <Share2 className="h-4 w-4 mr-1" />
                              Share
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {selectedModule && (
        <Card className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{selectedModule.title}</h2>
                <Button variant="outline" onClick={() => setSelectedModule(null)}>
                  Close
                </Button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="font-semibold mb-3">Module Overview</h3>
                  <p className="text-muted-foreground mb-4">{selectedModule.description}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span>{selectedModule.duration} minutes</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Difficulty:</span>
                      <Badge className={getDifficultyColor(selectedModule.difficulty)}>
                        {selectedModule.difficulty}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Completion Rate:</span>
                      <span>{selectedModule.completionRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Rating:</span>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span>{selectedModule.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-3">Learning Objectives</h3>
                  <ul className="space-y-2">
                    {selectedModule.learningObjectives.map((objective, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <Target className="h-4 w-4 mt-0.5 text-blue-600" />
                        <span className="text-sm">{objective}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="font-semibold mb-3">Module Content</h3>
                <div className="space-y-3">
                  {selectedModule.content.map((content) => {
                    const ContentIcon = getTypeIcon(content.type);
                    return (
                      <div key={content.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <ContentIcon className="h-5 w-5 text-blue-600" />
                        <div className="flex-1">
                          <p className="font-medium">{content.title}</p>
                          {content.duration && (
                            <p className="text-sm text-muted-foreground">{content.duration} min</p>
                          )}
                        </div>
                        {content.completed && (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 mt-6">
                <Button variant="outline">
                  <Bookmark className="h-4 w-4 mr-2" />
                  Bookmark
                </Button>
                <Button onClick={() => startModule(selectedModule.id)}>
                  <PlayCircle className="h-4 w-4 mr-2" />
                  Start Module
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default InternalDocumentationTraining;