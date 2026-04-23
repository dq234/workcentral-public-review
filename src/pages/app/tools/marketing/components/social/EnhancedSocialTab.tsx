import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Plus,
  BarChart3,
  Calendar,
  Users,
  Settings,
  Zap,
  Target,
  TrendingUp,
  MessageSquare,
  Share2,
  Eye
} from "lucide-react";
import SocialAnalyticsDashboard from './SocialAnalyticsDashboard';
import AdvancedScheduler from './AdvancedScheduler';
import BulkOperations from './BulkOperations';
import TeamCollaboration from './TeamCollaboration';
import AIContentSuggestions from './AIContentSuggestions';
import SocialListening from './SocialListening';
import EnterpriseTeamManagement from './EnterpriseTeamManagement';
import APIIntegrations from './APIIntegrations';
import CompetitorAnalysis from './CompetitorAnalysis';
import ROITracking from './ROITracking';
import CustomReportBuilder from './CustomReportBuilder';
import { useSocialMedia } from '@/hooks/useSocialMedia';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

const EnhancedSocialTab: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const { posts, isLoading, error, createPost } = useSocialMedia();
  const [activeView, setActiveView] = useState('overview');
  const [showScheduler, setShowScheduler] = useState(false);

  const handleSchedulePost = async (postData: any) => {
    if (!activeWorkspace?.id) {
      toast.error('No active workspace found');
      return;
    }

    try {
      // Convert scheduler data to SocialPost format
      const socialPostData = {
        content: postData.content,
        platforms: postData.platforms,
        status: (postData.scheduledDate ? 'scheduled' : 'draft') as 'draft' | 'scheduled' | 'published',
        scheduledDate: postData.scheduledDate ? 
          new Date(`${postData.scheduledDate}T${postData.scheduledTime}`).toISOString() : undefined,
        mediaUrls: postData.mediaFiles?.map((file: File) => URL.createObjectURL(file)) || [],
        metrics: null
      };

      await createPost(socialPostData, activeWorkspace.id);
      setShowScheduler(false);
      toast.success('Post scheduled successfully!');
    } catch (error) {
      console.error('Error scheduling post:', error);
      toast.error('Failed to schedule post');
    }
  };

  const handleBulkAction = (action: string, postIds: string[], data?: any) => {
    // Handle bulk operations
    console.log('Bulk action:', action, 'Posts:', postIds, 'Data:', data);
    toast.success(`${action} applied to ${postIds.length} posts`);
  };

  const quickStats = [
    {
      title: 'Total Posts',
      value: posts.length.toString(),
      change: '+12%',
      icon: MessageSquare,
      color: 'text-blue-600'
    },
    {
      title: 'Engagement Rate',
      value: '4.2%',
      change: '+0.8%',
      icon: TrendingUp,
      color: 'text-green-600'
    },
    {
      title: 'Scheduled Posts',
      value: posts.filter(p => p.status === 'scheduled').length.toString(),
      change: '+5',
      icon: Calendar,
      color: 'text-purple-600'
    },
    {
      title: 'Total Reach',
      value: '45.2K',
      change: '+18%',
      icon: Eye,
      color: 'text-orange-600'
    }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading social media data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Social Media Management</h2>
          <p className="text-muted-foreground">Comprehensive social media management that surpasses industry standards</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setActiveView('analytics')}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
          <Button onClick={() => setShowScheduler(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Post
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <div className="flex items-center gap-2">
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <Badge variant="secondary" className="text-xs">
                      {stat.change}
                    </Badge>
                  </div>
                </div>
                <div className={`h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <Tabs value={activeView} onValueChange={setActiveView} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-11 text-xs">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="scheduler">Scheduler</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Ops</TabsTrigger>
          <TabsTrigger value="ai">AI Tools</TabsTrigger>
          <TabsTrigger value="listening">Listening</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="integrations">API</TabsTrigger>
          <TabsTrigger value="competitors">Competitors</TabsTrigger>
          <TabsTrigger value="roi">ROI</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activity */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Recent Posts</CardTitle>
              </CardHeader>
              <CardContent>
                {posts.length > 0 ? (
                  <div className="space-y-4">
                    {posts.slice(0, 5).map(post => (
                      <div key={post.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                        <div className="flex-1">
                          <p className="font-medium line-clamp-2">{post.content}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <span className="capitalize">{post.status}</span>
                            <span>{post.platforms.join(', ')}</span>
                            {post.metrics && (
                              <span>{post.metrics.likes + post.metrics.comments + post.metrics.shares} engagements</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-lg font-medium mb-2">No posts yet</p>
                    <p className="text-muted-foreground mb-4">Start creating amazing social content</p>
                    <Button onClick={() => setShowScheduler(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Post
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" onClick={() => setShowScheduler(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Post
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setActiveView('scheduler')}>
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Posts
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setActiveView('analytics')}>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  View Analytics
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setActiveView('bulk')}>
                  <Settings className="h-4 w-4 mr-2" />
                  Bulk Operations
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setActiveView('team')}>
                  <Users className="h-4 w-4 mr-2" />
                  Team Management
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setActiveView('ai')}>
                  <Zap className="h-4 w-4 mr-2" />
                  AI Content Tools
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setActiveView('listening')}>
                  <Target className="h-4 w-4 mr-2" />
                  Social Listening
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setActiveView('integrations')}>
                  <Settings className="h-4 w-4 mr-2" />
                  API & Integrations
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <SocialAnalyticsDashboard />
        </TabsContent>

        <TabsContent value="scheduler">
          <Card>
            <CardContent className="p-6">
              <AdvancedScheduler 
                onSchedulePost={handleSchedulePost}
                onClose={() => setActiveView('overview')}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bulk">
          <BulkOperations 
            posts={posts}
            onBulkAction={handleBulkAction}
          />
        </TabsContent>

        <TabsContent value="ai" className="space-y-4">
          <AIContentSuggestions />
        </TabsContent>

        <TabsContent value="listening" className="space-y-4">
          <SocialListening />
        </TabsContent>

        <TabsContent value="team" className="space-y-4">
          <EnterpriseTeamManagement />
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4">
          <APIIntegrations />
        </TabsContent>

        <TabsContent value="competitors" className="space-y-4">
          <CompetitorAnalysis />
        </TabsContent>

        <TabsContent value="roi" className="space-y-4">
          <ROITracking />
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <CustomReportBuilder />
        </TabsContent>
      </Tabs>

      {/* Advanced Scheduler Modal */}
      {showScheduler && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg shadow-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="p-6">
              <AdvancedScheduler 
                onSchedulePost={handleSchedulePost}
                onClose={() => setShowScheduler(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedSocialTab;