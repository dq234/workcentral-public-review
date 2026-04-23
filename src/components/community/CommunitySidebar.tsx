import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Users, 
  TrendingUp, 
  Calendar, 
  Star, 
  Plus,
  Hash,
  Crown,
  Clock,
  MessageSquare,
  Loader2
} from 'lucide-react';
import { Community } from '@/services/workspace/community/communityService';
import CreateCommunityDialog from '@/components/community/CreateCommunityDialog';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useUpcomingEvents } from '@/hooks/community/useCommunityEvents';

interface CommunitySidebarProps {
  communities?: Community[];
}

const CommunitySidebar: React.FC<CommunitySidebarProps> = ({ communities }) => {
  // Real trending tags from DB
  const { data: trendingTags = [] } = useQuery({
    queryKey: ['sidebar-trending-tags'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('tags')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;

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

  // Real upcoming events
  const { data: upcomingEvents = [] } = useUpcomingEvents();

  // Real top contributors
  const { data: topMembers = [] } = useQuery({
    queryKey: ['sidebar-top-contributors'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('author_id')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;

      const authorCounts: Record<string, number> = {};
      (data || []).forEach((post: any) => {
        authorCounts[post.author_id] = (authorCounts[post.author_id] || 0) + 1;
      });

      return Object.entries(authorCounts)
        .map(([id, points]) => ({ id, name: 'Member', points }))
        .sort((a, b) => b.points - a.points)
        .slice(0, 3);
    },
  });

  // Real community stats
  const { data: communityStats } = useQuery({
    queryKey: ['sidebar-community-stats'],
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
        activeMembers: totalMembers.count || 0,
      };
    },
  });

  return (
    <div className="space-y-6">
      {/* Communities List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5" />
            Communities
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {communities?.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground mb-3">
                No communities yet
              </p>
              <CreateCommunityDialog
                trigger={
                  <Button size="sm" className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Community
                  </Button>
                }
              />
            </div>
          ) : (
            <>
              {communities?.slice(0, 5).map((community) => (
                <div key={community.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={community.avatar_url || ''} />
                    <AvatarFallback>
                      {community.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{community.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {community.member_count} members
                    </p>
                  </div>
                </div>
              ))}
              
              {(communities?.length || 0) > 5 && (
                <Button variant="ghost" size="sm" className="w-full">
                  View All Communities
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Trending Tags */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5" />
            Trending Topics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {trendingTags.length > 0 ? (
            trendingTags.map((tag) => (
              <div key={tag.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 cursor-pointer">
                <div className="flex items-center gap-2">
                  <Hash className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{tag.name}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {tag.count}
                </Badge>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-2">No trending tags yet</p>
          )}
        </CardContent>
      </Card>

      {/* Upcoming Events */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5" />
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
            <Star className="h-5 w-5" />
            Top Contributors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {topMembers.length > 0 ? (
            topMembers.map((member, index) => (
              <div key={member.id} className="flex items-center gap-3">
                <div className="text-sm font-bold text-muted-foreground w-6">
                  #{index + 1}
                </div>
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    {member.id.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{member.name}</p>
                    {index === 0 && <Crown className="h-3 w-3 text-yellow-500" />}
                  </div>
                  <p className="text-xs text-muted-foreground">{member.points} posts</p>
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
            <MessageSquare className="h-5 w-5" />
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
            <span className="text-sm font-medium">{communityStats?.activeMembers || 0}</span>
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

export default CommunitySidebar;
