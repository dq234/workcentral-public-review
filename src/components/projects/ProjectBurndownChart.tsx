import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingDown, Calendar, Target, AlertTriangle } from 'lucide-react';

interface SprintDay {
  day: string;
  ideal: number;
  actual: number;
  remaining: number;
}

const generateSprintData = (sprintLength: number, totalPoints: number): SprintDay[] => {
  const data: SprintDay[] = [];
  const idealDecrement = totalPoints / sprintLength;
  let actualRemaining = totalPoints;

  for (let i = 0; i <= sprintLength; i++) {
    const ideal = Math.max(0, totalPoints - idealDecrement * i);
    // Simulate realistic burn: slow start, faster mid-sprint, potential blockers
    if (i > 0) {
      const variance = Math.random() * 6 - 2;
      const burnRate = i < 3 ? idealDecrement * 0.6 : i > sprintLength - 3 ? idealDecrement * 1.3 : idealDecrement;
      actualRemaining = Math.max(0, actualRemaining - burnRate + variance);
    }
    data.push({
      day: i === 0 ? 'Start' : `Day ${i}`,
      ideal: Math.round(ideal * 10) / 10,
      actual: Math.round(actualRemaining * 10) / 10,
      remaining: Math.round(actualRemaining * 10) / 10,
    });
  }
  return data;
};

const sprints = [
  { id: 'sprint-1', name: 'Sprint 24', totalPoints: 64, length: 14, status: 'active' },
  { id: 'sprint-2', name: 'Sprint 23', totalPoints: 58, length: 14, status: 'completed' },
  { id: 'sprint-3', name: 'Sprint 22', totalPoints: 72, length: 14, status: 'completed' },
];

export const ProjectBurndownChart: React.FC = () => {
  const [selectedSprint, setSelectedSprint] = useState(sprints[0].id);
  const sprint = sprints.find(s => s.id === selectedSprint) || sprints[0];
  const data = generateSprintData(sprint.length, sprint.totalPoints);

  const currentDay = sprint.status === 'active' ? 9 : sprint.length;
  const currentActual = data[currentDay]?.actual || 0;
  const currentIdeal = data[currentDay]?.ideal || 0;
  const deviation = currentActual - currentIdeal;
  const velocity = sprint.totalPoints - currentActual;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <TrendingDown className="h-6 w-6 text-primary" />
          <div>
            <h2 className="text-xl font-bold">Sprint Burn-Down</h2>
            <p className="text-sm text-muted-foreground">Track sprint progress against ideal trajectory</p>
          </div>
        </div>
        <Select value={selectedSprint} onValueChange={setSelectedSprint}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sprints.map(s => (
              <SelectItem key={s.id} value={s.id}>
                {s.name} {s.status === 'active' && '(Active)'}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Target className="h-4 w-4 text-primary" />
              <span className="text-xs text-muted-foreground">Total Points</span>
            </div>
            <p className="text-2xl font-bold">{sprint.totalPoints}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown className="h-4 w-4 text-green-600" />
              <span className="text-xs text-muted-foreground">Burned</span>
            </div>
            <p className="text-2xl font-bold">{Math.round(velocity)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="h-4 w-4 text-blue-600" />
              <span className="text-xs text-muted-foreground">Day</span>
            </div>
            <p className="text-2xl font-bold">{currentDay} / {sprint.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className={`h-4 w-4 ${deviation > 5 ? 'text-destructive' : deviation > 0 ? 'text-yellow-600' : 'text-green-600'}`} />
              <span className="text-xs text-muted-foreground">Deviation</span>
            </div>
            <p className="text-2xl font-bold">
              {deviation > 0 ? '+' : ''}{Math.round(deviation)}
            </p>
            <Badge variant={deviation > 5 ? 'destructive' : deviation > 0 ? 'secondary' : 'default'} className="mt-1 text-xs">
              {deviation > 5 ? 'Behind' : deviation > 0 ? 'Slightly Behind' : 'On Track'}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Burn-Down Chart — {sprint.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="day" className="text-xs" />
              <YAxis label={{ value: 'Story Points', angle: -90, position: 'insideLeft' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--foreground))',
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="ideal"
                stroke="hsl(var(--muted-foreground))"
                fill="hsl(var(--muted))"
                fillOpacity={0.3}
                strokeDasharray="5 5"
                name="Ideal Burndown"
              />
              <Area
                type="monotone"
                dataKey="actual"
                stroke="hsl(var(--primary))"
                fill="hsl(var(--primary))"
                fillOpacity={0.15}
                strokeWidth={2}
                name="Actual Remaining"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Velocity History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sprint Velocity History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {sprints.map(s => {
              const completed = s.status === 'completed' ? s.totalPoints - Math.round(Math.random() * 8) : Math.round(velocity);
              return (
                <div key={s.id} className="text-center p-4 rounded-lg bg-muted/50">
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-3xl font-bold text-primary mt-1">{completed}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    of {s.totalPoints} points
                  </p>
                  <Badge variant={s.status === 'active' ? 'default' : 'secondary'} className="mt-2">
                    {s.status === 'active' ? 'In Progress' : 'Completed'}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProjectBurndownChart;
