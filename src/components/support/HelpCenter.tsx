import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, ThumbsUp, ThumbsDown, Clock, Eye } from 'lucide-react';
import { SafeHtml } from '@/components/ui/SafeHtml';
import { useKnowledgeBase, useHelpdeskCategories } from '@/hooks/useSupport';
import { useAuth } from '@/hooks/useAuth';

const HelpCenter: React.FC = () => {
  const { user } = useAuth();
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const { 
    articles, 
    loading, 
    error,
    searchTerm, 
    setSearchTerm, 
    selectedCategory, 
    setSelectedCategory,
    incrementViews,
    updateFeedback 
  } = useKnowledgeBase();
  
  const { data: categories = [], isLoading: categoriesLoading } = useHelpdeskCategories();

  const allCategories = [
    { id: 'all', name: 'All Categories' },
    ...categories
  ];

  const handleArticleClick = async (article: any) => {
    setSelectedArticle(article);
    incrementViews(article.id);
  };

  const handleFeedback = async (articleId: string, isHelpful: boolean) => {
    if (!user) return;
    updateFeedback({ articleId, isHelpful });
  };

  if (selectedArticle) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" onClick={() => setSelectedArticle(null)}>
            ← Back to Help Center
          </Button>
        </div>
        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">{selectedArticle.title}</CardTitle>
                <CardDescription className="flex items-center space-x-4 mt-2">
                  <Badge variant="secondary">General</Badge>
                  <span className="flex items-center space-x-1">
                    <Eye className="h-4 w-4" />
                    <span>{selectedArticle.views} views</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>Updated {new Date(selectedArticle.updated_at).toLocaleDateString()}</span>
                  </span>
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <SafeHtml 
              content={selectedArticle.content}
              className="prose max-w-none"
              options={{
                allowedTags: ['p', 'br', 'strong', 'em', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'code', 'pre', 'a'],
                allowedAttributes: ['href', 'target', 'rel'],
                maxLength: 20000
              }}
            />
            
            <div className="border-t pt-6">
              <h4 className="font-semibold mb-3">Was this article helpful?</h4>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleFeedback(selectedArticle.id, true)}
                  className="flex items-center space-x-1"
                >
                  <ThumbsUp className="h-4 w-4" />
                  <span>Yes ({selectedArticle.likes})</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleFeedback(selectedArticle.id, false)}
                  className="flex items-center space-x-1"
                >
                  <ThumbsDown className="h-4 w-4" />
                  <span>No ({selectedArticle.dislikes})</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Search Help Articles</CardTitle>
          <CardDescription>Find answers to common questions and issues</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            {allCategories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                disabled={categoriesLoading}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {loading || categoriesLoading ? (
          <Card>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ) : articles.length > 0 ? (
          articles.map((article) => (
            <Card 
              key={article.id} 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleArticleClick(article)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <CardTitle className="text-lg">{article.title}</CardTitle>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <Badge variant="secondary">General</Badge>
                      <span className="flex items-center space-x-1">
                        <Eye className="h-3 w-3" />
                        <span>{article.views}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <ThumbsUp className="h-3 w-3" />
                        <span>{article.likes}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">No articles found. Try adjusting your search or category filter.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default HelpCenter;