import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Search, 
  Bot, 
  BookOpen, 
  Users, 
  MessageSquare, 
  Star, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Lightbulb,
  Play,
  FileText,
  Video,
  Headphones,
  TrendingUp,
  Award,
  ThumbsUp,
  Eye,
  Filter,
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SelfServiceArticle {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number;
  views: number;
  rating: number;
  helpful: number;
  type: 'article' | 'video' | 'tutorial' | 'troubleshooter';
  lastUpdated: string;
  tags: string[];
}

interface TroubleshootingFlow {
  id: string;
  title: string;
  description: string;
  steps: TroubleshootingStep[];
  successRate: number;
  avgResolutionTime: number;
}

interface TroubleshootingStep {
  id: string;
  question: string;
  options: TroubleshootingOption[];
  type: 'multiple_choice' | 'yes_no' | 'text_input';
}

interface TroubleshootingOption {
  text: string;
  nextStep?: string;
  solution?: string;
  escalate?: boolean;
}

interface CommunityPost {
  id: string;
  title: string;
  content: string;
  author: string;
  category: string;
  upvotes: number;
  replies: number;
  solved: boolean;
  timestamp: string;
  tags: string[];
}

interface PersonalizedRecommendation {
  id: string;
  type: 'quick_tip' | 'new_feature' | 'optimization' | 'best_practice';
  title: string;
  description: string;
  relevanceScore: number;
  timeToComplete: number;
  category: string;
}

export const CustomerSelfServicePortal: React.FC = () => {
  const [activeView, setActiveView] = useState<'dashboard' | 'troubleshooter' | 'community' | 'learning'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTroubleshooter, setActiveTroubleshooter] = useState<string | null>(null);

  const selfServiceArticles: SelfServiceArticle[] = [
    {
      id: 'art-001',
      title: 'Setting Up Your Virtual Office Address',
      description: 'Complete guide to configuring and verifying your virtual office address for business registration.',
      category: 'Virtual Office',
      difficulty: 'beginner',
      estimatedTime: 5,
      views: 2847,
      rating: 4.8,
      helpful: 89,
      type: 'tutorial',
      lastUpdated: '2024-01-25',
      tags: ['setup', 'verification', 'business-registration']
    },
    {
      id: 'art-002',
      title: 'Troubleshooting Meeting Room Booking Issues',
      description: 'Step-by-step solution for common meeting room booking problems and error messages.',
      category: 'Physical Office',
      difficulty: 'intermediate',
      estimatedTime: 8,
      views: 1652,
      rating: 4.6,
      helpful: 78,
      type: 'troubleshooter',
      lastUpdated: '2024-01-24',
      tags: ['booking', 'troubleshooting', 'meeting-rooms']
    },
    {
      id: 'art-003',
      title: 'Understanding Your Billing Statement',
      description: 'Detailed explanation of billing components, charges, and how to read your monthly statement.',
      category: 'Billing',
      difficulty: 'beginner',
      estimatedTime: 6,
      views: 3421,
      rating: 4.9,
      helpful: 95,
      type: 'article',
      lastUpdated: '2024-01-23',
      tags: ['billing', 'statements', 'charges']
    },
    {
      id: 'art-004',
      title: 'Advanced Business Registration Video Guide',
      description: 'Comprehensive video walkthrough of business registration process with expert tips.',
      category: 'Business Setup',
      difficulty: 'advanced',
      estimatedTime: 15,
      views: 987,
      rating: 4.7,
      helpful: 67,
      type: 'video',
      lastUpdated: '2024-01-22',
      tags: ['registration', 'business-setup', 'compliance']
    }
  ];

  const troubleshootingFlows: TroubleshootingFlow[] = [
    {
      id: 'flow-001',
      title: 'Meeting Room Booking Problems',
      description: 'AI-powered troubleshooter to resolve booking issues quickly',
      successRate: 94,
      avgResolutionTime: 3,
      steps: [
        {
          id: 'step-1',
          question: 'What type of booking issue are you experiencing?',
          type: 'multiple_choice',
          options: [
            { text: 'Room shows available but booking fails', nextStep: 'step-2a' },
            { text: 'Cannot find available rooms', nextStep: 'step-2b' },
            { text: 'Booking was cancelled unexpectedly', nextStep: 'step-2c' },
            { text: 'Other issue', nextStep: 'step-2d' }
          ]
        }
      ]
    },
    {
      id: 'flow-002',
      title: 'Billing & Payment Issues',
      description: 'Resolve common billing questions and payment problems',
      successRate: 89,
      avgResolutionTime: 4,
      steps: [
        {
          id: 'step-1',
          question: 'What billing issue do you need help with?',
          type: 'multiple_choice',
          options: [
            { text: 'Payment method not working', nextStep: 'step-2a' },
            { text: 'Unexpected charges on bill', nextStep: 'step-2b' },
            { text: 'Need to update billing information', nextStep: 'step-2c' },
            { text: 'Refund request', nextStep: 'step-2d' }
          ]
        }
      ]
    }
  ];

  const communityPosts: CommunityPost[] = [
    {
      id: 'post-001',
      title: 'Best practices for virtual office mail handling?',
      content: 'Looking for tips on efficiently managing mail forwarding and digital scanning services...',
      author: 'BusinessOwner123',
      category: 'Virtual Office',
      upvotes: 24,
      replies: 8,
      solved: true,
      timestamp: '2 hours ago',
      tags: ['mail-handling', 'best-practices']
    },
    {
      id: 'post-002',
      title: 'Meeting room booking API integration',
      content: 'Has anyone successfully integrated the booking system with their internal calendar system?',
      author: 'TechLead_99',
      category: 'Technical',
      upvotes: 18,
      replies: 12,
      solved: false,
      timestamp: '5 hours ago',
      tags: ['api', 'integration', 'calendar']
    },
    {
      id: 'post-003',
      title: 'Billing optimization for multi-location businesses',
      content: 'Sharing our experience optimizing billing across 15 locations. Here are the key strategies...',
      author: 'ScaleUpCEO',
      category: 'Billing',
      upvotes: 42,
      replies: 16,
      solved: true,
      timestamp: '1 day ago',
      tags: ['billing', 'optimization', 'multi-location']
    }
  ];

  const personalizedRecommendations: PersonalizedRecommendation[] = [
    {
      id: 'rec-001',
      type: 'optimization',
      title: 'Optimize Your Meeting Room Usage',
      description: 'Based on your booking patterns, you could save 30% on meeting room costs with these tips.',
      relevanceScore: 92,
      timeToComplete: 5,
      category: 'Physical Office'
    },
    {
      id: 'rec-002',
      type: 'new_feature',
      title: 'Try Our New AI Assistant',
      description: 'Get instant answers to common questions with our new AI-powered support bot.',
      relevanceScore: 87,
      timeToComplete: 2,
      category: 'Support'
    },
    {
      id: 'rec-003',
      type: 'best_practice',
      title: 'Secure Your Virtual Office',
      description: 'Enable two-factor authentication and other security features for better protection.',
      relevanceScore: 84,
      timeToComplete: 8,
      category: 'Security'
    }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-orange-100 text-orange-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'article':
        return <FileText className="h-4 w-4 text-blue-600" />;
      case 'video':
        return <Video className="h-4 w-4 text-purple-600" />;
      case 'tutorial':
        return <Play className="h-4 w-4 text-green-600" />;
      case 'troubleshooter':
        return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      default:
        return <BookOpen className="h-4 w-4 text-gray-600" />;
    }
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'optimization':
        return <TrendingUp className="h-4 w-4 text-blue-600" />;
      case 'new_feature':
        return <Star className="h-4 w-4 text-purple-600" />;
      case 'best_practice':
        return <Award className="h-4 w-4 text-green-600" />;
      case 'quick_tip':
        return <Lightbulb className="h-4 w-4 text-yellow-600" />;
      default:
        return <HelpCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* AI Search Bar */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              <Bot className="h-6 w-6 text-blue-600" />
              <h3 className="text-lg font-semibold text-blue-800">AI-Powered Self-Service</h3>
            </div>
            <p className="text-blue-700">Ask me anything! I can help you find solutions, troubleshoot issues, or guide you through processes.</p>
            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="e.g., 'How do I verify my virtual office address?' or 'My meeting room booking failed'"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-lg bg-white"
              />
              <Button className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-blue-600 to-purple-600">
                <Bot className="h-4 w-4 mr-2" />
                Ask AI
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personalized Recommendations */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-yellow-600" />
          Personalized for You
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {personalizedRecommendations.map((rec) => (
            <Card key={rec.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getRecommendationIcon(rec.type)}
                      <h4 className="font-medium text-sm">{rec.title}</h4>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {rec.relevanceScore}% match
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{rec.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {rec.timeToComplete}m
                    </span>
                    <Button size="sm" variant="outline">
                      Start <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 text-center">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-orange-600" />
            <h4 className="font-medium mb-1">AI Troubleshooter</h4>
            <p className="text-xs text-muted-foreground">Fix issues step-by-step</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 text-center">
            <BookOpen className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <h4 className="font-medium mb-1">Knowledge Base</h4>
            <p className="text-xs text-muted-foreground">Browse articles & guides</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-purple-600" />
            <h4 className="font-medium mb-1">Community</h4>
            <p className="text-xs text-muted-foreground">Connect with others</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 text-center">
            <Headphones className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <h4 className="font-medium mb-1">Contact Support</h4>
            <p className="text-xs text-muted-foreground">Talk to our team</p>
          </CardContent>
        </Card>
      </div>

      {/* Popular Articles */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Popular Help Articles</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {selfServiceArticles.slice(0, 4).map((article) => (
            <Card key={article.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(article.type)}
                      <h4 className="font-medium text-sm line-clamp-1">{article.title}</h4>
                    </div>
                    <Badge className={getDifficultyColor(article.difficulty)}>
                      {article.difficulty}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{article.description}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {article.views}
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        {article.rating}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {article.estimatedTime}m
                      </span>
                    </div>
                    <Button size="sm" variant="outline">
                      Read
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTroubleshooter = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-orange-600" />
        AI-Powered Troubleshooters
      </h3>

      <div className="grid gap-4 md:grid-cols-2">
        {troubleshootingFlows.map((flow) => (
          <Card key={flow.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">{flow.title}</h4>
                  <p className="text-sm text-muted-foreground">{flow.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Success Rate</div>
                    <div className="font-medium text-green-600">{flow.successRate}%</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Avg Time</div>
                    <div className="font-medium">{flow.avgResolutionTime}m</div>
                  </div>
                </div>
                
                <Button 
                  className="w-full"
                  onClick={() => setActiveTroubleshooter(flow.id)}
                >
                  <Bot className="h-4 w-4 mr-2" />
                  Start Troubleshooting
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderCommunity = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Users className="h-5 w-5 text-purple-600" />
          Community Forum
        </h3>
        <Button size="sm">
          <MessageSquare className="h-4 w-4 mr-2" />
          Ask Question
        </Button>
      </div>

      <div className="space-y-3">
        {communityPosts.map((post) => (
          <Card key={post.id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-sm">{post.title}</h4>
                      {post.solved && (
                        <Badge className="bg-green-100 text-green-800 text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Solved
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{post.content}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>by {post.author}</span>
                      <span>{post.timestamp}</span>
                      <Badge variant="outline" className="text-xs">{post.category}</Badge>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="h-3 w-3" />
                      {post.upvotes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {post.replies} replies
                    </span>
                  </div>
                  <Button size="sm" variant="outline">
                    View Discussion
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Users className="h-6 w-6 text-blue-600" />
          Customer Self-Service Portal
        </h2>
        <div className="flex gap-2">
          <Button
            variant={activeView === 'dashboard' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('dashboard')}
          >
            Dashboard
          </Button>
          <Button
            variant={activeView === 'troubleshooter' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('troubleshooter')}
          >
            AI Troubleshooter
          </Button>
          <Button
            variant={activeView === 'community' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('community')}
          >
            Community
          </Button>
          <Button
            variant={activeView === 'learning' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveView('learning')}
          >
            Learning Center
          </Button>
        </div>
      </div>

      {activeView === 'dashboard' && renderDashboard()}
      {activeView === 'troubleshooter' && renderTroubleshooter()}
      {activeView === 'community' && renderCommunity()}
    </div>
  );
};