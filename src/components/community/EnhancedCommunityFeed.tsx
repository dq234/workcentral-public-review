import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Search, 
  Plus, 
  TrendingUp, 
  Users, 
  Filter,
  Hash,
  MessageSquare,
  Share2,
  MoreHorizontal,
  Award,
  Target,
  Zap,
  Flame,
  Crown,
  Trophy,
  Calendar,
  Clock,
  Bell,
  Sparkles,
  Rocket,
  Image,
  LinkIcon,
  BarChart,
  Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { usePosts } from '@/hooks/community/usePosts';
import { useCommunities } from '@/hooks/community/useCommunity';
import { useUpcomingEvents } from '@/hooks/community/useCommunityEvents';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import PostComposer from './PostComposer';
import PostCard from './PostCard';

// Live Activity Feed - queries real activity_feed table
const LiveActivityFeed: React.FC = () => {
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['community-activity-feed'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('activity_feed')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      if (error) throw error;
      return data || [];
    },
  });

  const getActionLabel = (actionType: string) => {
    switch (actionType) {
      case 'post_created': return 'created a post';
      case 'comment_added': return 'commented';
      case 'reaction_added': return 'reacted';
      case 'member_joined': return 'joined the community';
      default: return actionType.replace(/_/g, ' ');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Zap className="h-5 w-5 text-primary" />
          Live Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : activities.length > 0 ? (
          activities.slice(0, 5).map((activity) => (
            <div
              key={activity.id}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer"
            >
              <div className="h-2 w-2 bg-primary rounded-full animate-pulse"></div>
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">
                  {activity.user_id?.charAt(0)?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <span className="font-medium">Member</span>
                  <span className="text-muted-foreground"> {getActionLabel(activity.action_type)}</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(activity.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
        )}
      </CardContent>
    </Card>
  );
};

// Gamification - queries real community_members for reputation
const CommunityGamification: React.FC = () => {
  const { user } = useAuth();

  const { data: memberData } = useQuery({
    queryKey: ['community-member-stats', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      // Get user's post count and total reactions received
      const [postsResult, reactionsResult] = await Promise.all([
        supabase.from('posts').select('id', { count: 'exact', head: true }).eq('author_id', user.id).eq('status', 'active'),
        supabase.from('reactions').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      ]);
      return {
        postCount: postsResult.count || 0,
        reactionCount: reactionsResult.count || 0,
      };
    },
    enabled: !!user?.id,
  });

  const postCount = memberData?.postCount || 0;
  const reactionCount = memberData?.reactionCount || 0;
  const totalXP = postCount * 10 + reactionCount * 2;
  const currentLevel = Math.floor(totalXP / 100) + 1;
  const nextLevelXP = currentLevel * 100;
  const progress = ((totalXP % 100) / 100) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Trophy className="h-5 w-5 text-primary" />
          Your Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/60 text-primary-foreground font-bold text-lg mb-2">
            {currentLevel}
          </div>
          <p className="text-sm font-medium">Level {currentLevel} Member</p>
          <div className="mt-2">
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalXP} / {nextLevelXP} XP to next level
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="p-2 bg-muted/50 rounded-lg">
            <p className="text-lg font-bold text-primary">{postCount}</p>
            <p className="text-xs text-muted-foreground">Posts</p>
          </div>
          <div className="p-2 bg-muted/50 rounded-lg">
            <p className="text-lg font-bold text-primary">{reactionCount}</p>
            <p className="text-xs text-muted-foreground">Reactions</p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Target className="h-4 w-4 text-primary" />
            <h4 className="text-sm font-medium">Weekly Goal</h4>
          </div>
          <p className="text-xs text-muted-foreground mb-2">
            Create {Math.max(0, 3 - postCount)} more posts this week
          </p>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${Math.min(100, (postCount / 3) * 100)}%` }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Enhanced sidebar with real DB data
const EnhancedCommunitySidebar: React.FC<{ communities?: any[] }> = ({ communities }) => {
  // Get trending tags from real post data
  const { data: trendingTags = [] } = useQuery({
    queryKey: ['community-trending-tags'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('tags')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;

      // Count tag frequency
      const tagCounts: Record<string, number> = {};
      (data || []).forEach((post: any) => {
        (post.tags || []).forEach((tag: string) => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      });

      return Object.entries(tagCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
    },
  });

  // Get real upcoming events
  const { data: upcomingEvents = [] } = useUpcomingEvents();

  // Get real community stats
  const { data: communityStats } = useQuery({
    queryKey: ['community-stats'],
    queryFn: async () => {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const [totalPosts, weeklyPosts, totalMembers] = await Promise.all([
        supabase.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'active').gte('created_at', oneWeekAgo.toISOString()),
        supabase.from('community_members').select('id', { count: 'exact', head: true }),
      ]);

      return {
        totalPosts: totalPosts.count || 0,
        weeklyPosts: weeklyPosts.count || 0,
        totalMembers: totalMembers.count || 0,
      };
    },
  });

  // Get top contributors from real data
  const { data: topContributors = [] } = useQuery({
    queryKey: ['community-top-contributors'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('author_id')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;

      // Count posts per author
      const authorCounts: Record<string, number> = {};
      (data || []).forEach((post: any) => {
        authorCounts[post.author_id] = (authorCounts[post.author_id] || 0) + 1;
      });

      return Object.entries(authorCounts)
        .map(([id, count]) => ({ id, postCount: count }))
        .sort((a, b) => b.postCount - a.postCount)
        .slice(0, 3);
    },
  });

  return (
    <div className="space-y-6">
      <LiveActivityFeed />
      <CommunityGamification />
      
      {/* Trending Topics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5 text-primary" />
            Trending Now
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {trendingTags.length > 0 ? (
            trendingTags.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 cursor-pointer">
                <div className="flex items-center gap-2">
                  <Hash className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{item.name}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {item.count}
                </Badge>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-2">No trending tags yet</p>
          )}
        </CardContent>
      </Card>

      {/* Community Events */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5 text-primary" />
            Upcoming Events
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingEvents.length > 0 ? (
            upcomingEvents.slice(0, 3).map((event: any) => (
              <div key={event.id} className="p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                <h4 className="font-medium text-sm mb-1">{event.title}</h4>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <Clock className="h-3 w-3" />
                  <span>{new Date(event.start_time || event.starts_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="h-3 w-3" />
                  <span>{event.attendee_count || 0} attending</span>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-2">No upcoming events</p>
          )}
        </CardContent>
      </Card>

      {/* Top Contributors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Award className="h-5 w-5 text-primary" />
            Top Contributors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {topContributors.length > 0 ? (
            topContributors.map((member, index) => (
              <div key={member.id} className="flex items-center gap-3">
                <div className="text-sm font-bold text-muted-foreground w-6">
                  #{index + 1}
                </div>
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                    {member.id.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">Member</p>
                    {index === 0 && <Crown className="h-3 w-3 text-yellow-500" />}
                  </div>
                  <p className="text-xs text-muted-foreground">{member.postCount} posts</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-2">No contributors yet</p>
          )}
        </CardContent>
      </Card>

      {/* Community Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageSquare className="h-5 w-5 text-primary" />
            Community Stats
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Total Posts</span>
            <span className="text-sm font-medium">{communityStats?.totalPosts || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Active Members</span>
            <span className="text-sm font-medium">{communityStats?.totalMembers || 0}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">This Week</span>
            <span className="text-sm font-medium">{communityStats?.weeklyPosts || 0} posts</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Main Enhanced Community Feed Component
const EnhancedCommunityFeed: React.FC<{ communityId?: string }> = ({ communityId }) => {
  const [showComposer, setShowComposer] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('recent');
  
  const { user } = useAuth();
  const { data: posts, isLoading: postsLoading } = usePosts(communityId);
  const { data: communities } = useCommunities();

  // Trending posts - sorted by like_count
  const { data: trendingPosts = [], isLoading: trendingLoading } = useQuery({
    queryKey: ['trending-posts', communityId],
    queryFn: async () => {
      let query = supabase
        .from('posts')
        .select('*')
        .eq('status', 'active')
        .order('like_count', { ascending: false })
        .limit(20);
      if (communityId) query = query.eq('community_id', communityId);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
  });

  // Q&A posts - filtered by post_type='question'
  const { data: questionPosts = [], isLoading: questionsLoading } = useQuery({
    queryKey: ['question-posts', communityId],
    queryFn: async () => {
      let query = supabase
        .from('posts')
        .select('*')
        .eq('status', 'active')
        .eq('post_type', 'question')
        .order('created_at', { ascending: false })
        .limit(20);
      if (communityId) query = query.eq('community_id', communityId);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
  });

  // Events posts - event_announcement type
  const { data: eventPosts = [], isLoading: eventsLoading } = useQuery({
    queryKey: ['event-posts', communityId],
    queryFn: async () => {
      let query = supabase
        .from('posts')
        .select('*')
        .eq('status', 'active')
        .eq('post_type', 'event_announcement')
        .order('created_at', { ascending: false })
        .limit(20);
      if (communityId) query = query.eq('community_id', communityId);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
  });

  // Filter posts by search
  const filterPosts = (postList: any[]) => {
    if (!searchQuery) return postList;
    const q = searchQuery.toLowerCase();
    return postList.filter(p => 
      p.title?.toLowerCase().includes(q) || 
      p.content?.toLowerCase().includes(q) ||
      p.tags?.some((t: string) => t.toLowerCase().includes(q))
    );
  };

  const renderPostList = (postList: any[], loading: boolean, emptyIcon: React.ReactNode, emptyTitle: string, emptyDesc: string) => {
    if (loading) {
      return (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      );
    }

    const filtered = filterPosts(postList);

    if (filtered.length === 0) {
      return (
        <Card className="border-dashed border-2 border-muted">
          <CardContent className="p-8 text-center">
            {emptyIcon}
            <h3 className="text-xl font-semibold mb-2">{emptyTitle}</h3>
            <p className="text-muted-foreground mb-6">{emptyDesc}</p>
            <Button onClick={() => setShowComposer(true)} className="gap-2">
              <Sparkles className="h-4 w-4" />
              Create Post
            </Button>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-6">
        {filtered.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Feed */}
        <div className="lg:col-span-3 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                Community Hub
              </h1>
              <p className="text-muted-foreground mt-1 flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Connect, share, and grow with fellow members
              </p>
            </div>
            
            <Button 
              onClick={() => setShowComposer(true)} 
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Post
            </Button>
          </div>

          {/* Search and Filters */}
          <Card className="bg-gradient-to-r from-muted/50 to-muted/30 border-primary/10">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search posts, topics, or members..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-background/50 border-muted"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feed Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5 bg-muted/50">
              <TabsTrigger value="recent" className="gap-2">
                <Clock className="h-4 w-4" />
                Recent
              </TabsTrigger>
              <TabsTrigger value="trending" className="gap-2">
                <TrendingUp className="h-4 w-4" />
                Trending
              </TabsTrigger>
              <TabsTrigger value="following" className="gap-2">
                <Users className="h-4 w-4" />
                Following
              </TabsTrigger>
              <TabsTrigger value="questions" className="gap-2">
                <MessageSquare className="h-4 w-4" />
                Q&A
              </TabsTrigger>
              <TabsTrigger value="events" className="gap-2">
                <Calendar className="h-4 w-4" />
                Events
              </TabsTrigger>
            </TabsList>

            <TabsContent value="recent" className="space-y-6 mt-6">
              {/* Post Composer */}
              {showComposer && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <Card className="border-primary/20 shadow-lg">
                    <CardContent className="p-6">
                      <PostComposer
                        communityId={communityId}
                        onPostCreated={() => setShowComposer(false)}
                        onCancel={() => setShowComposer(false)}
                      />
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Quick Post Input */}
              {!showComposer && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card className="cursor-pointer hover:shadow-md transition-all duration-200 border-primary/10 hover:border-primary/20">
                    <CardContent 
                      className="p-4 flex items-center gap-3"
                      onClick={() => setShowComposer(true)}
                    >
                      <Avatar className="h-12 w-12 ring-2 ring-muted">
                        <AvatarImage src={user?.user_metadata?.avatar_url} />
                        <AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                          {user?.email?.charAt(0).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 bg-muted/50 rounded-full px-4 py-3 text-muted-foreground hover:bg-muted/70 transition-colors">
                        What's on your mind? Share your insights...
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" className="text-muted-foreground">
                          <Image className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-muted-foreground">
                          <LinkIcon className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-muted-foreground">
                          <BarChart className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Posts List */}
              {renderPostList(
                posts || [],
                postsLoading,
                <Rocket className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />,
                'No posts yet',
                'Be the first to start a conversation in this community!'
              )}
            </TabsContent>

            <TabsContent value="trending" className="space-y-6 mt-6">
              {renderPostList(
                trendingPosts,
                trendingLoading,
                <Flame className="h-16 w-16 mx-auto text-orange-500 mb-4" />,
                'No trending posts',
                'Popular posts based on engagement will appear here.'
              )}
            </TabsContent>

            <TabsContent value="following" className="space-y-4 mt-6">
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Following Feed</h3>
                  <p className="text-muted-foreground">
                    Posts from people you follow will appear here. Start following community members to see their posts.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="questions" className="space-y-6 mt-6">
              {renderPostList(
                questionPosts,
                questionsLoading,
                <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />,
                'No questions yet',
                'Ask a question and get help from the community!'
              )}
            </TabsContent>

            <TabsContent value="events" className="space-y-6 mt-6">
              {renderPostList(
                eventPosts,
                eventsLoading,
                <Calendar className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />,
                'No event announcements',
                'Community events will appear here when posted.'
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Enhanced Sidebar */}
        <div className="lg:col-span-1">
          <EnhancedCommunitySidebar communities={communities} />
        </div>
      </div>
    </div>
  );
};

export default EnhancedCommunityFeed;
