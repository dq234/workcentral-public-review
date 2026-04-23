import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ArrowUp, MessageSquare, Plus, Search, TrendingUp, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const Community: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [selectedType, setSelectedType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', type: 'feature' });

  const postTypes = [
    { id: 'all', name: 'All Posts' },
    { id: 'feature', name: 'Feature Requests' },
    { id: 'bug', name: 'Bug Reports' },
    { id: 'general', name: 'General Discussion' },
    { id: 'question', name: 'Questions' },
  ];

  const statusColors: Record<string, string> = {
    pending: 'outline',
    planned: 'secondary',
    'in-progress': 'default',
    completed: 'secondary',
    rejected: 'destructive',
  };

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['community-posts', selectedType, searchTerm],
    queryFn: async () => {
      let query = supabase
        .from('community_posts')
        .select('*')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(50);

      if (selectedType !== 'all') {
        query = query.eq('post_type', selectedType);
      }

      if (searchTerm) {
        query = query.ilike('title', `%${searchTerm}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
  });

  // Check which posts the user has voted on
  const { data: userVotes = [] } = useQuery({
    queryKey: ['community-votes', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('community_post_votes')
        .select('post_id, vote_type')
        .eq('user_id', user.id);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const createPostMutation = useMutation({
    mutationFn: async (postData: { title: string; content: string; type: string }) => {
      if (!user?.id) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('community_posts')
        .insert({
          user_id: user.id,
          title: postData.title,
          content: postData.content,
          post_type: postData.type,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      setIsCreateDialogOpen(false);
      setNewPost({ title: '', content: '', type: 'feature' });
      toast.success('Post created successfully');
    },
    onError: () => toast.error('Failed to create post'),
  });

  const voteMutation = useMutation({
    mutationFn: async (postId: string) => {
      if (!user?.id) throw new Error('Not authenticated');
      const existingVote = userVotes.find(v => v.post_id === postId);
      if (existingVote) {
        // Remove vote
        const { error } = await supabase
          .from('community_post_votes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        // Add vote
        const { error } = await supabase
          .from('community_post_votes')
          .insert({ post_id: postId, user_id: user.id, vote_type: 'upvote' });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      queryClient.invalidateQueries({ queryKey: ['community-votes'] });
    },
  });

  const hasVoted = (postId: string) => userVotes.some(v => v.post_id === postId);

  if (selectedPost) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => setSelectedPost(null)}>← Back to Community</Button>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">{selectedPost.title}</CardTitle>
                <CardDescription className="flex items-center space-x-4 mt-2">
                  <Badge variant="outline">{selectedPost.post_type}</Badge>
                  <Badge variant={statusColors[selectedPost.status] as any}>{selectedPost.status}</Badge>
                  <span>Posted {new Date(selectedPost.created_at).toLocaleDateString()}</span>
                </CardDescription>
              </div>
              <Button
                variant={hasVoted(selectedPost.id) ? 'default' : 'outline'}
                size="sm"
                onClick={() => voteMutation.mutate(selectedPost.id)}
              >
                <ArrowUp className="h-4 w-4 mr-1" />
                {selectedPost.upvotes}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap">{selectedPost.content}</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Community & Feedback</h2>
          <p className="text-muted-foreground">Share ideas, report issues, and discuss with the community</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />New Post</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create Community Post</DialogTitle>
              <DialogDescription>Share your ideas, report bugs, or start a discussion.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="post-title">Title</Label>
                <Input id="post-title" value={newPost.title} onChange={(e) => setNewPost({ ...newPost, title: e.target.value })} placeholder="What's your post about?" />
              </div>
              <div>
                <Label htmlFor="post-type">Type</Label>
                <Select value={newPost.type} onValueChange={(value) => setNewPost({ ...newPost, type: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="feature">Feature Request</SelectItem>
                    <SelectItem value="bug">Bug Report</SelectItem>
                    <SelectItem value="general">General Discussion</SelectItem>
                    <SelectItem value="question">Question</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="post-content">Content</Label>
                <Textarea id="post-content" value={newPost.content} onChange={(e) => setNewPost({ ...newPost, content: e.target.value })} placeholder="Provide details..." rows={6} />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
                <Button onClick={() => createPostMutation.mutate(newPost)} disabled={!newPost.title || !newPost.content || createPostMutation.isPending}>
                  {createPostMutation.isPending ? 'Creating...' : 'Create Post'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search posts..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
            </div>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                {postTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {isLoading ? (
          <Card><CardContent className="p-6 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></CardContent></Card>
        ) : posts.length > 0 ? (
          posts.map((post) => (
            <Card key={post.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedPost(post)}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      {post.is_pinned && <Badge variant="default" className="text-xs">Pinned</Badge>}
                      <CardTitle className="text-lg">{post.title}</CardTitle>
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                      <Badge variant="outline">{post.post_type}</Badge>
                      <Badge variant={statusColors[post.status] as any}>{post.status}</Badge>
                      <span className="text-muted-foreground flex items-center space-x-1">
                        <ArrowUp className="h-3 w-3" /><span>{post.upvotes}</span>
                      </span>
                      <span className="text-muted-foreground flex items-center space-x-1">
                        <MessageSquare className="h-3 w-3" /><span>{post.comment_count || 0}</span>
                      </span>
                      <span className="text-muted-foreground">{new Date(post.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Button
                    variant={hasVoted(post.id) ? 'default' : 'outline'}
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); voteMutation.mutate(post.id); }}
                    className="flex items-center space-x-1 ml-4"
                  >
                    <ArrowUp className="h-4 w-4" /><span>{post.upvotes}</span>
                  </Button>
                </div>
              </CardHeader>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold">No Community Posts</h3>
                <p className="text-muted-foreground">Be the first to start a discussion or share feedback!</p>
              </div>
              <Button onClick={() => setIsCreateDialogOpen(true)}>Create First Post</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Community;
