import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Clock,
  Play,
  Pause,
  Square,
  Timer,
  DollarSign,
  Calendar,
  BarChart3,
  Users,
  Filter,
  Download,
  Plus
} from 'lucide-react';

interface TimeEntry {
  id: string;
  taskName: string;
  project: string;
  user: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in minutes
  description: string;
  isBillable: boolean;
  hourlyRate?: number;
  isActive: boolean;
}

interface TimeSummary {
  totalHours: number;
  billableHours: number;
  nonBillableHours: number;
  totalEarnings: number;
  efficiency: number;
}

const timeEntries: TimeEntry[] = [
  {
    id: '1',
    taskName: 'Frontend Development',
    project: 'Website Redesign',
    user: 'John Doe',
    startTime: new Date(2024, 0, 15, 9, 0),
    endTime: new Date(2024, 0, 15, 12, 30),
    duration: 210,
    description: 'Working on responsive navigation component',
    isBillable: true,
    hourlyRate: 75,
    isActive: false
  },
  {
    id: '2',
    taskName: 'API Integration',
    project: 'Mobile App',
    user: 'Jane Smith',
    startTime: new Date(2024, 0, 15, 10, 15),
    endTime: new Date(2024, 0, 15, 14, 45),
    duration: 270,
    description: 'Integrating payment gateway APIs',
    isBillable: true,
    hourlyRate: 80,
    isActive: false
  },
  {
    id: '3',
    taskName: 'Code Review',
    project: 'Internal Tools',
    user: 'Mike Johnson',
    startTime: new Date(2024, 0, 15, 14, 0),
    duration: 45,
    description: 'Reviewing pull requests',
    isBillable: false,
    isActive: true
  },
  {
    id: '4',
    taskName: 'Database Optimization',
    project: 'Backend Services',
    user: 'Sarah Wilson',
    startTime: new Date(2024, 0, 15, 8, 30),
    endTime: new Date(2024, 0, 15, 11, 0),
    duration: 150,
    description: 'Optimizing query performance',
    isBillable: true,
    hourlyRate: 85,
    isActive: false
  }
];

const getTimeSummary = (entries: TimeEntry[]): TimeSummary => {
  const totalMinutes = entries.reduce((acc, entry) => acc + entry.duration, 0);
  const billableMinutes = entries.filter(e => e.isBillable).reduce((acc, entry) => acc + entry.duration, 0);
  const nonBillableMinutes = totalMinutes - billableMinutes;
  
  const totalEarnings = entries
    .filter(e => e.isBillable && e.hourlyRate)
    .reduce((acc, entry) => acc + (entry.duration / 60) * (entry.hourlyRate || 0), 0);

  return {
    totalHours: totalMinutes / 60,
    billableHours: billableMinutes / 60,
    nonBillableHours: nonBillableMinutes / 60,
    totalEarnings,
    efficiency: totalMinutes > 0 ? (billableMinutes / totalMinutes) * 100 : 0
  };
};

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
};

export const ProjectTimeTracking: React.FC = () => {
  const [activeTimer, setActiveTimer] = useState<string | null>('3');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'today' | 'week' | 'month'>('today');
  
  const summary = getTimeSummary(timeEntries);

  const handleStartTimer = (taskId: string) => {
    setActiveTimer(taskId);
  };

  const handlePauseTimer = () => {
    setActiveTimer(null);
  };

  const handleStopTimer = () => {
    setActiveTimer(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Time Tracking & Timesheets</h2>
          <p className="text-muted-foreground">Track billable and non-billable hours with integrated billing</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button 
              variant={viewMode === 'today' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('today')}
            >
              Today
            </Button>
            <Button 
              variant={viewMode === 'week' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('week')}
            >
              Week
            </Button>
            <Button 
              variant={viewMode === 'month' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('month')}
            >
              Month
            </Button>
          </div>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Manual Entry
          </Button>
        </div>
      </div>

      {/* Time Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Total Hours</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{summary.totalHours.toFixed(1)}h</div>
            <p className="text-xs text-blue-700">Across all projects</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-900">Billable Hours</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{summary.billableHours.toFixed(1)}h</div>
            <p className="text-xs text-green-700">${summary.totalEarnings.toFixed(2)} earned</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-900">Efficiency</CardTitle>
            <BarChart3 className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">{summary.efficiency.toFixed(0)}%</div>
            <p className="text-xs text-purple-700">Billable vs total time</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100/50 border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-900">Active Timers</CardTitle>
            <Timer className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900">
              {timeEntries.filter(e => e.isActive).length}
            </div>
            <p className="text-xs text-orange-700">Currently running</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="timer">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="timer" className="flex items-center gap-2">
            <Timer className="h-4 w-4" />
            Timer
          </TabsTrigger>
          <TabsTrigger value="timesheet" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Timesheet
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Reports
          </TabsTrigger>
        </TabsList>

        {/* Timer Tab */}
        <TabsContent value="timer" className="mt-6">
          <div className="space-y-4">
            {timeEntries.map(entry => (
              <Card key={entry.id} className={`transition-all ${entry.isActive ? 'ring-2 ring-primary shadow-lg' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold">{entry.taskName}</h3>
                        <Badge variant="outline">{entry.project}</Badge>
                        {entry.isBillable && (
                          <Badge className="bg-green-100 text-green-800">
                            Billable ${entry.hourlyRate}/h
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{entry.description}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {entry.user}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDuration(entry.duration)}
                        </span>
                        <span>Started: {entry.startTime.toLocaleTimeString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {entry.isActive ? (
                        <>
                          <div className="text-lg font-mono font-bold text-primary">
                            {formatDuration(entry.duration)}
                          </div>
                          <Button variant="outline" size="sm" onClick={handlePauseTimer}>
                            <Pause className="h-4 w-4" />
                          </Button>
                          <Button variant="destructive" size="sm" onClick={handleStopTimer}>
                            <Square className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <div className="text-lg font-mono font-bold">
                            {formatDuration(entry.duration)}
                          </div>
                          <Button 
                            size="sm" 
                            onClick={() => handleStartTimer(entry.id)}
                            disabled={activeTimer !== null}
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {entry.isActive && (
                    <div className="mt-4">
                      <Progress value={75} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">
                        Running for {Math.floor(entry.duration / 60)}h {entry.duration % 60}m
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Timesheet Tab */}
        <TabsContent value="timesheet" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Daily Timesheet</span>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter
                  </Button>
                  <input
                    type="date"
                    value={selectedDate.toISOString().split('T')[0]}
                    onChange={(e) => setSelectedDate(new Date(e.target.value))}
                    className="px-3 py-1 border border-border rounded text-sm"
                  />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {timeEntries.map(entry => (
                  <div key={entry.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-medium">{entry.taskName}</h4>
                        <Badge variant="outline">{entry.project}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{entry.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <p className="text-muted-foreground">Start</p>
                        <p className="font-mono">{entry.startTime.toLocaleTimeString()}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-muted-foreground">End</p>
                        <p className="font-mono">
                          {entry.endTime ? entry.endTime.toLocaleTimeString() : '--:--'}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-muted-foreground">Duration</p>
                        <p className="font-mono font-bold">{formatDuration(entry.duration)}</p>
                      </div>
                      {entry.isBillable && (
                        <div className="text-center">
                          <p className="text-muted-foreground">Earnings</p>
                          <p className="font-bold text-green-600">
                            ${((entry.duration / 60) * (entry.hourlyRate || 0)).toFixed(2)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="mt-6">
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">Time Tracking Reports</h3>
            <p className="text-muted-foreground mb-4">
              Detailed analytics, utilization reports, and billing integration
            </p>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Generate Report
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};