import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar,
  Clock,
  Users,
  MessageSquare,
  FileText,
  Bell,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Paperclip,
  Heart,
  Reply,
  Share
} from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: Date;
}

interface ForumPost {
  id: string;
  title: string;
  content: string;
  author: TeamMember;
  createdAt: Date;
  replies: number;
  likes: number;
  tags: string[];
  category: 'general' | 'updates' | 'questions' | 'announcements';
}

interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedBy: TeamMember;
  uploadedAt: Date;
  project: string;
}

const teamMembers: TeamMember[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john@workcentral.com',
    role: 'Project Manager',
    status: 'online'
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane@workcentral.com',
    role: 'Frontend Developer',
    status: 'online'
  },
  {
    id: '3',
    name: 'Mike Johnson',
    email: 'mike@workcentral.com',
    role: 'Backend Developer',
    status: 'away'
  },
  {
    id: '4',
    name: 'Sarah Wilson',
    email: 'sarah@workcentral.com',
    role: 'UI/UX Designer',
    status: 'offline',
    lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
  }
];

const forumPosts: ForumPost[] = [
  {
    id: '1',
    title: 'New Design System Implementation',
    content: 'We\'ve successfully implemented the new design system across all components. Please review the updated style guide and provide feedback.',
    author: teamMembers[3],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    replies: 8,
    likes: 12,
    tags: ['design-system', 'ui', 'frontend'],
    category: 'updates'
  },
  {
    id: '2',
    title: 'API Documentation Update',
    content: 'The API documentation has been updated with the latest endpoints. All developers should review the breaking changes section.',
    author: teamMembers[2],
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    replies: 5,
    likes: 8,
    tags: ['api', 'documentation', 'backend'],
    category: 'announcements'
  },
  {
    id: '3',
    title: 'Question: Best practices for state management?',
    content: 'I\'m working on a complex component with multiple state variables. What are the current best practices for state management in our project?',
    author: teamMembers[1],
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    replies: 12,
    likes: 15,
    tags: ['react', 'state-management', 'question'],
    category: 'questions'
  }
];

const documents: Document[] = [
  {
    id: '1',
    name: 'Project Requirements.pdf',
    type: 'PDF',
    size: '2.4 MB',
    uploadedBy: teamMembers[0],
    uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    project: 'Website Redesign'
  },
  {
    id: '2',
    name: 'Design Mockups.fig',
    type: 'Figma',
    size: '15.8 MB',
    uploadedBy: teamMembers[3],
    uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    project: 'Mobile App'
  },
  {
    id: '3',
    name: 'API Specification.yaml',
    type: 'YAML',
    size: '145 KB',
    uploadedBy: teamMembers[2],
    uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    project: 'Backend Services'
  }
];

const getStatusColor = (status: TeamMember['status']) => {
  switch (status) {
    case 'online': return 'bg-green-500';
    case 'away': return 'bg-yellow-500';
    case 'offline': return 'bg-gray-400';
    default: return 'bg-gray-400';
  }
};

const getCategoryColor = (category: ForumPost['category']) => {
  switch (category) {
    case 'announcements': return 'bg-red-100 text-red-800';
    case 'updates': return 'bg-blue-100 text-blue-800';
    case 'questions': return 'bg-purple-100 text-purple-800';
    case 'general': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export const ProjectTeamCollaboration: React.FC = () => {
  const [activeTab, setActiveTab] = useState('forum');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Team Collaboration Hub</h2>
          <p className="text-muted-foreground">Forums, chat, document sharing, and team communication</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Bell className="mr-2 h-4 w-4" />
            Notifications
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            New Post
          </Button>
        </div>
      </div>

      {/* Team Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Team Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 flex-wrap">
            {teamMembers.map(member => (
              <div key={member.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="relative">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback>
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${getStatusColor(member.status)}`} />
                </div>
                <div>
                  <p className="font-medium text-sm">{member.name}</p>
                  <p className="text-xs text-muted-foreground">{member.role}</p>
                  {member.status === 'offline' && member.lastSeen && (
                    <p className="text-xs text-muted-foreground">
                      Last seen {member.lastSeen.toLocaleTimeString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Collaboration Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="forum" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Forum
          </TabsTrigger>
          <TabsTrigger value="documents" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Documents
          </TabsTrigger>
          <TabsTrigger value="chat" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Team Chat
          </TabsTrigger>
          <TabsTrigger value="activity" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Activity Feed
          </TabsTrigger>
        </TabsList>

        {/* Forum Tab */}
        <TabsContent value="forum" className="mt-6">
          <div className="space-y-4">
            {/* Forum Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search discussions..."
                    className="pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <Button variant="outline" size="sm">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">12 Active Discussions</Badge>
              </div>
            </div>

            {/* Forum Posts */}
            <div className="space-y-4">
              {forumPosts.map(post => (
                <Card key={post.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={post.author.avatar} />
                          <AvatarFallback>
                            {post.author.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-lg">{post.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {post.author.name} • {post.createdAt.toLocaleDateString()} at {post.createdAt.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getCategoryColor(post.category)}>
                          {post.category}
                        </Badge>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <p className="text-muted-foreground mb-4">{post.content}</p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.tags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>

                    {/* Post Actions */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" className="text-muted-foreground">
                          <Heart className="mr-2 h-4 w-4" />
                          {post.likes}
                        </Button>
                        <Button variant="ghost" size="sm" className="text-muted-foreground">
                          <Reply className="mr-2 h-4 w-4" />
                          {post.replies} replies
                        </Button>
                        <Button variant="ghost" size="sm" className="text-muted-foreground">
                          <Share className="mr-2 h-4 w-4" />
                          Share
                        </Button>
                      </div>
                      <Button size="sm">
                        View Discussion
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents" className="mt-6">
          <div className="space-y-4">
            {/* Document Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Upload Document
                </Button>
                <Button variant="outline" size="sm">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter by Type
                </Button>
              </div>
              <Badge variant="secondary">{documents.length} Documents</Badge>
            </div>

            {/* Documents Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map(doc => (
                <Card key={doc.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <FileText className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm truncate">{doc.name}</h4>
                          <p className="text-xs text-muted-foreground">{doc.type} • {doc.size}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <Badge variant="outline" className="text-xs">
                        {doc.project}
                      </Badge>
                      
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={doc.uploadedBy.avatar} />
                          <AvatarFallback className="text-xs">
                            {doc.uploadedBy.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-xs text-muted-foreground">
                          {doc.uploadedBy.name} • {doc.uploadedAt.toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-4">
                      <Button size="sm" className="flex-1">
                        Open
                      </Button>
                      <Button variant="outline" size="sm">
                        <Paperclip className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Team Chat Tab */}
        <TabsContent value="chat" className="mt-6">
          <div className="text-center py-12">
            <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Team Chat Integration</h3>
            <p className="text-muted-foreground mb-4">
              Integrated chat channels, direct messages, and team communication
            </p>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Start Conversation
            </Button>
          </div>
        </TabsContent>

        {/* Activity Feed Tab */}
        <TabsContent value="activity" className="mt-6">
          <div className="text-center py-12">
            <Bell className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Project Activity Feed</h3>
            <p className="text-muted-foreground mb-4">
              Real-time updates on project activities, mentions, and notifications
            </p>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Configure Notifications
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};