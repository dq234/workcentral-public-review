
import React from 'react';
import { HRStats } from '../types';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, 
  Building2, 
  UserPlus,
  Clock, 
  Briefcase,
  BadgeCheck
} from 'lucide-react';

interface HRStatsCardsProps {
  stats: HRStats;
}

const HRStatsCards: React.FC<HRStatsCardsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Employees</p>
              <p className="text-2xl font-bold">{stats.totalEmployees}</p>
            </div>
            <div className="p-3 bg-primary/10 rounded-full">
              <Users className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            <span className="text-green-600 font-medium">{Math.round((stats.activeEmployees / stats.totalEmployees) * 100) || 0}%</span> active employees
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Departments</p>
              <p className="text-2xl font-bold">{Object.keys(stats.departments).length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Building2 className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            <span className="text-blue-600 font-medium">{Object.keys(stats.departments).join(', ')}</span>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">New Hires</p>
              <p className="text-2xl font-bold">{stats.newHires}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <UserPlus className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            In the last 30 days
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">On Leave</p>
              <p className="text-2xl font-bold">{stats.onLeave}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            <span className="text-yellow-600 font-medium">{Math.round((stats.onLeave / stats.totalEmployees) * 100) || 0}%</span> of workforce
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Open Positions</p>
              <p className="text-2xl font-bold">{stats.openPositions}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Briefcase className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            Across all departments
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Retention Rate</p>
              <p className="text-2xl font-bold">92%</p>
            </div>
            <div className="p-3 bg-indigo-100 rounded-full">
              <BadgeCheck className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            Annual employee retention
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HRStatsCards;
