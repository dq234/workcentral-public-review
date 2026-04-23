import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  MessageSquare, 
  Users, 
  Heart, 
  Reply, 
  BookOpen,
  Star,
  Send,
  UserPlus
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Discussion {
  id: string;
  title: string;
  content: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
    role: 'student' | 'instructor' | 'ta';
  };
  courseId: string;
  lessonId?: string;
  replies: Reply[];
  likes: number;
  isLiked: boolean;
  createdAt: Date;
  tags: string[];
}

interface Reply {
  id: string;
  content: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
    role: 'student' | 'instructor' | 'ta';
  };
  likes: number;
  isLiked: boolean;
  createdAt: Date;
}

interface StudyGroup {
  id: string;
  name: string;
  description: string;
  courseId: string;
  members: {
    id: string;
    name: string;
    avatar?: string;
    role: 'admin' | 'member';
  }[];
  isPrivate: boolean;
  maxMembers?: number;
  createdAt: Date;
}

interface SocialLearningProps {
  courseId: string;
  lessonId?: string;
  userId: string;
}

export const SocialLearning: React.FC<SocialLearningProps> = ({
  courseId,
  lessonId,
  userId
}) => {
  const [discussions, setDiscussions] = useState<Discussion[]>([
    {
      id: '1',
      title: 'Question about React Hooks',
      content: 'Can someone explain the difference between useState and useEffect?',
      author: {
        id: '1',
        name: 'Sarah Chen',
        avatar: '/avatars/sarah.jpg',
        role: 'student'
      },
      courseId,
      lessonId,
      replies: [
        {
          id: '1',
          content: 'useState is for managing state, useEffect is for side effects like API calls.',
          author: {
            id: '2',
            name: 'Alex Johnson',
            role: 'instructor'
          },
          likes: 5,
          isLiked: false,
          createdAt: new Date()
        }
      ],
      likes: 3,
      isLiked: false,
      createdAt: new Date(),
      tags: ['react', 'hooks']
    }
  ]);

  const [studyGroups, setStudyGroups] = useState<StudyGroup[]>([
    {
      id: '1',
      name: 'React Study Group',
      description: 'Learning React together, helping each other with challenges',
      courseId,
      members: [
        { id: '1', name: 'Sarah Chen', role: 'admin' },
        { id: '2', name: 'Mike Wilson', role: 'member' },
        { id: '3', name: 'Emily Davis', role: 'member' }
      ],
      isPrivate: false,
      maxMembers: 10,
      createdAt: new Date()
    }
  ]);

  const [newDiscussion, setNewDiscussion] = useState({
    title: '',
    content: '',
    tags: ''
  });

  const [replyContent, setReplyContent] = useState<{ [key: string]: string }>({});

  const handleCreateDiscussion = () => {
    if (!newDiscussion.title.trim() || !newDiscussion.content.trim()) return;

    const discussion: Discussion = {
      id: `discussion-${Date.now()}`,
      title: newDiscussion.title,
      content: newDiscussion.content,
      author: {
        id: userId,
        name: 'Current User',
        role: 'student'
      },
      courseId,
      lessonId,
      replies: [],
      likes: 0,
      isLiked: false,
      createdAt: new Date(),
      tags: newDiscussion.tags.split(',').map(tag => tag.trim()).filter(Boolean)
    };

    setDiscussions(prev => [discussion, ...prev]);
    setNewDiscussion({ title: '', content: '', tags: '' });
  };

  const handleReply = (discussionId: string) => {
    const content = replyContent[discussionId];
    if (!content?.trim()) return;

    const reply: Reply = {
      id: `reply-${Date.now()}`,
      content,
      author: {
        id: userId,
        name: 'Current User',
        role: 'student'
      },
      likes: 0,
      isLiked: false,
      createdAt: new Date()
    };

    setDiscussions(prev => prev.map(discussion => 
      discussion.id === discussionId
        ? { ...discussion, replies: [...discussion.replies, reply] }
        : discussion
    ));

    setReplyContent(prev => ({ ...prev, [discussionId]: '' }));
  };

  const toggleLike = (discussionId: string, replyId?: string) => {
    setDiscussions(prev => prev.map(discussion => {
      if (discussion.id === discussionId) {
        if (replyId) {
          return {
            ...discussion,
            replies: discussion.replies.map(reply =>
              reply.id === replyId
                ? {
                    ...reply,
                    likes: reply.isLiked ? reply.likes - 1 : reply.likes + 1,
                    isLiked: !reply.isLiked
                  }
                : reply
            )
          };
        } else {
          return {
            ...discussion,
            likes: discussion.isLiked ? discussion.likes - 1 : discussion.likes + 1,
            isLiked: !discussion.isLiked
          };
        }
      }
      return discussion;
    }));
  };

  const joinStudyGroup = (groupId: string) => {
    setStudyGroups(prev => prev.map(group =>
      group.id === groupId
        ? {
            ...group,
            members: [
              ...group.members,
              { id: userId, name: 'Current User', role: 'member' }
            ]
          }
        : group
    ));
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'instructor': return 'bg-blue-100 text-blue-800';
      case 'ta': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="discussions" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="discussions" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Discussions
          </TabsTrigger>
          <TabsTrigger value="study-groups" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Study Groups
          </TabsTrigger>
          <TabsTrigger value="peer-reviews" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Peer Reviews
          </TabsTrigger>
        </TabsList>

        <TabsContent value="discussions" className="space-y-4">
          {/* Create Discussion */}
          <Card>
            <CardHeader>
              <CardTitle>Start a Discussion</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Discussion title..."
                value={newDiscussion.title}
                onChange={(e) => setNewDiscussion(prev => ({ ...prev, title: e.target.value }))}
              />
              <Textarea
                placeholder="What would you like to discuss?"
                value={newDiscussion.content}
                onChange={(e) => setNewDiscussion(prev => ({ ...prev, content: e.target.value }))}
                rows={3}
              />
              <Input
                placeholder="Tags (comma separated)"
                value={newDiscussion.tags}
                onChange={(e) => setNewDiscussion(prev => ({ ...prev, tags: e.target.value }))}
              />
              <Button onClick={handleCreateDiscussion} className="w-full">
                <Send className="h-4 w-4 mr-2" />
                Post Discussion
              </Button>
            </CardContent>
          </Card>

          {/* Discussion List */}
          <div className="space-y-4">
            {discussions.map(discussion => (
              <Card key={discussion.id}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar>
                      <AvatarImage src={discussion.author.avatar} />
                      <AvatarFallback>
                        {discussion.author.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{discussion.title}</h3>
                        <Badge className={getRoleColor(discussion.author.role)}>
                          {discussion.author.role}
                        </Badge>
                      </div>
                      
                      <p className="text-muted-foreground">{discussion.content}</p>
                      
                      {discussion.tags.length > 0 && (
                        <div className="flex gap-2">
                          {discussion.tags.map(tag => (
                            <Badge key={tag} variant="outline">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleLike(discussion.id)}
                          className={cn(
                            "p-0 h-auto",
                            discussion.isLiked && "text-red-500"
                          )}
                        >
                          <Heart className={cn(
                            "h-4 w-4 mr-1",
                            discussion.isLiked && "fill-current"
                          )} />
                          {discussion.likes}
                        </Button>
                        
                        <span className="flex items-center gap-1">
                          <Reply className="h-4 w-4" />
                          {discussion.replies.length}
                        </span>
                        
                        <span>{discussion.createdAt.toLocaleDateString()}</span>
                      </div>

                      {/* Replies */}
                      {discussion.replies.length > 0 && (
                        <div className="pl-4 border-l-2 border-muted space-y-3">
                          {discussion.replies.map(reply => (
                            <div key={reply.id} className="flex items-start gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={reply.author.avatar} />
                                <AvatarFallback>
                                  {reply.author.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-sm">{reply.author.name}</span>
                                  <Badge className={getRoleColor(reply.author.role)}>
                                    {reply.author.role}
                                  </Badge>
                                </div>
                                <p className="text-sm mt-1">{reply.content}</p>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => toggleLike(discussion.id, reply.id)}
                                  className={cn(
                                    "p-0 h-auto mt-1",
                                    reply.isLiked && "text-red-500"
                                  )}
                                >
                                  <Heart className={cn(
                                    "h-3 w-3 mr-1",
                                    reply.isLiked && "fill-current"
                                  )} />
                                  {reply.likes}
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Reply Input */}
                      <div className="flex gap-2">
                        <Input
                          placeholder="Write a reply..."
                          value={replyContent[discussion.id] || ''}
                          onChange={(e) => setReplyContent(prev => ({
                            ...prev,
                            [discussion.id]: e.target.value
                          }))}
                          onKeyPress={(e) => e.key === 'Enter' && handleReply(discussion.id)}
                        />
                        <Button
                          size="sm"
                          onClick={() => handleReply(discussion.id)}
                          disabled={!replyContent[discussion.id]?.trim()}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="study-groups" className="space-y-4">
          <div className="grid gap-4">
            {studyGroups.map(group => (
              <Card key={group.id}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{group.name}</h3>
                      <p className="text-muted-foreground mt-1">{group.description}</p>
                      
                      <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {group.members.length} members
                          {group.maxMembers && ` / ${group.maxMembers}`}
                        </span>
                        <span>{group.isPrivate ? 'Private' : 'Public'}</span>
                      </div>
                      
                      <div className="flex -space-x-2 mt-3">
                        {group.members.slice(0, 5).map(member => (
                          <Avatar key={member.id} className="h-8 w-8 border-2 border-background">
                            <AvatarImage src={member.avatar} />
                            <AvatarFallback>
                              {member.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                        {group.members.length > 5 && (
                          <div className="h-8 w-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs">
                            +{group.members.length - 5}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <Button
                      onClick={() => joinStudyGroup(group.id)}
                      disabled={group.members.some(m => m.id === userId)}
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      {group.members.some(m => m.id === userId) ? 'Joined' : 'Join Group'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="peer-reviews">
          <Card>
            <CardContent className="p-6 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Peer Review System</h3>
              <p className="text-muted-foreground">
                Submit your assignments for peer review and help others improve their work.
              </p>
              <Button className="mt-4">
                Expanding
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};