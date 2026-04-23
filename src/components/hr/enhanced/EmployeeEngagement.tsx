import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  Star, 
  Trophy, 
  ThumbsUp,
  Gift,
  Megaphone,
  Users,
  TrendingUp,
  Camera,
  Video,
  Calendar,
  Bell
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

const EmployeeEngagement: React.FC = () => {
  const [newPost, setNewPost] = useState('');
  const [selectedFeed, setSelectedFeed] = useState('all');

  const { employees, departments, isLoading } = useComprehensiveHR();
  
  // Generate engagement data from real employee data
  const feedPosts = employees.slice(0, 5).map((emp, index) => ({
    id: index + 1,
    author: `${emp.first_name} ${emp.last_name}`,
    role: emp.position,
    content: `Update from ${emp.position} team - great progress this week!`,
    timestamp: `${index + 1} hours ago`,
    likes: Math.floor(Math.random() * 20) + 5,
    comments: Math.floor(Math.random() * 10) + 1,
    type: 'update'
  })).concat([
    {
      id: 999,
      author: 'Company Announcement',
      role: 'HR Team',
      content: 'Welcome to our new team members! We\'re excited to have you join our growing family.',
      timestamp: '1 day ago',
      likes: 15,
      comments: 5,
      type: 'announcement'
    },
    {
      id: 2,
      author: 'Michael Chen',
      role: 'Software Engineer',
      content: 'Celebrating 2 years at WorkCentral today! Grateful for the growth opportunities and amazing colleagues. Here\'s to many more! 🎉',
      timestamp: '4 hours ago',
      likes: 28,
      comments: 8,
      type: 'milestone'
    },
    {
      id: 3,
      author: 'Aisha Oladipo',
      role: 'UX Designer',
      content: 'Just completed the UX certification course! Thanks to the learning & development team for the support. Knowledge is power! 📚',
      timestamp: '1 day ago',
      likes: 15,
      comments: 5,
      type: 'achievement'
    }
  ]);

  const recognitions = [
    {
      id: 1,
      giver: 'James Wilson',
      receiver: 'Emily Rodriguez',
      badge: 'Innovation Star',
      reason: 'For proposing and implementing the new customer feedback system',
      timestamp: '1 hour ago'
    },
    {
      id: 2,
      giver: 'Lisa Park',
      receiver: 'David Kim',
      badge: 'Team Player',
      reason: 'Always willing to help teammates and share knowledge',
      timestamp: '3 hours ago'
    },
    {
      id: 3,
      giver: 'Robert Taylor',
      receiver: 'Maria Garcia',
      badge: 'Problem Solver',
      reason: 'Quickly resolved critical production issue',
      timestamp: '5 hours ago'
    }
  ];

  const announcements = [
    {
      id: 1,
      title: 'All-Hands Meeting - Q1 Results',
      content: 'Join us this Friday at 3 PM for our quarterly all-hands meeting where we\'ll share exciting updates and Q1 achievements.',
      author: 'HR Team',
      timestamp: '2 days ago',
      priority: 'high'
    },
    {
      id: 2,
      title: 'New Health & Wellness Program',
      content: 'We\'re excited to launch our new wellness program with gym memberships, mental health support, and flexible working hours.',
      author: 'People Operations',
      timestamp: '3 days ago',
      priority: 'medium'
    }
  ];

  const pollData = {
    question: 'What type of team building activity would you prefer for the next company retreat?',
    options: [
      { text: 'Outdoor adventure activities', votes: 45, percentage: 35 },
      { text: 'Cooking/Food experiences', votes: 38, percentage: 30 },
      { text: 'Workshops & learning sessions', votes: 25, percentage: 20 },
      { text: 'Games & entertainment', votes: 19, percentage: 15 }
    ],
    totalVotes: 127,
    endsIn: '3 days'
  };

  const sentimentData = {
    overall: 87,
    trend: '+5%',
    categories: [
      { name: 'Work Environment', score: 92, color: 'bg-green-500' },
      { name: 'Work-Life Balance', score: 85, color: 'bg-blue-500' },
      { name: 'Career Growth', score: 78, color: 'bg-yellow-500' },
      { name: 'Management', score: 89, color: 'bg-purple-500' }
    ]
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'Innovation Star': return 'bg-purple-100 text-purple-800';
      case 'Team Player': return 'bg-blue-100 text-blue-800';
      case 'Problem Solver': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Employee Engagement</h2>
          <p className="text-muted-foreground">Social feed, recognition, and team collaboration</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </Button>
          <Button className="flex items-center gap-2">
            <Megaphone className="h-4 w-4" />
            New Announcement
          </Button>
        </div>
      </div>

      <Tabs defaultValue="feed" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="feed">Social Feed</TabsTrigger>
          <TabsTrigger value="recognition">Recognition</TabsTrigger>
          <TabsTrigger value="polls">Polls & Surveys</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="sentiment">Sentiment Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="feed" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Feed */}
            <div className="lg:col-span-2 space-y-6">
              {/* Create Post */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar>
                      <AvatarFallback>YU</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Textarea
                        placeholder="Share something with your team..."
                        value={newPost}
                        onChange={(e) => setNewPost(e.target.value)}
                        className="mb-3"
                      />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm">
                            <Camera className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Video className="h-4 w-4" />
                          </Button>
                        </div>
                        <Button size="sm">Post</Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Feed Posts */}
              <div className="space-y-4">
                {feedPosts.map((post) => (
                  <Card key={post.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <Avatar>
                          <AvatarFallback>
                            {post.author.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold">{post.author}</span>
                            <span className="text-sm text-muted-foreground">{post.role}</span>
                            <Badge variant="outline" className="text-xs">
                              {post.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{post.timestamp}</p>
                          <p className="mb-4">{post.content}</p>
                          <div className="flex items-center gap-4">
                            <Button variant="ghost" size="sm" className="flex items-center gap-2">
                              <ThumbsUp className="h-4 w-4" />
                              {post.likes}
                            </Button>
                            <Button variant="ghost" size="sm" className="flex items-center gap-2">
                              <MessageSquare className="h-4 w-4" />
                              {post.comments}
                            </Button>
                            <Button variant="ghost" size="sm" className="flex items-center gap-2">
                              <Share2 className="h-4 w-4" />
                              Share
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Announcements */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Megaphone className="h-5 w-5" />
                    Latest Announcements
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {announcements.map((announcement) => (
                    <div 
                      key={announcement.id} 
                      className={`p-3 border-l-4 bg-muted/50 rounded-r ${getPriorityColor(announcement.priority)}`}
                    >
                      <h4 className="font-medium text-sm mb-1">{announcement.title}</h4>
                      <p className="text-xs text-muted-foreground mb-2">{announcement.content}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">{announcement.author}</span>
                        <span className="text-xs text-muted-foreground">{announcement.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Quick Recognition */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Quick Recognition
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button className="w-full flex items-center gap-2">
                    <Gift className="h-4 w-4" />
                    Recognize Someone
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="recognition" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {recognitions.map((recognition) => (
                <Card key={recognition.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                        <Trophy className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold">{recognition.giver}</span>
                          <span className="text-muted-foreground">recognized</span>
                          <span className="font-semibold">{recognition.receiver}</span>
                        </div>
                        <Badge className={getBadgeColor(recognition.badge)}>
                          {recognition.badge}
                        </Badge>
                        <p className="text-sm text-muted-foreground mt-2">{recognition.reason}</p>
                        <p className="text-xs text-muted-foreground mt-2">{recognition.timestamp}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Recognition Leaderboard</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {['Emily Rodriguez', 'David Kim', 'Maria Garcia'].map((name, index) => (
                    <div key={name} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium">#{index + 1}</span>
                        <span className="font-medium">{name}</span>
                      </div>
                      <Badge variant="secondary">{5 - index} badges</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="polls" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Poll</CardTitle>
              <CardDescription>Help us plan the next company retreat</CardDescription>
            </CardHeader>
            <CardContent>
              <h3 className="font-medium mb-4">{pollData.question}</h3>
              <div className="space-y-3 mb-4">
                {pollData.options.map((option, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{option.text}</span>
                      <span className="text-sm text-muted-foreground">{option.percentage}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${option.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{pollData.totalVotes} votes</span>
                <span>Ends in {pollData.endsIn}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Upcoming Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">All-Hands Meeting</h4>
                    <p className="text-sm text-muted-foreground">Q1 Results & Company Updates</p>
                    <p className="text-xs text-muted-foreground">Friday, 3:00 PM - Conference Room A</p>
                  </div>
                  <Button size="sm">Join</Button>
                </div>
                <div className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Heart className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">Wellness Workshop</h4>
                    <p className="text-sm text-muted-foreground">Stress Management & Mindfulness</p>
                    <p className="text-xs text-muted-foreground">Next Tuesday, 2:00 PM - Wellness Room</p>
                  </div>
                  <Button size="sm" variant="outline">RSVP</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sentiment" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Overall Engagement</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-green-600">{sentimentData.overall}%</div>
                <div className="flex items-center gap-1 text-sm text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  {sentimentData.trend} from last month
                </div>
              </CardContent>
            </Card>
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Engagement by Category</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sentimentData.categories.map((category) => (
                    <div key={category.name} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{category.name}</span>
                        <span className="text-sm font-medium">{category.score}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className={`${category.color} h-2 rounded-full`} 
                          style={{ width: `${category.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EmployeeEngagement;