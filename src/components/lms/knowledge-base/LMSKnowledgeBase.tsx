import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BookOpen,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Users,
  FileText,
  Folder,
  Star,
  Clock,
  Tag,
  Share,
  Download,
  Upload,
  History
} from 'lucide-react';
import { toast } from 'sonner';

interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  created_at: string;
  updated_at: string;
  views: number;
  rating: number;
  status: 'draft' | 'published' | 'archived';
  is_featured: boolean;
}

interface KnowledgeCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  article_count: number;
  color: string;
}

export const LMSKnowledgeBase: React.FC = () => {
  const [articles, setArticles] = useState<KnowledgeArticle[]>([
    {
      id: '1',
      title: 'Getting Started with React Development',
      content: 'This comprehensive guide covers the basics of React development...',
      category: 'Development',
      tags: ['react', 'javascript', 'frontend'],
      author: 'John Doe',
      created_at: '2024-01-15',
      updated_at: '2024-01-20',
      views: 245,
      rating: 4.8,
      status: 'published',
      is_featured: true
    },
    {
      id: '2',
      title: 'Company Onboarding Process',
      content: 'Step-by-step guide for new employee onboarding...',
      category: 'HR',
      tags: ['onboarding', 'hr', 'process'],
      author: 'Jane Smith',
      created_at: '2024-01-10',
      updated_at: '2024-01-18',
      views: 156,
      rating: 4.5,
      status: 'published',
      is_featured: false
    }
  ]);

  const [categories, setCategories] = useState<KnowledgeCategory[]>([
    {
      id: '1',
      name: 'Development',
      description: 'Technical guides and development resources',
      icon: '💻',
      article_count: 15,
      color: 'blue'
    },
    {
      id: '2',
      name: 'HR & Policies',
      description: 'Human resources and company policies',
      icon: '👥',
      article_count: 8,
      color: 'green'
    },
    {
      id: '3',
      name: 'Sales & Marketing',
      description: 'Sales processes and marketing guidelines',
      icon: '📈',
      article_count: 12,
      color: 'purple'
    },
    {
      id: '4',
      name: 'Support',
      description: 'Customer support and troubleshooting',
      icon: '🎧',
      article_count: 20,
      color: 'orange'
    }
  ]);

  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const createNewArticle = () => {
    const newArticle: KnowledgeArticle = {
      id: Date.now().toString(),
      title: 'New Article',
      content: '',
      category: 'General',
      tags: [],
      author: 'Current User',
      created_at: new Date().toISOString().split('T')[0],
      updated_at: new Date().toISOString().split('T')[0],
      views: 0,
      rating: 0,
      status: 'draft',
      is_featured: false
    };

    setArticles(prev => [newArticle, ...prev]);
    setSelectedArticle(newArticle);
    setIsEditing(true);
    toast.success('New article created');
  };

  const updateArticle = (articleId: string, updates: Partial<KnowledgeArticle>) => {
    setArticles(prev => prev.map(article =>
      article.id === articleId 
        ? { ...article, ...updates, updated_at: new Date().toISOString().split('T')[0] }
        : article
    ));

    if (selectedArticle?.id === articleId) {
      setSelectedArticle(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const deleteArticle = (articleId: string) => {
    setArticles(prev => prev.filter(article => article.id !== articleId));
    if (selectedArticle?.id === articleId) {
      setSelectedArticle(null);
    }
    toast.success('Article deleted');
  };

  const publishArticle = (articleId: string) => {
    updateArticle(articleId, { status: 'published' });
    toast.success('Article published');
  };

  const toggleFeatured = (articleId: string) => {
    const article = articles.find(a => a.id === articleId);
    if (article) {
      updateArticle(articleId, { is_featured: !article.is_featured });
      toast.success(article.is_featured ? 'Removed from featured' : 'Added to featured');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-500';
      case 'draft': return 'bg-yellow-500';
      case 'archived': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="browse" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="browse">Browse</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="create">Create</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Search and Filters */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Search & Filter
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="search">Search Articles</Label>
                  <Input
                    id="search"
                    placeholder="Search by title, content, or tags..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div>
                  <Label>Category</Label>
                  <select
                    className="w-full p-2 border rounded"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.name}>
                        {category.icon} {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label>Quick Filters</Label>
                  <div className="flex flex-wrap gap-2">
                    <Badge 
                      variant="outline" 
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                    >
                      <Star className="h-3 w-3 mr-1" />
                      Featured
                    </Badge>
                    <Badge 
                      variant="outline"
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                    >
                      <Clock className="h-3 w-3 mr-1" />
                      Recent
                    </Badge>
                    <Badge 
                      variant="outline"
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  </div>
                </div>

                <Button onClick={createNewArticle} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Article
                </Button>
              </CardContent>
            </Card>

            {/* Articles List */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Knowledge Articles</CardTitle>
                  <Badge variant="secondary">
                    {filteredArticles.length} articles
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredArticles.map(article => (
                    <div
                      key={article.id}
                      className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => setSelectedArticle(article)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-medium">{article.title}</h3>
                            {article.is_featured && (
                              <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            )}
                            <Badge className={getStatusColor(article.status)}>
                              {article.status}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                            {article.content.slice(0, 150)}...
                          </p>
                          
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>By {article.author}</span>
                            <span>{article.views} views</span>
                            <span>⭐ {article.rating}</span>
                            <span>{article.updated_at}</span>
                          </div>
                          
                          <div className="flex items-center gap-1 mt-2">
                            {article.tags.map(tag => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1 ml-4">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedArticle(article);
                              setIsEditing(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFeatured(article.id);
                            }}
                          >
                            <Star className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteArticle(article.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {filteredArticles.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No articles found matching your criteria</p>
                      <Button variant="outline" onClick={createNewArticle} className="mt-4">
                        Create your first article
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Article Viewer/Editor */}
          {selectedArticle && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {isEditing ? 'Edit Article' : selectedArticle.title}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    {!isEditing && (
                      <>
                        <Button
                          variant="outline"
                          onClick={() => setIsEditing(true)}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => publishArticle(selectedArticle.id)}
                          disabled={selectedArticle.status === 'published'}
                        >
                          {selectedArticle.status === 'published' ? 'Published' : 'Publish'}
                        </Button>
                      </>
                    )}
                    {isEditing && (
                      <>
                        <Button
                          variant="outline"
                          onClick={() => setIsEditing(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => {
                            setIsEditing(false);
                            toast.success('Article saved');
                          }}
                        >
                          Save
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="articleTitle">Title</Label>
                      <Input
                        id="articleTitle"
                        value={selectedArticle.title}
                        onChange={(e) => updateArticle(selectedArticle.id, { title: e.target.value })}
                        placeholder="Article title"
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <select
                          id="category"
                          className="w-full p-2 border rounded"
                          value={selectedArticle.category}
                          onChange={(e) => updateArticle(selectedArticle.id, { category: e.target.value })}
                        >
                          {categories.map(category => (
                            <option key={category.id} value={category.name}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <Label htmlFor="tags">Tags (comma separated)</Label>
                        <Input
                          id="tags"
                          value={selectedArticle.tags.join(', ')}
                          onChange={(e) => updateArticle(selectedArticle.id, { 
                            tags: e.target.value.split(',').map(tag => tag.trim()).filter(Boolean)
                          })}
                          placeholder="tag1, tag2, tag3"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="content">Content</Label>
                      <Textarea
                        id="content"
                        value={selectedArticle.content}
                        onChange={(e) => updateArticle(selectedArticle.id, { content: e.target.value })}
                        placeholder="Write your article content here..."
                        rows={15}
                        className="min-h-[400px]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Category: {selectedArticle.category}</span>
                      <span>•</span>
                      <span>By {selectedArticle.author}</span>
                      <span>•</span>
                      <span>Updated {selectedArticle.updated_at}</span>
                      <span>•</span>
                      <span>{selectedArticle.views} views</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      {selectedArticle.tags.map(tag => (
                        <Badge key={tag} variant="outline">
                          <Tag className="h-3 w-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="prose max-w-none">
                      <div className="whitespace-pre-wrap">{selectedArticle.content}</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Knowledge Base Categories</CardTitle>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Category
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {categories.map(category => (
                  <Card key={category.id} className="text-center">
                    <CardContent className="pt-6">
                      <div className="text-4xl mb-2">{category.icon}</div>
                      <h3 className="font-medium mb-1">{category.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        {category.description}
                      </p>
                      <Badge variant="secondary">
                        {category.article_count} articles
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="create" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create New Article</CardTitle>
              <CardDescription>
                Share your knowledge with the team
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button
                    variant="outline"
                    className="h-24 flex flex-col items-center gap-2"
                    onClick={createNewArticle}
                  >
                    <FileText className="h-8 w-8" />
                    <span>Blank Article</span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="h-24 flex flex-col items-center gap-2"
                  >
                    <Upload className="h-8 w-8" />
                    <span>Import Document</span>
                  </Button>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Templates</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { name: 'How-to Guide', icon: '📖' },
                      { name: 'SOP Template', icon: '📋' },
                      { name: 'FAQ Template', icon: '❓' },
                      { name: 'Troubleshooting', icon: '🔧' },
                      { name: 'Best Practices', icon: '⭐' },
                      { name: 'Policy Document', icon: '📄' }
                    ].map(template => (
                      <Button
                        key={template.name}
                        variant="outline"
                        className="h-16 flex flex-col items-center gap-1"
                        onClick={createNewArticle}
                      >
                        <span className="text-xl">{template.icon}</span>
                        <span className="text-xs">{template.name}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total Articles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{articles.length}</div>
                <p className="text-xs text-green-600">+12% from last month</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total Views</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {articles.reduce((sum, article) => sum + article.views, 0)}
                </div>
                <p className="text-xs text-green-600">+8% from last month</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(articles.reduce((sum, article) => sum + article.rating, 0) / articles.length).toFixed(1)}
                </div>
                <p className="text-xs text-green-600">+0.2 from last month</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{categories.length}</div>
                <p className="text-xs text-muted-foreground">Active categories</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Popular Articles</CardTitle>
              <CardDescription>Most viewed articles this month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {articles
                  .sort((a, b) => b.views - a.views)
                  .slice(0, 5)
                  .map((article, index) => (
                    <div key={article.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{article.title}</h4>
                        <p className="text-sm text-muted-foreground">{article.category}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{article.views} views</div>
                        <div className="text-sm text-muted-foreground">⭐ {article.rating}</div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};