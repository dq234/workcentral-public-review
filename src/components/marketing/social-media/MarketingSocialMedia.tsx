import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Share2, 
  Plus, 
  Calendar, 
  TrendingUp, 
  Users, 
  Heart,
  MessageCircle,
  Repeat2,
  BarChart3,
  Image,
  Video,
  Clock,
  Globe
} from 'lucide-react';

interface SocialPost {
  id: string;
  content: string;
  platforms: string[];
  scheduledTime?: string;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    impressions: number;
  };
  mediaUrls?: string[];
  createdAt: string;
}

interface SocialAccount {
  id: string;
  platform: string;
  username: string;
  followers: number;
  isConnected: boolean;
  profileImage: string;
}

const MarketingSocialMedia: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newPost, setNewPost] = useState({
    content: '',
    platforms: [] as string[],
    scheduledTime: '',
    mediaUrls: [] as string[]
  });

  // Mock data - replace with real data from marketingService
  const socialAccounts: SocialAccount[] = [
    {
      id: '1',
      platform: 'Twitter',
      username: '@company',
      followers: 12500,
      isConnected: true,
      profileImage: '/placeholder-avatar.png'
    },
    {
      id: '2',
      platform: 'LinkedIn',
      username: 'Company Inc.',
      followers: 8750,
      isConnected: true,
      profileImage: '/placeholder-avatar.png'
    },
    {
      id: '3',
      platform: 'Facebook',
      username: 'Company Page',
      followers: 15200,
      isConnected: false,
      profileImage: '/placeholder-avatar.png'
    },
    {
      id: '4',
      platform: 'Instagram',
      username: '@company_official',
      followers: 9800,
      isConnected: true,
      profileImage: '/placeholder-avatar.png'
    }
  ];

  const recentPosts: SocialPost[] = [
    {
      id: '1',
      content: 'Excited to announce our new product launch! 🚀 Check out the amazing features that will transform your workflow.',
      platforms: ['Twitter', 'LinkedIn'],
      status: 'published',
      engagement: {
        likes: 234,
        comments: 45,
        shares: 67,
        impressions: 12500
      },
      createdAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      content: 'Join us for our upcoming webinar on digital transformation strategies. Limited seats available!',
      platforms: ['LinkedIn', 'Facebook'],
      scheduledTime: '2024-01-20T14:00:00Z',
      status: 'scheduled',
      engagement: {
        likes: 0,
        comments: 0,
        shares: 0,
        impressions: 0
      },
      createdAt: '2024-01-14T15:30:00Z'
    }
  ];

  const platformColors: Record<string, string> = {
    Twitter: 'bg-blue-500',
    LinkedIn: 'bg-blue-700',
    Facebook: 'bg-blue-600',
    Instagram: 'bg-pink-500'
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'scheduled': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'draft': return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      case 'failed': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const handlePlatformToggle = (platform: string) => {
    setNewPost(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter(p => p !== platform)
        : [...prev.platforms, platform]
    }));
  };

  const PostComposer = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Create New Post
        </CardTitle>
        <CardDescription>
          Compose and schedule posts across multiple social platforms
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Content</label>
          <textarea
            className="w-full px-3 py-2 border border-border rounded-md bg-background resize-none"
            placeholder="What's happening? Share your thoughts..."
            rows={4}
            value={newPost.content}
            onChange={(e) => setNewPost(prev => ({ ...prev, content: e.target.value }))}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{newPost.content.length}/280 characters</span>
            <span>Optimal length for engagement</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Select Platforms</label>
          <div className="grid grid-cols-2 gap-2">
            {socialAccounts.filter(account => account.isConnected).map((account) => (
              <Button
                key={account.id}
                variant={newPost.platforms.includes(account.platform) ? "default" : "outline"}
                size="sm"
                onClick={() => handlePlatformToggle(account.platform)}
                className="justify-start"
              >
                <div className={`w-3 h-3 rounded-full mr-2 ${platformColors[account.platform]}`} />
                {account.platform}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Schedule Time (Optional)</label>
            <Input
              type="datetime-local"
              value={newPost.scheduledTime}
              onChange={(e) => setNewPost(prev => ({ ...prev, scheduledTime: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Add Media</label>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Image className="h-4 w-4 mr-2" />
                Image
              </Button>
              <Button variant="outline" size="sm">
                <Video className="h-4 w-4 mr-2" />
                Video
              </Button>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button disabled={!newPost.content || newPost.platforms.length === 0}>
            {newPost.scheduledTime ? (
              <>
                <Calendar className="h-4 w-4 mr-2" />
                Schedule Post
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4 mr-2" />
                Publish Now
              </>
            )}
          </Button>
          <Button variant="outline">Save Draft</Button>
        </div>
      </CardContent>
    </Card>
  );

  const SocialDashboard = () => (
    <div className="space-y-6">
      {/* Connected Accounts */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Connected Accounts</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {socialAccounts.map((account) => (
            <Card key={account.id} className={account.isConnected ? '' : 'opacity-60'}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className={`w-3 h-3 rounded-full ${platformColors[account.platform]}`} />
                  <Badge variant={account.isConnected ? "default" : "secondary"}>
                    {account.isConnected ? "Connected" : "Disconnected"}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <h4 className="font-medium">{account.platform}</h4>
                  <p className="text-sm text-muted-foreground">{account.username}</p>
                  <div className="flex items-center gap-1 text-sm">
                    <Users className="h-3 w-3" />
                    {account.followers.toLocaleString()} followers
                  </div>
                </div>
                {!account.isConnected && (
                  <Button size="sm" className="w-full mt-2">
                    Connect
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Analytics Overview */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Analytics Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Reach</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">125.4K</div>
              <p className="text-xs text-muted-foreground">
                +12% from last week
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">4.8%</div>
              <p className="text-xs text-muted-foreground">
                +0.3% from last week
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">New Followers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,234</div>
              <p className="text-xs text-muted-foreground">
                +8% from last week
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Posts This Week</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">18</div>
              <p className="text-xs text-muted-foreground">
                Same as last week
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Posts */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Recent Posts</h3>
        <div className="space-y-4">
          {recentPosts.map((post) => (
            <Card key={post.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <p className="text-sm mb-2">{post.content}</p>
                    <div className="flex items-center gap-2 mb-2">
                      {post.platforms.map((platform) => (
                        <div key={platform} className="flex items-center gap-1">
                          <div className={`w-2 h-2 rounded-full ${platformColors[platform]}`} />
                          <span className="text-xs text-muted-foreground">{platform}</span>
                        </div>
                      ))}
                    </div>
                    {post.scheduledTime && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                        <Clock className="h-3 w-3" />
                        Scheduled for {new Date(post.scheduledTime).toLocaleString()}
                      </div>
                    )}
                  </div>
                  <Badge className={getStatusColor(post.status)}>
                    {post.status}
                  </Badge>
                </div>
                
                {post.status === 'published' && (
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Heart className="h-4 w-4" />
                      {post.engagement.likes}
                    </div>
                    <div className="flex items-center gap-1">
                      <MessageCircle className="h-4 w-4" />
                      {post.engagement.comments}
                    </div>
                    <div className="flex items-center gap-1">
                      <Repeat2 className="h-4 w-4" />
                      {post.engagement.shares}
                    </div>
                    <div className="flex items-center gap-1">
                      <Globe className="h-4 w-4" />
                      {post.engagement.impressions.toLocaleString()}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Social Media Management</h2>
          <p className="text-muted-foreground">
            Manage posts and engagement across all your social platforms
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Post
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="compose">Compose</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <SocialDashboard />
        </TabsContent>

        <TabsContent value="compose">
          <PostComposer />
        </TabsContent>

        <TabsContent value="calendar">
          <Card>
            <CardHeader>
              <CardTitle>Content Calendar</CardTitle>
              <CardDescription>
                Plan and schedule your social media content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4" />
                <p className="font-medium">Content Calendar</p>
                <p className="text-sm mt-1">This module is actively being developed. Request early access to be among the first to use it.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Social Media Analytics
              </CardTitle>
              <CardDescription>
                Detailed performance metrics and insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-4" />
                <p className="font-medium">Social Media Analytics</p>
                <p className="text-sm mt-1">We're building comprehensive analytics powered by your real data. Insights will appear here automatically.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MarketingSocialMedia;