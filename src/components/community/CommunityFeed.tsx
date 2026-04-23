import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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
  Heart,
  Share2,
  MoreHorizontal
} from 'lucide-react';
import { usePosts } from '@/hooks/community/usePosts';
import { useCommunities } from '@/hooks/community/useCommunity';
import { useAuth } from '@/hooks/useAuth';
import PostComposer from './PostComposer';
import PostCard from './PostCard';
import CommunitySidebar from './CommunitySidebar';

interface CommunityFeedProps {
  communityId?: string;
}

const CommunityFeed: React.FC<CommunityFeedProps> = ({ communityId }) => {
  const [showComposer, setShowComposer] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('recent');
  
  const { user } = useAuth();
  const { data: posts, isLoading: postsLoading } = usePosts(communityId);
  const { data: communities } = useCommunities();

  const handleCreatePost = () => {
    setShowComposer(true);
  };

  const handlePostCreated = () => {
    setShowComposer(false);
  };

  if (postsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Feed */}
        <div className="lg:col-span-3 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-primary">Community Feed</h1>
              <p className="text-muted-foreground mt-1">
                Connect with fellow members and share insights
              </p>
            </div>
            
            <Button onClick={handleCreatePost} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Post
            </Button>
          </div>

          {/* Search and Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search posts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                  <Button variant="outline" size="sm">
                    <Hash className="h-4 w-4 mr-2" />
                    Tags
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feed Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="recent">Recent</TabsTrigger>
              <TabsTrigger value="trending">
                <TrendingUp className="h-4 w-4 mr-2" />
                Trending
              </TabsTrigger>
              <TabsTrigger value="following">Following</TabsTrigger>
              <TabsTrigger value="unanswered">Unanswered</TabsTrigger>
            </TabsList>

            <TabsContent value="recent" className="space-y-4 mt-6">
              {/* Post Composer */}
              {showComposer && (
                <Card>
                  <CardContent className="p-4">
                    <PostComposer
                      communityId={communityId}
                      onPostCreated={handlePostCreated}
                      onCancel={() => setShowComposer(false)}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Quick Post Input */}
              {!showComposer && (
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent 
                    className="p-4 flex items-center gap-3"
                    onClick={handleCreatePost}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user?.user_metadata?.avatar_url} />
                      <AvatarFallback>
                        {user?.email?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 bg-muted rounded-full px-4 py-2 text-muted-foreground">
                      What's on your mind?
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Posts List */}
              <div className="space-y-4">
                {posts?.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                      <p className="text-muted-foreground mb-4">
                        Be the first to start a conversation in this community!
                      </p>
                      <Button onClick={handleCreatePost}>
                        Create First Post
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  posts?.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="trending" className="space-y-4 mt-6">
              <Card>
                <CardContent className="p-8 text-center">
                  <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Trending Posts</h3>
                  <p className="text-muted-foreground">
                    Popular posts based on engagement will appear here.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="following" className="space-y-4 mt-6">
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Following Feed</h3>
                  <p className="text-muted-foreground">
                    Posts from people you follow will appear here.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="unanswered" className="space-y-4 mt-6">
              <Card>
                <CardContent className="p-8 text-center">
                  <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Unanswered Questions</h3>
                  <p className="text-muted-foreground">
                    Questions waiting for answers will appear here.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <CommunitySidebar communities={communities} />
        </div>
      </div>
    </div>
  );
};

export default CommunityFeed;