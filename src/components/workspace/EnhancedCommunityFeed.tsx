import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Heart, MessageSquare, Share2, Bookmark, TrendingUp, Users, Plus, Search, Filter, Pin, ThumbsUp, ThumbsDown, Laugh, Angry } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';
import { formatDistanceToNow } from 'date-fns';

interface CommunityPost {
  id: string;
  title: string;
  content: string;
  post_type: 'discussion' | 'announcement' | 'question' | 'poll' | 'resource';
  category: string;
  tags: string[];
  is_pinned: boolean;
  is_featured: boolean;
  author: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
  };
  reactions: { [key: string]: number };
  comment_count: number;
  created_at: string;
  updated_at: string;
  attachments?: any[];
}

interface PostComment {
  id: string;
  content: string;
  author: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
  };
  created_at: string;
  is_edited: boolean;
}

export const EnhancedCommunityFeed: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [showComments, setShowComments] = useState<string | null>(null);

  // Mock data - in real app, this would come from API
  const [posts, setPosts] = useState<CommunityPost[]>([
    {
      id: '1',
      title: 'Welcome to the Community!',
      content: 'We\'re excited to launch our new community feed where everyone can share ideas, ask questions, and collaborate. Feel free to introduce yourself and share what you\'re working on!',
      post_type: 'announcement',
      category: 'General',
      tags: ['welcome', 'community'],
      is_pinned: true,
      is_featured: true,
      author: {
        id: '1',
        email: 'admin@example.com',
        first_name: 'Admin',
        last_name: 'User'
      },
      reactions: { '👍': 12, '❤️': 8, '🎉': 5 },
      comment_count: 15,
      created_at: new Date(Date.now() - 86400000).toISOString(),
      updated_at: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: '2',
      title: 'Q4 Project Status Update',
      content: 'Here\'s a quick update on our Q4 projects. Project Alpha is 75% complete, Project Beta is in the final testing phase, and Project Gamma kicks off next week. Let me know if you have any questions!',
      post_type: 'discussion',
      category: 'Projects',
      tags: ['q4', 'projects', 'update'],
      is_pinned: false,
      is_featured: false,
      author: {
        id: '2',
        email: 'john@example.com',
        first_name: 'John',
        last_name: 'Doe'
      },
      reactions: { '👍': 8, '🔥': 3 },
      comment_count: 7,
      created_at: new Date(Date.now() - 3600000).toISOString(),
      updated_at: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: '3',
      title: 'Best practices for remote collaboration?',
      content: 'I\'m looking for tips and tools that have worked well for your team when collaborating remotely. What are your go-to strategies for staying productive and maintaining team cohesion?',
      post_type: 'question',
      category: 'Best Practices',
      tags: ['remote', 'collaboration', 'productivity'],
      is_pinned: false,
      is_featured: false,
      author: {
        id: '3',
        email: 'jane@example.com',
        first_name: 'Jane',
        last_name: 'Smith'
      },
      reactions: { '🤔': 4, '👍': 6 },
      comment_count: 12,
      created_at: new Date(Date.now() - 7200000).toISOString(),
      updated_at: new Date(Date.now() - 7200000).toISOString()
    }
  ]);

  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    post_type: 'discussion',
    category: 'General',
    tags: ''
  });

  const [comments] = useState<{ [postId: string]: PostComment[] }>({
    '1': [
      {
        id: '1',
        content: 'Thanks for creating this space! Looking forward to connecting with everyone.',
        author: { id: '2', email: 'john@example.com', first_name: 'John', last_name: 'Doe' },
        created_at: new Date(Date.now() - 3600000).toISOString(),
        is_edited: false
      },
      {
        id: '2',
        content: 'Great initiative! This will definitely help with team collaboration.',
        author: { id: '3', email: 'jane@example.com', first_name: 'Jane', last_name: 'Smith' },
        created_at: new Date(Date.now() - 1800000).toISOString(),
        is_edited: false
      }
    ],
    '2': [
      {
        id: '3',
        content: 'Great progress on the projects! When do we expect Project Beta to go live?',
        author: { id: '3', email: 'jane@example.com', first_name: 'Jane', last_name: 'Smith' },
        created_at: new Date(Date.now() - 1800000).toISOString(),
        is_edited: false
      }
    ]
  });

  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case 'announcement':
        return <TrendingUp className="h-4 w-4" />;
      case 'question':
        return <MessageSquare className="h-4 w-4" />;
      case 'poll':
        return <Users className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getPostTypeColor = (type: string) => {
    switch (type) {
      case 'announcement':
        return 'secondary';
      case 'question':
        return 'outline';
      case 'poll':
        return 'default';
      default:
        return 'outline';
    }
  };

  const getUserInitials = (user: { first_name?: string; last_name?: string; email: string }) => {
    if (user.first_name && user.last_name) {
      return `${user.first_name[0]}${user.last_name[0]}`;
    }
    return user.email.slice(0, 2).toUpperCase();
  };

  const handleCreatePost = () => {
    const post: CommunityPost = {
      id: Date.now().toString(),
      title: newPost.title,
      content: newPost.content,
      post_type: newPost.post_type as any,
      category: newPost.category,
      tags: newPost.tags.split(',').map(tag => tag.trim()).filter(Boolean),
      is_pinned: false,
      is_featured: false,
      author: {
        id: 'current-user',
        email: 'current@example.com',
        first_name: 'Current',
        last_name: 'User'
      },
      reactions: {},
      comment_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setPosts([post, ...posts]);
    setNewPost({
      title: '',
      content: '',
      post_type: 'discussion',
      category: 'General',
      tags: ''
    });
    setShowCreatePost(false);
  };

  const toggleReaction = (postId: string, emoji: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const currentCount = post.reactions[emoji] || 0;
        return {
          ...post,
          reactions: {
            ...post.reactions,
            [emoji]: currentCount + 1
          }
        };
      }
      return post;
    }));
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesFilter = selectedFilter === 'all' || post.post_type === selectedFilter;
    
    return matchesSearch && matchesFilter;
  });

  if (!activeWorkspace) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader className="text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <CardTitle>No Active Workspace</CardTitle>
            <CardDescription>
              Please select or create a workspace to access the community feed.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Community Feed</h1>
          <p className="text-muted-foreground">
            Share ideas, ask questions, and collaborate with your workspace
          </p>
        </div>
        <Dialog open={showCreatePost} onOpenChange={setShowCreatePost}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Post
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Post</DialogTitle>
              <DialogDescription>
                Share something with your workspace community
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  placeholder="What's on your mind?"
                />
              </div>
              <div>
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  value={newPost.content}
                  onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                  placeholder="Share your thoughts, questions, or updates..."
                  rows={5}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="post_type">Post Type</Label>
                  <Select value={newPost.post_type} onValueChange={(value) => setNewPost({ ...newPost, post_type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="discussion">Discussion</SelectItem>
                      <SelectItem value="question">Question</SelectItem>
                      <SelectItem value="announcement">Announcement</SelectItem>
                      <SelectItem value="resource">Resource</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={newPost.category} onValueChange={(value) => setNewPost({ ...newPost, category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="Projects">Projects</SelectItem>
                      <SelectItem value="Best Practices">Best Practices</SelectItem>
                      <SelectItem value="Resources">Resources</SelectItem>
                      <SelectItem value="Help">Help</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={newPost.tags}
                  onChange={(e) => setNewPost({ ...newPost, tags: e.target.value })}
                  placeholder="tag1, tag2, tag3"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreatePost(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreatePost} disabled={!newPost.title || !newPost.content}>
                  Create Post
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search posts, tags, or content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <Select value={selectedFilter} onValueChange={setSelectedFilter}>
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Posts</SelectItem>
                <SelectItem value="discussion">Discussions</SelectItem>
                <SelectItem value="question">Questions</SelectItem>
                <SelectItem value="announcement">Announcements</SelectItem>
                <SelectItem value="resource">Resources</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Posts Feed */}
      <div className="space-y-6">
        {filteredPosts.map((post) => (
          <Card key={post.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      {getUserInitials(post.author)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">
                        {post.author.first_name && post.author.last_name
                          ? `${post.author.first_name} ${post.author.last_name}`
                          : post.author.email
                        }
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                      </span>
                      {post.is_pinned && (
                        <Pin className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={getPostTypeColor(post.post_type) as any} className="flex items-center gap-1">
                        {getPostTypeIcon(post.post_type)}
                        {post.post_type}
                      </Badge>
                      <Badge variant="outline">{post.category}</Badge>
                    </div>
                    <CardTitle className="text-lg mb-2">{post.title}</CardTitle>
                    <CardDescription className="text-sm leading-relaxed">
                      {post.content}
                    </CardDescription>
                    {post.tags.length > 0 && (
                      <div className="flex gap-1 mt-3">
                        {post.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  {/* Reactions */}
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleReaction(post.id, '👍')}
                      className="h-8 px-2"
                    >
                      <ThumbsUp className="h-3 w-3 mr-1" />
                      {post.reactions['👍'] || 0}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleReaction(post.id, '❤️')}
                      className="h-8 px-2"
                    >
                      <Heart className="h-3 w-3 mr-1" />
                      {post.reactions['❤️'] || 0}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleReaction(post.id, '😄')}
                      className="h-8 px-2"
                    >
                      <Laugh className="h-3 w-3 mr-1" />
                      {post.reactions['😄'] || 0}
                    </Button>
                  </div>

                  {/* Comments */}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowComments(showComments === post.id ? null : post.id)}
                    className="h-8"
                  >
                    <MessageSquare className="h-3 w-3 mr-1" />
                    {post.comment_count} comments
                  </Button>

                  {/* Share */}
                  <Button size="sm" variant="ghost" className="h-8">
                    <Share2 className="h-3 w-3 mr-1" />
                    Share
                  </Button>
                </div>

                <Button size="sm" variant="ghost">
                  <Bookmark className="h-3 w-3" />
                </Button>
              </div>

              {/* Comments Section */}
              {showComments === post.id && (
                <div className="mt-4 pt-4 border-t">
                  <div className="space-y-3">
                    {comments[post.id]?.map((comment) => (
                      <div key={comment.id} className="flex items-start gap-3">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">
                            {getUserInitials(comment.author)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="bg-muted rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-medium">
                                {comment.author.first_name && comment.author.last_name
                                  ? `${comment.author.first_name} ${comment.author.last_name}`
                                  : comment.author.email
                                }
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                              </span>
                            </div>
                            <p className="text-sm">{comment.content}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div className="flex items-center gap-3 mt-4">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">CU</AvatarFallback>
                      </Avatar>
                      <Input placeholder="Write a comment..." className="flex-1" />
                      <Button size="sm">Reply</Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {filteredPosts.length === 0 && (
          <Card className="p-12 text-center">
            <Users className="h-16 w-16 mx-auto text-muted-foreground mb-6" />
            <h3 className="text-xl font-semibold mb-2">No posts found</h3>
            <p className="text-muted-foreground mb-6">
              {searchQuery ? 'Try adjusting your search terms' : 'Be the first to share something with your workspace!'}
            </p>
            <Button onClick={() => setShowCreatePost(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Post
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
};