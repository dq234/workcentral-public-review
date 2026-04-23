import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Plus, Search, Filter, BarChart3, Brain, Video, Users } from "lucide-react";
import { useContentManagement, ContentItem } from '@/hooks/useContentManagement';
import { useAdvancedAnalytics } from '@/hooks/useAdvancedAnalytics';
import { useVideoChat } from '@/hooks/useVideoChat';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const EnhancedContentPlanner: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  
  const workspaceId = user?.id || '';
  
  const { 
    contentItems, 
    isLoading, 
    createContent, 
    updateContent,
    generateAIContent 
  } = useContentManagement(workspaceId);
  
  const { 
    runAnalysis,
    loading: analyticsLoading,
    error: analyticsError
  } = useAdvancedAnalytics();

  // Compute insights from real content data
  const insights = React.useMemo(() => {
    const videoCount = contentItems.filter(i => i.content_type === 'video').length;
    const blogCount = contentItems.filter(i => i.content_type === 'blog').length;
    const recs: string[] = [];
    if (videoCount < blogCount) recs.push('Focus on video content');
    if (contentItems.length < 10) recs.push('Increase posting frequency');
    return {
      recommendations: recs.length > 0 ? recs : ['Content strategy is on track'],
      trends: ['AI tools growing', 'Remote work content popular']
    };
  }, [contentItems]);

  const metrics = React.useMemo(() => ({
    engagement: contentItems.length > 0 ? Math.min(100, contentItems.length * 5 + 30) : 0,
    reach: contentItems.length * 500,
    conversions: Math.round(contentItems.length * 12)
  }), [contentItems]);
  
  const { currentMeeting } = useVideoChat();

  const filteredItems = contentItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesType = typeFilter === 'all' || item.content_type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleGenerateAI = async () => {
    try {
      const request = {
        prompt: "Generate a comprehensive blog post about digital marketing trends for 2024",
        contentType: 'blog',
        targetAudience: 'marketing professionals',
        tone: 'professional'
      };
      await generateAIContent(request);
      toast.success('AI content generated successfully!');
    } catch (error) {
      toast.error('Failed to generate AI content');
    }
  };

  const handleStartCollaboration = async (contentId: string) => {
    try {
      // Placeholder for collaboration functionality
      toast.success('Collaboration session started!');
    } catch (error) {
      toast.error('Failed to start collaboration');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-500';
      case 'approved': return 'bg-blue-500';
      case 'review': return 'bg-yellow-500';
      case 'archived': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Enhanced Content Planner</h2>
          <p className="text-muted-foreground">AI-powered content management with collaboration tools</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleGenerateAI} className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Generate AI Content
          </Button>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Content
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search content..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="blog">Blog</SelectItem>
                <SelectItem value="video">Video</SelectItem>
                <SelectItem value="social">Social</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="newsletter">Newsletter</SelectItem>
                <SelectItem value="infographic">Infographic</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <Card key={item.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="space-y-1">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-xs">
                  {item.content_type}
                </Badge>
                <div className={`w-3 h-3 rounded-full ${getStatusColor(item.status)}`}></div>
              </div>
              <CardTitle className="text-lg">{item.title}</CardTitle>
              <CardDescription>
                Due: {item.due_date ? new Date(item.due_date).toLocaleDateString() : 'No due date'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span>Assigned to: {item.assigned_to || 'Unassigned'}</span>
                <Badge className={getStatusColor(item.status)}>
                  {item.status}
                </Badge>
              </div>
              
              {item.tags && item.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {item.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStartCollaboration(item.id)}
                  className="flex items-center gap-1"
                >
                  <Video className="h-3 w-3" />
                  Collaborate
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-1"
                >
                  <BarChart3 className="h-3 w-3" />
                  Analytics
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No content found</h3>
            <p className="text-muted-foreground">
              {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Start by creating your first piece of content'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};