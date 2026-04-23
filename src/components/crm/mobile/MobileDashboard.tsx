import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Users, 
  Target, 
  DollarSign,
  Phone,
  Calendar,
  MessageSquare,
  MapPin,
  ArrowRight,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MobileDashboardProps {
  className?: string;
}

export const MobileDashboard: React.FC<MobileDashboardProps> = ({ className }) => {
  const [stats, setStats] = useState({
    totalDeals: 156,
    totalValue: 2340000,
    activeContacts: 892,
    conversionRate: 23.5,
    weeklyActivity: 89
  });

  const [recentActivities] = useState([
    {
      id: 1,
      type: 'call',
      title: 'Called John Smith',
      company: 'TechCorp Inc.',
      time: '10 mins ago',
      status: 'completed'
    },
    {
      id: 2,
      type: 'meeting',
      title: 'Meeting with Sarah Johnson',
      company: 'Digital Solutions',
      time: '1 hour ago',
      status: 'completed'
    },
    {
      id: 3,
      type: 'email',
      title: 'Sent proposal to Mike Wilson',
      company: 'StartupXYZ',
      time: '2 hours ago',
      status: 'sent'
    }
  ]);

  const [todaysTasks] = useState([
    {
      id: 1,
      title: 'Follow up with prospect',
      client: 'ABC Corp',
      time: '2:00 PM',
      priority: 'high'
    },
    {
      id: 2,
      title: 'Demo presentation',
      client: 'XYZ Ltd',
      time: '4:30 PM',
      priority: 'medium'
    },
    {
      id: 3,
      title: 'Client check-in call',
      client: 'Tech Innovators',
      time: '5:00 PM',
      priority: 'low'
    }
  ]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'call': return Phone;
      case 'meeting': return Users;
      case 'email': return MessageSquare;
      default: return Calendar;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className={cn("space-y-4 p-4", className)}>
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Active Deals</p>
              <p className="text-xl font-bold">{stats.totalDeals}</p>
            </div>
            <Target className="h-8 w-8 text-primary" />
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Pipeline Value</p>
              <p className="text-xl font-bold">₦{(stats.totalValue / 1000000).toFixed(1)}M</p>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Contacts</p>
              <p className="text-xl font-bold">{stats.activeContacts}</p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Win Rate</p>
              <p className="text-xl font-bold">{stats.conversionRate}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-orange-500" />
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="flex items-center gap-2 h-auto py-3">
              <Phone className="h-4 w-4" />
              <span className="text-sm">Quick Call</span>
            </Button>
            <Button variant="outline" className="flex items-center gap-2 h-auto py-3">
              <Users className="h-4 w-4" />
              <span className="text-sm">Add Contact</span>
            </Button>
            <Button variant="outline" className="flex items-center gap-2 h-auto py-3">
              <Target className="h-4 w-4" />
              <span className="text-sm">New Deal</span>
            </Button>
            <Button variant="outline" className="flex items-center gap-2 h-auto py-3">
              <Calendar className="h-4 w-4" />
              <span className="text-sm">Schedule</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Today's Tasks */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Today's Tasks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {todaysTasks.map((task) => (
            <div key={task.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <div className={cn("w-2 h-2 rounded-full", getPriorityColor(task.priority))}></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{task.title}</p>
                <p className="text-xs text-muted-foreground">{task.client}</p>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {task.time}
              </div>
            </div>
          ))}
          <Button variant="ghost" className="w-full text-sm">
            View All Tasks <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentActivities.map((activity) => {
            const IconComponent = getActivityIcon(activity.type);
            return (
              <div key={activity.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <IconComponent className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{activity.title}</p>
                  <p className="text-xs text-muted-foreground">{activity.company}</p>
                </div>
                <div className="text-xs text-muted-foreground">{activity.time}</div>
              </div>
            );
          })}
          <Button variant="ghost" className="w-full text-sm">
            View All Activity <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};