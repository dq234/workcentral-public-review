import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  MessageSquare, 
  Calendar,
  Star,
  Briefcase,
  MapPin,
  Brain,
  Clock
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

const RecruitmentPipeline: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStage, setSelectedStage] = useState('all');

  const { departments, employees, isLoading } = useComprehensiveHR();
  
  // Generate job postings based on departments  
  const jobPostings = departments.map((dept, index) => ({
    id: index + 1,
    title: `${dept.name} Specialist`,
    department: dept.name,
    location: 'Lagos, Nigeria',
    type: 'Full-time',
    applications: Math.floor(Math.random() * 50) + 10,
    status: 'active',
    postedDate: '2024-01-15',
    priority: 'medium'
  })).concat([
    {
      id: 999,
      title: 'General Position',
      department: 'Various',
      location: 'Remote',
      type: 'Full-time',
      applications: 25,
      status: 'active',
      postedDate: '2024-01-20',
      priority: 'high'
    },
    {
      id: 2,
      title: 'Product Manager',
      department: 'Product',
      location: 'Remote',
      type: 'Full-time',
      applications: 32,
      status: 'active',
      postedDate: '2024-01-20',
      priority: 'medium'
    },
    {
      id: 3,
      title: 'UX Designer',
      department: 'Design',
      location: 'Abuja, Nigeria',
      type: 'Contract',
      applications: 28,
      status: 'paused',
      postedDate: '2024-01-10',
      priority: 'low'
    }
  ]);

  const candidates = [
    {
      id: 1,
      name: 'Adebayo Ogundimu',
      role: 'Senior Software Engineer',
      stage: 'Technical Interview',
      aiScore: 92,
      experience: '5 years',
      location: 'Lagos',
      avatar: null,
      skills: ['React', 'Node.js', 'TypeScript', 'AWS'],
      appliedDate: '2024-01-22'
    },
    {
      id: 2,
      name: 'Fatima Hassan',
      role: 'Product Manager',
      stage: 'Final Interview',
      aiScore: 88,
      experience: '3 years',
      location: 'Abuja',
      avatar: null,
      skills: ['Product Strategy', 'Analytics', 'Agile', 'Figma'],
      appliedDate: '2024-01-20'
    },
    {
      id: 3,
      name: 'Chukwuma Okafor',
      role: 'UX Designer',
      stage: 'Portfolio Review',
      aiScore: 85,
      experience: '4 years',
      location: 'Port Harcourt',
      avatar: null,
      skills: ['UI/UX', 'Figma', 'Prototyping', 'User Research'],
      appliedDate: '2024-01-25'
    }
  ];

  const stages = [
    { id: 'application', name: 'Application', count: 45, color: 'bg-blue-100 text-blue-800' },
    { id: 'screening', name: 'Screening', count: 28, color: 'bg-yellow-100 text-yellow-800' },
    { id: 'technical', name: 'Technical', count: 15, color: 'bg-purple-100 text-purple-800' },
    { id: 'final', name: 'Final Interview', count: 8, color: 'bg-green-100 text-green-800' },
    { id: 'offer', name: 'Offer', count: 3, color: 'bg-emerald-100 text-emerald-800' }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Recruitment Pipeline</h2>
          <p className="text-muted-foreground">AI-powered candidate matching and recruitment tracking</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          New Job Posting
        </Button>
      </div>

      <Tabs defaultValue="pipeline" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="pipeline">Candidate Pipeline</TabsTrigger>
          <TabsTrigger value="jobs">Job Postings</TabsTrigger>
          <TabsTrigger value="analytics">AI Analytics</TabsTrigger>
          <TabsTrigger value="interviews">Interviews</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline" className="space-y-6">
          {/* Pipeline Stages */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {stages.map((stage) => (
              <Card key={stage.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">{stage.name}</CardTitle>
                    <Badge className={stage.color}>{stage.count}</Badge>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search candidates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>

          {/* Candidates List */}
          <div className="space-y-4">
            {candidates.map((candidate) => (
              <Card key={candidate.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {candidate.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">{candidate.name}</h3>
                        <p className="text-muted-foreground">{candidate.role}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Briefcase className="h-4 w-4" />
                            {candidate.experience}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {candidate.location}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            Applied {candidate.appliedDate}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-3">
                          {candidate.skills.map((skill) => (
                            <Badge key={skill} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="flex items-center gap-1 text-sm font-medium">
                          <Brain className="h-4 w-4 text-purple-600" />
                          {candidate.aiScore}%
                        </div>
                        <p className="text-xs text-muted-foreground">AI Match</p>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800">
                        {candidate.stage}
                      </Badge>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Calendar className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="jobs" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobPostings.map((job) => (
              <Card key={job.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      <CardDescription>{job.department} • {job.location}</CardDescription>
                    </div>
                    <Badge className={getPriorityColor(job.priority)}>
                      {job.priority}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Applications</span>
                      <span className="font-medium">{job.applications}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Type</span>
                      <Badge variant="outline">{job.type}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Status</span>
                      <Badge className={getStatusColor(job.status)}>
                        {job.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t">
                      <Button size="sm" variant="outline" className="flex-1 mr-2">
                        View Details
                      </Button>
                      <Button size="sm" className="flex-1">
                        Manage
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-purple-600" />
                  AI Matching Accuracy
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">87%</div>
                <p className="text-sm text-muted-foreground">Average match score</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Time to Hire</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">18 days</div>
                <p className="text-sm text-muted-foreground">Average across all roles</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Offer Acceptance Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">92%</div>
                <p className="text-sm text-muted-foreground">Last 30 days</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="interviews" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Interviews</CardTitle>
              <CardDescription>Scheduled interviews and assessments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {candidates.slice(0, 2).map((candidate) => (
                  <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {candidate.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-medium">{candidate.name}</p>
                        <p className="text-sm text-muted-foreground">{candidate.role} - {candidate.stage}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Tomorrow 2:00 PM</Badge>
                      <Button size="sm">Join Meeting</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RecruitmentPipeline;