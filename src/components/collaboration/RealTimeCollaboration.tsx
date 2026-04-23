import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Users, 
  MessageSquare, 
  Eye, 
  Edit3, 
  MousePointer, 
  Video,
  Mic,
  MicOff,
  VideoOff,
  Share2,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface CollaborationUser {
  id: string;
  name: string;
  avatar?: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  lastSeen?: Date;
  cursor?: {
    x: number;
    y: number;
  };
  selection?: {
    start: number;
    end: number;
  };
  activity: 'viewing' | 'editing' | 'commenting' | 'idle';
}

interface LiveComment {
  id: string;
  userId: string;
  content: string;
  timestamp: Date;
  position?: {
    x: number;
    y: number;
  };
}

export const RealTimeCollaboration: React.FC = () => {
  const { user } = useAuth();
  const [activeUsers, setActiveUsers] = useState<CollaborationUser[]>([
    {
      id: '1',
      name: 'John Doe',
      status: 'online',
      activity: 'editing',
      cursor: { x: 45, y: 23 }
    },
    {
      id: '2', 
      name: 'Jane Smith',
      status: 'online',
      activity: 'viewing',
      cursor: { x: 60, y: 40 }
    },
    {
      id: '3',
      name: 'Mike Johnson',
      status: 'away',
      activity: 'idle',
      lastSeen: new Date(Date.now() - 5 * 60 * 1000)
    }
  ]);

  const [liveComments, setLiveComments] = useState<LiveComment[]>([
    {
      id: '1',
      userId: '1',
      content: 'Great progress on the dashboard!',
      timestamp: new Date(Date.now() - 2 * 60 * 1000),
      position: { x: 50, y: 30 }
    }
  ]);

  const [newComment, setNewComment] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);
  const [commentPosition, setCommentPosition] = useState({ x: 0, y: 0 });
  const [documentContent, setDocumentContent] = useState(`# Project Dashboard

This is a collaborative document where team members can work together in real-time.

## Features
- Real-time editing
- Live cursors
- Collaborative comments
- Presence awareness

## Status
The project is currently in Phase 4 development with focus on advanced platform capabilities.`);

  const collaborationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Simulate real-time cursor updates
    const interval = setInterval(() => {
      setActiveUsers(prev => prev.map(user => ({
        ...user,
        cursor: user.status === 'online' && user.activity === 'editing' ? {
          x: Math.random() * 80 + 10,
          y: Math.random() * 60 + 20
        } : user.cursor
      })));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleDocumentClick = (e: React.MouseEvent) => {
    if (isCommenting) {
      const rect = collaborationRef.current?.getBoundingClientRect();
      if (rect) {
        setCommentPosition({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100
        });
      }
    }
  };

  const addComment = () => {
    if (newComment.trim()) {
      const comment: LiveComment = {
        id: Date.now().toString(),
        userId: user?.id || '0',
        content: newComment,
        timestamp: new Date(),
        position: commentPosition
      };
      setLiveComments(prev => [...prev, comment]);
      setNewComment('');
      setIsCommenting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'busy': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getActivityIcon = (activity: string) => {
    switch (activity) {
      case 'editing': return Edit3;
      case 'viewing': return Eye;
      case 'commenting': return MessageSquare;
      default: return Clock;
    }
  };

  return (
    <div className="space-y-6">
      {/* Collaboration Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Live Collaboration</span>
              <Badge variant="secondary">{activeUsers.filter(u => u.status === 'online').length} online</Badge>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Video className="h-4 w-4 mr-2" />
                Video Call
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Active Users */}
          <div className="flex flex-wrap gap-3">
            {activeUsers.map((collaborator) => {
              const ActivityIcon = getActivityIcon(collaborator.activity);
              return (
                <motion.div
                  key={collaborator.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2 bg-accent/50 rounded-lg px-3 py-2"
                >
                  <div className="relative">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={collaborator.avatar} />
                      <AvatarFallback>{collaborator.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className={cn(
                      "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background",
                      getStatusColor(collaborator.status)
                    )} />
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-sm font-medium">{collaborator.name}</span>
                    <ActivityIcon className="h-3 w-3 text-muted-foreground" />
                  </div>
                  {collaborator.lastSeen && (
                    <span className="text-xs text-muted-foreground">
                      {Math.round((Date.now() - collaborator.lastSeen.getTime()) / 60000)}m ago
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Collaborative Document */}
      <Card className="relative overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Shared Document</span>
            <div className="flex items-center space-x-2">
              <Button 
                variant={isCommenting ? "default" : "outline"}
                size="sm"
                onClick={() => setIsCommenting(!isCommenting)}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Comment
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent 
          ref={collaborationRef}
          className="relative cursor-text"
          onClick={handleDocumentClick}
        >
          {/* Live Cursors */}
          <AnimatePresence>
            {activeUsers
              .filter(user => user.cursor && user.status === 'online')
              .map((user) => (
                <motion.div
                  key={`cursor-${user.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{
                    position: 'absolute',
                    left: `${user.cursor!.x}%`,
                    top: `${user.cursor!.y}%`,
                    zIndex: 10
                  }}
                  className="pointer-events-none"
                >
                  <div className="flex items-center space-x-1">
                    <MousePointer className="h-4 w-4 text-primary" />
                    <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded whitespace-nowrap">
                      {user.name}
                    </span>
                  </div>
                </motion.div>
              ))}
          </AnimatePresence>

          {/* Live Comments */}
          <AnimatePresence>
            {liveComments.map((comment) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  position: 'absolute',
                  left: `${comment.position?.x || 0}%`,
                  top: `${comment.position?.y || 0}%`,
                  zIndex: 5
                }}
                className="bg-yellow-100 border border-yellow-300 rounded-lg p-2 max-w-48"
              >
                <div className="text-xs font-medium">
                  {activeUsers.find(u => u.id === comment.userId)?.name || 'User'}
                </div>
                <div className="text-xs text-muted-foreground">{comment.content}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {comment.timestamp.toLocaleTimeString()}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Document Content */}
          <Textarea
            value={documentContent}
            onChange={(e) => setDocumentContent(e.target.value)}
            className="min-h-[400px] resize-none border-none shadow-none focus-visible:ring-0"
            placeholder="Start typing to collaborate..."
          />

          {/* Comment Input Modal */}
          <AnimatePresence>
            {isCommenting && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                style={{
                  position: 'absolute',
                  left: `${commentPosition.x}%`,
                  top: `${commentPosition.y}%`,
                  zIndex: 20
                }}
                className="bg-background border rounded-lg p-3 shadow-lg min-w-60"
              >
                <div className="space-y-2">
                  <Input
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    onKeyPress={(e) => e.key === 'Enter' && addComment()}
                    autoFocus
                  />
                  <div className="flex space-x-2">
                    <Button size="sm" onClick={addComment}>
                      Add
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setIsCommenting(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {isCommenting && (
            <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
          )}
        </CardContent>
      </Card>

      {/* Live Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>Recent Activity</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 text-sm">
              <Avatar className="h-6 w-6">
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <span><strong>John Doe</strong> made edits to the document</span>
              <span className="text-muted-foreground ml-auto">2 min ago</span>
            </div>
            <div className="flex items-center space-x-3 text-sm">
              <Avatar className="h-6 w-6">
                <AvatarFallback>JS</AvatarFallback>
              </Avatar>
              <span><strong>Jane Smith</strong> added a comment</span>
              <span className="text-muted-foreground ml-auto">5 min ago</span>
            </div>
            <div className="flex items-center space-x-3 text-sm">
              <Avatar className="h-6 w-6">
                <AvatarFallback>MJ</AvatarFallback>
              </Avatar>
              <span><strong>Mike Johnson</strong> joined the session</span>
              <span className="text-muted-foreground ml-auto">8 min ago</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RealTimeCollaboration;