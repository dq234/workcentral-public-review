import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, Plus, Calendar, Trophy, TrendingUp } from 'lucide-react';

const AppGoalsPage: React.FC = () => {
  const goals = [
    {
      id: 1,
      title: 'Complete Q4 Project Deliverables',
      description: 'Finish all assigned project tasks for the quarter',
      progress: 75,
      target: 100,
      dueDate: '2024-12-31',
      status: 'in_progress',
      category: 'Professional'
    },
    {
      id: 2,
      title: 'Improve Customer Satisfaction Score',
      description: 'Achieve 4.5+ rating on customer feedback',
      progress: 60,
      target: 85,
      dueDate: '2024-11-30',
      status: 'in_progress',
      category: 'Performance'
    },
    {
      id: 3,
      title: 'Complete Skills Training',
      description: 'Finish leadership development course',
      progress: 100,
      target: 100,
      dueDate: '2024-10-15',
      status: 'completed',
      category: 'Development'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in_progress': return 'default';
      case 'pending': return 'secondary';
      default: return 'default';
    }
  };

  return (
    <>
      <Helmet>
        <title>Personal Goals | WorkCentral</title>
        <meta name="description" content="Track and manage your personal and professional goals" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Target className="h-8 w-8" />
              Personal Goals
            </h1>
            <p className="text-muted-foreground">Track your progress and achieve your objectives</p>
          </div>
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add New Goal
          </Button>
        </div>

        {/* Goal Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Trophy className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">3</p>
                  <p className="text-xs text-muted-foreground">Total Goals</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">1</p>
                  <p className="text-xs text-muted-foreground">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">78%</p>
                  <p className="text-xs text-muted-foreground">Avg Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Goals List */}
        <div className="space-y-4">
          {goals.map((goal) => (
            <Card key={goal.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{goal.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">{goal.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getStatusColor(goal.status) as any}>
                      {goal.status.replace('_', ' ')}
                    </Badge>
                    <Badge variant="outline">{goal.category}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span>Progress</span>
                    <span>{goal.progress}%</span>
                  </div>
                  <Progress value={goal.progress} className="h-2" />
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Due: {new Date(goal.dueDate).toLocaleDateString()}
                    </div>
                    <Button variant="outline" size="sm">
                      Update Progress
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
};

export default AppGoalsPage;