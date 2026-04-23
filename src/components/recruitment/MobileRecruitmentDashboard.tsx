import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Users, 
  Briefcase, 
  Calendar, 
  Brain, 
  Menu, 
  Plus,
  TrendingUp,
  MessageSquare,
  Filter,
  Search
} from 'lucide-react';
import { Input } from '@/components/ui/input';

interface MobileRecruitmentDashboardProps {
  className?: string;
}

const MobileRecruitmentDashboard: React.FC<MobileRecruitmentDashboardProps> = ({ className }) => {
  const [activeFilter, setActiveFilter] = useState('all');
  
  const quickStats = [
    { label: 'Active Jobs', value: '12', icon: Briefcase, color: 'text-blue-600' },
    { label: 'Candidates', value: '248', icon: Users, color: 'text-green-600' },
    { label: 'Interviews', value: '8', icon: Calendar, color: 'text-purple-600' },
    { label: 'Placements', value: '24%', icon: TrendingUp, color: 'text-orange-600' },
  ];

  const recentCandidates = [
    {
      id: '1',
      name: 'Sarah Johnson',
      role: 'Software Engineer',
      score: 92,
      status: 'interview_scheduled',
      avatar: 'SJ'
    },
    {
      id: '2',
      name: 'Michael Chen',
      role: 'Product Manager',
      score: 88,
      status: 'pending_review',
      avatar: 'MC'
    },
    {
      id: '3',
      name: 'Emma Davis',
      role: 'UX Designer',
      score: 85,
      status: 'shortlisted',
      avatar: 'ED'
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'interview_scheduled': return 'bg-blue-100 text-blue-800';
      case 'pending_review': return 'bg-yellow-100 text-yellow-800';
      case 'shortlisted': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'interview_scheduled': return 'Interview';
      case 'pending_review': return 'Review';
      case 'shortlisted': return 'Shortlisted';
      default: return status;
    }
  };

  return (
    <div className={`min-h-screen bg-background ${className}`}>
      {/* Mobile Header */}
      <div className="sticky top-0 z-50 bg-background border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Recruitment</h1>
            <p className="text-sm text-muted-foreground">Dashboard</p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline">
              <Plus className="w-4 h-4" />
            </Button>
            
            <Sheet>
              <SheetTrigger asChild>
                <Button size="sm" variant="ghost">
                  <Menu className="w-4 h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="space-y-4 py-4">
                  <h3 className="font-semibold">Quick Actions</h3>
                  <div className="space-y-2">
                    <Button className="w-full justify-start" variant="ghost">
                      <Briefcase className="w-4 h-4 mr-2" />
                      Post New Job
                    </Button>
                    <Button className="w-full justify-start" variant="ghost">
                      <Users className="w-4 h-4 mr-2" />
                      Add Candidate
                    </Button>
                    <Button className="w-full justify-start" variant="ghost">
                      <Calendar className="w-4 h-4 mr-2" />
                      Schedule Interview
                    </Button>
                    <Button className="w-full justify-start" variant="ghost">
                      <Brain className="w-4 h-4 mr-2" />
                      AI Analysis
                    </Button>
                    <Button className="w-full justify-start" variant="ghost">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Send Message
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 py-3 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input 
            placeholder="Search candidates, jobs..." 
            className="pl-10 pr-4"
          />
          <Button size="sm" variant="ghost" className="absolute right-2 top-1/2 transform -translate-y-1/2">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          {quickStats.map((stat, index) => (
            <Card key={index} className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                  <p className="text-lg font-bold">{stat.value}</p>
                </div>
                <div className="bg-primary/10 p-2 rounded-lg">
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-4 pb-4">
        <div className="flex gap-2 overflow-x-auto">
          {['all', 'pending', 'scheduled', 'reviewed'].map((filter) => (
            <Button
              key={filter}
              size="sm"
              variant={activeFilter === filter ? 'default' : 'outline'}
              onClick={() => setActiveFilter(filter)}
              className="whitespace-nowrap"
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Recent Candidates */}
      <div className="px-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Recent Candidates</h3>
          <Button size="sm" variant="ghost">
            View All
          </Button>
        </div>
        
        <div className="space-y-3">
          {recentCandidates.map((candidate) => (
            <Card key={candidate.id} className="p-4 active:scale-95 transition-transform">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium">{candidate.avatar}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{candidate.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{candidate.role}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <Brain className="w-3 h-3 text-primary" />
                      <span className="text-sm font-medium">{candidate.score}%</span>
                    </div>
                    <Badge className={getStatusColor(candidate.status)}>
                      {getStatusText(candidate.status)}
                    </Badge>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="px-4 py-6">
        <h3 className="font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-16 flex-col gap-1">
            <Brain className="w-5 h-5" />
            <span className="text-sm">AI Match</span>
          </Button>
          <Button variant="outline" className="h-16 flex-col gap-1">
            <Calendar className="w-5 h-5" />
            <span className="text-sm">Schedule</span>
          </Button>
          <Button variant="outline" className="h-16 flex-col gap-1">
            <MessageSquare className="w-5 h-5" />
            <span className="text-sm">Message</span>
          </Button>
          <Button variant="outline" className="h-16 flex-col gap-1">
            <TrendingUp className="w-5 h-5" />
            <span className="text-sm">Analytics</span>
          </Button>
        </div>
      </div>

      {/* Bottom spacing for mobile navigation */}
      <div className="h-20"></div>
    </div>
  );
};

export default MobileRecruitmentDashboard;