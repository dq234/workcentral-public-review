import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { 
  Users, Share2, MessageSquare, Clock, 
  Eye, Edit, UserPlus, Mail, Bell,
  CheckCircle, AlertCircle, MessageCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface Collaborator {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'owner' | 'editor' | 'viewer' | 'commenter';
  lastSeen: string;
  isOnline: boolean;
}

interface Comment {
  id: string;
  author: Collaborator;
  content: string;
  timestamp: string;
  resolved: boolean;
  replies?: Comment[];
}

interface ActivityItem {
  id: string;
  user: Collaborator;
  action: string;
  timestamp: string;
  details?: string;
}

const TemplateCollaborationPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState('collaborators');
  const [newCollaboratorEmail, setNewCollaboratorEmail] = useState('');
  const [newCollaboratorRole, setNewCollaboratorRole] = useState('viewer');
  const [newComment, setNewComment] = useState('');

  // Mock data
  const collaborators: Collaborator[] = [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      avatar: '/placeholder.svg',
      role: 'owner',
      lastSeen: new Date().toISOString(),
      isOnline: true
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      avatar: '/placeholder.svg',
      role: 'editor',
      lastSeen: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      isOnline: true
    },
    {
      id: '3',
      name: 'Bob Wilson',
      email: 'bob@example.com',
      role: 'viewer',
      lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      isOnline: false
    }
  ];

  const comments: Comment[] = [
    {
      id: '1',
      author: collaborators[1],
      content: 'This section needs more detail about the payment terms.',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      resolved: false
    },
    {
      id: '2',
      author: collaborators[0],
      content: 'The formatting looks great! Good work on the layout.',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      resolved: true
    }
  ];

  const activities: ActivityItem[] = [
    {
      id: '1',
      user: collaborators[1],
      action: 'edited',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      details: 'Updated the payment terms section'
    },
    {
      id: '2',
      user: collaborators[2],
      action: 'viewed',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      details: 'Opened the template'
    },
    {
      id: '3',
      user: collaborators[0],
      action: 'shared',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      details: 'Shared with bob@example.com'
    }
  ];

  const handleAddCollaborator = () => {
    if (!newCollaboratorEmail) {
      toast.error('Please enter an email address');
      return;
    }

    // Add collaborator logic
    toast.success(`Invitation sent to ${newCollaboratorEmail}`);
    setNewCollaboratorEmail('');
    setNewCollaboratorRole('viewer');
  };

  const handleRoleChange = (collaboratorId: string, newRole: string) => {
    toast.success('Role updated successfully');
  };

  const handleRemoveCollaborator = (collaboratorId: string) => {
    if (confirm('Are you sure you want to remove this collaborator?')) {
      toast.success('Collaborator removed');
    }
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    
    toast.success('Comment added');
    setNewComment('');
  };

  const handleResolveComment = (commentId: string) => {
    toast.success('Comment resolved');
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner': return 'bg-red-100 text-red-800';
      case 'editor': return 'bg-green-100 text-green-800';
      case 'commenter': return 'bg-blue-100 text-blue-800';
      case 'viewer': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Template Collaboration</h1>
          <p className="text-muted-foreground">Manage collaborators, comments, and template activity</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Share2 className="h-4 w-4 mr-2" />
            Share Link
          </Button>
          <Button>
            <UserPlus className="h-4 w-4 mr-2" />
            Invite People
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="collaborators">Collaborators</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="collaborators" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Add Collaborators
              </CardTitle>
              <CardDescription>
                Invite people to collaborate on this template
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="collaboratorEmail">Email Address</Label>
                  <Input
                    id="collaboratorEmail"
                    type="email"
                    value={newCollaboratorEmail}
                    onChange={(e) => setNewCollaboratorEmail(e.target.value)}
                    placeholder="Enter email address"
                  />
                </div>
                <div className="w-48">
                  <Label htmlFor="collaboratorRole">Role</Label>
                  <Select value={newCollaboratorRole} onValueChange={setNewCollaboratorRole}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="viewer">Viewer</SelectItem>
                      <SelectItem value="commenter">Commenter</SelectItem>
                      <SelectItem value="editor">Editor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button onClick={handleAddCollaborator}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Invite
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Current Collaborators ({collaborators.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {collaborators.map((collaborator) => (
                  <div key={collaborator.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={collaborator.avatar} />
                          <AvatarFallback>
                            {collaborator.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        {collaborator.isOnline && (
                          <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 border-2 border-white rounded-full"></div>
                        )}
                      </div>
                      
                      <div>
                        <div className="font-medium">{collaborator.name}</div>
                        <div className="text-sm text-muted-foreground">{collaborator.email}</div>
                        <div className="text-xs text-muted-foreground">
                          {collaborator.isOnline ? 'Online' : `Last seen ${format(new Date(collaborator.lastSeen), 'MMM d, h:mm a')}`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge className={getRoleColor(collaborator.role)}>
                        {collaborator.role}
                      </Badge>
                      
                      {collaborator.role !== 'owner' && (
                        <div className="flex items-center gap-1">
                          <Select
                            value={collaborator.role}
                            onValueChange={(value) => handleRoleChange(collaborator.id, value)}
                          >
                            <SelectTrigger className="w-24 h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="viewer">Viewer</SelectItem>
                              <SelectItem value="commenter">Commenter</SelectItem>
                              <SelectItem value="editor">Editor</SelectItem>
                            </SelectContent>
                          </Select>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveCollaborator(collaborator.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            Remove
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Add Comment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add your comment..."
                rows={3}
              />
              <div className="flex justify-end">
                <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Add Comment
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comments ({comments.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {comments.map((comment) => (
                  <div key={comment.id} className={`p-4 border rounded-lg ${comment.resolved ? 'bg-green-50 border-green-200' : ''}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={comment.author.avatar} />
                          <AvatarFallback>
                            {comment.author.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{comment.author.name}</span>
                            <span className="text-sm text-muted-foreground">
                              {format(new Date(comment.timestamp), 'MMM d, h:mm a')}
                            </span>
                            {comment.resolved && (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Resolved
                              </Badge>
                            )}
                          </div>
                          <p className="mt-2 text-sm">{comment.content}</p>
                        </div>
                      </div>

                      {!comment.resolved && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleResolveComment(comment.id)}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}

                {comments.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No comments yet</p>
                    <p className="text-sm">Start a conversation by adding the first comment</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>
                Track changes and collaboration activity
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={activity.user.avatar} />
                      <AvatarFallback>
                        {activity.user.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="text-sm">
                        <span className="font-medium">{activity.user.name}</span>
                        <span className="text-muted-foreground"> {activity.action} this template</span>
                        {activity.details && (
                          <span className="text-muted-foreground"> - {activity.details}</span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {format(new Date(activity.timestamp), 'MMM d, h:mm a')}
                      </div>
                    </div>
                  </div>
                ))}

                {activities.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No activity yet</p>
                    <p className="text-sm">Activity will appear here as people interact with the template</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Collaboration Settings</CardTitle>
              <CardDescription>
                Configure how people can collaborate on this template
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Public Link Sharing</Label>
                    <p className="text-sm text-muted-foreground">Allow anyone with the link to view</p>
                  </div>
                  <Button variant="outline">Configure</Button>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Comment Notifications</Label>
                    <p className="text-sm text-muted-foreground">Notify collaborators of new comments</p>
                  </div>
                  <Button variant="outline">Configure</Button>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Version Control</Label>
                    <p className="text-sm text-muted-foreground">Track changes and enable rollback</p>
                  </div>
                  <Button variant="outline">Configure</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TemplateCollaborationPanel;