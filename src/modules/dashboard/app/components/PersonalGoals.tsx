import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Target, Plus, Calendar, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { usePersonalGoals } from '@/hooks/personal/usePersonalGoals';
import { formatDistanceToNow } from 'date-fns';

interface PersonalGoalsProps {
  className?: string;
}

export const PersonalGoals: React.FC<PersonalGoalsProps> = ({ className }) => {
  const { goals, loading, addGoal, updateGoal } = usePersonalGoals();
  const [isAddingGoal, setIsAddingGoal] = useState(false);

  const getGoalStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'status-indicator active';
      case 'in_progress':
        return 'status-indicator pending';
      case 'paused':
        return 'status-indicator inactive';
      default:
        return 'status-indicator';
    }
  };

  const getGoalIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'in_progress':
        return <Clock className="h-4 w-4" />;
      default:
        return <Target className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Personal Goals
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-2 bg-muted rounded w-full mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="dashboard-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Personal Goals
          </CardTitle>
          <p className="text-sm text-muted-foreground">Track your progress and achievements</p>
        </div>
        <Button 
          size="sm" 
          variant="outline"
          className="gap-2 hover:scale-105 transition-transform"
          onClick={() => setIsAddingGoal(true)}
        >
          <Plus className="h-4 w-4" />
          Add Goal
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {goals.length === 0 ? (
          <div className="text-center py-8">
            <Target className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground mb-3">No goals set yet</p>
            <Button 
              size="sm" 
              className="dashboard-action-button"
              onClick={() => setIsAddingGoal(true)}
            >
              <Plus className="h-4 w-4" />
              Set Your First Goal
            </Button>
          </div>
        ) : (
          goals.slice(0, 4).map((goal) => (
            <div key={goal.id} className="premium-card p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate">{goal.title}</h4>
                  <p className="text-sm text-muted-foreground truncate">
                    {goal.description}
                  </p>
                </div>
                <div className={getGoalStatusColor(goal.status)}>
                  {getGoalIcon(goal.status)}
                  <span className="capitalize">{goal.status.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Progress</span>
                  <span className="font-medium">{goal.progress}%</span>
                </div>
                <Progress value={goal.progress} className="h-2" />
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>Due {formatDistanceToNow(new Date(goal.due_date), { addSuffix: true })}</span>
                </div>
                {goal.progress > 0 && (
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    <span>On track</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {goals.length > 4 && (
          <div className="text-center pt-2">
            <Button variant="outline" size="sm">
              View All Goals ({goals.length})
            </Button>
          </div>
        )}

        {/* Goals Summary */}
        {goals.length > 0 && (
          <div className="dashboard-metric">
            <div className="grid grid-cols-3 gap-4 w-full text-center">
              <div>
                <div className="text-lg font-bold text-green-600">
                  {goals.filter(g => g.status === 'completed').length}
                </div>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
              <div>
                <div className="text-lg font-bold text-blue-600">
                  {goals.filter(g => g.status === 'in_progress').length}
                </div>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
              <div>
                <div className="text-lg font-bold text-primary">
                  {Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length)}%
                </div>
                <p className="text-xs text-muted-foreground">Avg Progress</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PersonalGoals;