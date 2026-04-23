import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Brain, 
  BookOpen, 
  FileText, 
  Video, 
  Lightbulb,
  Star,
  ThumbsUp,
  ThumbsDown,
  Clock,
  Eye,
  TrendingUp,
  Filter,
  Plus,
  Zap,
  Bot,
  MessageSquare,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  created: string;
  updated: string;
  views: number;
  helpful: number;
  notHelpful: number;
  aiRelevance: number;
  type: 'article' | 'video' | 'faq' | 'troubleshooting';
  estimatedReadTime: number;
}

interface AIInsight {
  id: string;
  type: 'suggestion' | 'update' | 'trend' | 'gap';
  title: string;
  description: string;
  confidence: number;
  action: string;
  impact: 'high' | 'medium' | 'low';
}

export const AIKnowledgeBase: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'search' | 'insights' | 'analytics'>('search');

  const knowledgeArticles: KnowledgeArticle[] = [
    {
      id: '1',
      title: 'Virtual Office Address Verification Process',
      content: 'Complete guide on how to verify virtual office addresses for business registration, including required documents and state-specific requirements.',
      category: 'Virtual Office',
      tags: ['verification', 'business registration', 'documentation'],
      author: 'Sarah Johnson',
      created: '2024-01-15',
      updated: '2024-01-25',
      views: 1247,
      helpful: 89,
      notHelpful: 3,
      aiRelevance: 95,
      type: 'article',
      estimatedReadTime: 8
    },
    {
      id: '2',
      title: 'Meeting Room Booking System Troubleshooting',
      content: 'Step-by-step troubleshooting guide for common meeting room booking issues, including error codes and resolution steps.',
      category: 'Physical Office',
      tags: ['booking', 'troubleshooting', 'meeting rooms'],
      author: 'Mike Wilson',
      created: '2024-01-20',
      updated: '2024-01-24',
      views: 856,
      helpful: 67,
      notHelpful: 5,
      aiRelevance: 92,
      type: 'troubleshooting',
      estimatedReadTime: 12
    },
    {
      id: '3',
      title: 'Payment Method Updates and Billing FAQ',
      content: 'Comprehensive guide on updating payment methods, handling billing inquiries, and resolving common payment issues.',
      category: 'Billing',
      tags: ['payments', 'billing', 'faq'],
      author: 'Lisa Chen',
      created: '2024-01-10',
      updated: '2024-01-23',
      views: 2156,
      helpful: 145,
      notHelpful: 8,
      aiRelevance: 88,
      type: 'faq',
      estimatedReadTime: 6
    },
    {
      id: '4',
      title: 'Business Registration Documentation Checklist',
      content: 'Complete checklist and video guide for business registration documentation requirements across different states.',
      category: 'Business Setup',
      tags: ['registration', 'documentation', 'checklist'],
      author: 'Alex Rodriguez',
      created: '2024-01-18',
      updated: '2024-01-22',
      views: 934,
      helpful: 78,
      notHelpful: 2,
      aiRelevance: 90,
      type: 'video',
      estimatedReadTime: 15
    }
  ];

  const aiInsights: AIInsight[] = [
    {
      id: '1',
      type: 'suggestion',
      title: 'Create VIP Customer Support Guide',
      description: 'AI detected 15% of tickets involve VIP customer escalations. A dedicated guide could reduce resolution time by 30%.',
      confidence: 87,
      action: 'Create new article',
      impact: 'high'
    },
    {
      id: '2',
      type: 'update',
      title: 'Update Payment FAQ Section',
      description: 'Recent policy changes in payment processing need to be reflected in 3 existing articles.',
      confidence: 94,
      action: 'Update articles',
      impact: 'medium'
    },
    {
      id: '3',
      type: 'trend',
      title: 'Rising Demand for Remote Work Guidelines',
      description: 'Increase in queries about remote work policies. Consider expanding this topic.',
      confidence: 76,
      action: 'Expand content',
      impact: 'medium'
    },
    {
      id: '4',
      type: 'gap',
      title: 'Missing Technical Integration Guide',
      description: 'Agents frequently search for API integration help but no comprehensive guide exists.',
      confidence: 91,
      action: 'Create technical guide',
      impact: 'high'
    }
  ];

  const categories = ['all', 'Virtual Office', 'Physical Office', 'Billing', 'Business Setup', 'Technical'];

  const filteredArticles = knowledgeArticles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'article':
        return <FileText className="h-4 w-4 text-blue-600" />;
      case 'video':
        return <Video className="h-4 w-4 text-purple-600" />;
      case 'faq':
        return <MessageSquare className="h-4 w-4 text-green-600" />;
      case 'troubleshooting':
        return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      default:
        return <BookOpen className="h-4 w-4 text-gray-600" />;
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'suggestion':
        return <Lightbulb className="h-4 w-4 text-yellow-600" />;
      case 'update':
        return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      case 'trend':
        return <TrendingUp className="h-4 w-4 text-blue-600" />;
      case 'gap':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Brain className="h-4 w-4 text-purple-600" />;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-orange-100 text-orange-800';
      case 'low':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const renderSearchView = () => (
    <div className="space-y-6">
      {/* Search Interface */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Ask me anything... (e.g., 'How to verify virtual office address?')"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-lg"
              />
              <Button className="absolute right-2 top-1/2 transform -translate-y-1/2">
                <Bot className="h-4 w-4 mr-2" />
                AI Search
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'Knowledge Base Articles'}
          </h3>
          <Badge variant="secondary">
            {filteredArticles.length} articles
          </Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredArticles.map((article) => (
            <Card key={article.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {getTypeIcon(article.type)}
                        <h4 className="font-semibold text-foreground line-clamp-1">
                          {article.title}
                        </h4>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {article.content}
                      </p>
                    </div>
                    <Badge variant="outline" className="ml-2 text-xs">
                      {article.aiRelevance}% match
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    <Badge variant="secondary" className="text-xs">
                      {article.category}
                    </Badge>
                    {article.tags.slice(0, 2).map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {article.views}
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="h-3 w-3" />
                        {article.helpful}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {article.estimatedReadTime}m read
                      </span>
                    </div>
                    <span>by {article.author}</span>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1">
                      Read Article
                    </Button>
                    <Button variant="outline" size="sm">
                      <Star className="h-4 w-4" />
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

  const renderInsightsView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Brain className="h-5 w-5 text-purple-600" />
          AI Knowledge Insights
        </h3>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      <div className="space-y-4">
        {aiInsights.map((insight) => (
          <Card key={insight.id} className="border-l-4 border-l-purple-500">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {getInsightIcon(insight.type)}
                    <div>
                      <h4 className="font-semibold">{insight.title}</h4>
                      <p className="text-sm text-muted-foreground">{insight.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getImpactColor(insight.impact)}>
                      {insight.impact} impact
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {insight.confidence}% confidence
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Suggested action: {insight.action}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      Review
                    </Button>
                    <Button size="sm">
                      <Zap className="h-4 w-4 mr-2" />
                      Implement
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderAnalyticsView = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-green-600" />
        Knowledge Base Analytics
      </h3>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Articles</p>
                <p className="text-2xl font-bold">247</p>
                <p className="text-xs text-green-600">+12 this month</p>
              </div>
              <BookOpen className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Search Queries</p>
                <p className="text-2xl font-bold">1,847</p>
                <p className="text-xs text-green-600">+18% this week</p>
              </div>
              <Search className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Resolution</p>
                <p className="text-2xl font-bold">89%</p>
                <p className="text-xs text-green-600">+5% improvement</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">User Satisfaction</p>
                <p className="text-2xl font-bold">94%</p>
                <p className="text-xs text-green-600">Excellent rating</p>
              </div>
              <Star className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Most Popular Articles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {knowledgeArticles
              .sort((a, b) => b.views - a.views)
              .slice(0, 5)
              .map((article, index) => (
                <div key={article.id} className="flex items-center justify-between p-2 rounded hover:bg-accent/50">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="w-6 h-6 p-0 flex items-center justify-center text-xs">
                      {index + 1}
                    </Badge>
                    <div>
                      <div className="font-medium text-sm line-clamp-1">{article.title}</div>
                      <div className="text-xs text-muted-foreground">{article.views} views</div>
                    </div>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Knowledge Gaps</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-3 border rounded-lg">
              <div className="font-medium text-sm">API Integration Guide</div>
              <div className="text-xs text-muted-foreground">147 searches, no matching content</div>
            </div>
            <div className="p-3 border rounded-lg">
              <div className="font-medium text-sm">Advanced Billing Features</div>
              <div className="text-xs text-muted-foreground">89 searches, partial content</div>
            </div>
            <div className="p-3 border rounded-lg">
              <div className="font-medium text-sm">Mobile App Troubleshooting</div>
              <div className="text-xs text-muted-foreground">76 searches, outdated content</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="h-6 w-6 text-purple-600" />
          AI Knowledge Base
        </h2>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'search' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('search')}
          >
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
          <Button
            variant={viewMode === 'insights' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('insights')}
          >
            <Brain className="h-4 w-4 mr-2" />
            AI Insights
          </Button>
          <Button
            variant={viewMode === 'analytics' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('analytics')}
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Analytics
          </Button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'search' && renderSearchView()}
      {viewMode === 'insights' && renderInsightsView()}
      {viewMode === 'analytics' && renderAnalyticsView()}
    </div>
  );
};