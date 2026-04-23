/**
 * Phase 2: Job Readiness Scorecard Component
 * Learner-facing view of their job readiness score
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Target, 
  RefreshCw, 
  BookOpen, 
  Award, 
  Calendar,
  FolderKanban,
  UserCheck,
  TrendingUp
} from 'lucide-react';
import { useJobReadinessScore } from '../hooks/usePlacementData';
import type { JobReadinessBreakdown } from '../types/placement';

const scoreCategories: Array<{
  key: keyof JobReadinessBreakdown;
  label: string;
  icon: React.ReactNode;
  maxScore: number;
  description: string;
}> = [
  {
    key: 'course_completion',
    label: 'Course Completion',
    icon: <BookOpen className="h-4 w-4" />,
    maxScore: 40,
    description: 'Progress through enrolled courses'
  },
  {
    key: 'assessment_average',
    label: 'Assessment Performance',
    icon: <Award className="h-4 w-4" />,
    maxScore: 30,
    description: 'Average score on assessments'
  },
  {
    key: 'attendance',
    label: 'Attendance & Engagement',
    icon: <Calendar className="h-4 w-4" />,
    maxScore: 10,
    description: 'Regular activity and participation'
  },
  {
    key: 'projects_submitted',
    label: 'Projects Submitted',
    icon: <FolderKanban className="h-4 w-4" />,
    maxScore: 10,
    description: 'Practical work completed'
  },
  {
    key: 'professional_behavior',
    label: 'Professional Behavior',
    icon: <UserCheck className="h-4 w-4" />,
    maxScore: 10,
    description: 'Conduct and professionalism'
  }
];

function getScoreLevel(score: number): { label: string; color: string; description: string } {
  if (score >= 80) return { 
    label: 'Excellent', 
    color: 'bg-green-500', 
    description: 'You are highly job-ready!' 
  };
  if (score >= 60) return { 
    label: 'Good', 
    color: 'bg-blue-500', 
    description: 'You are on track for placement' 
  };
  if (score >= 40) return { 
    label: 'Fair', 
    color: 'bg-yellow-500', 
    description: 'Keep improving your skills' 
  };
  return { 
    label: 'Needs Improvement', 
    color: 'bg-red-500', 
    description: 'Focus on completing more courses' 
  };
}

interface Props {
  userId?: string;
  tenantId?: string;
  showRecalculate?: boolean;
}

export default function JobReadinessScorecard({ userId, tenantId, showRecalculate = true }: Props) {
  const { score, loading, calculateScore, refetch } = useJobReadinessScore(userId);
  const [calculating, setCalculating] = React.useState(false);

  const handleRecalculate = async () => {
    if (!tenantId) return;
    setCalculating(true);
    await calculateScore(tenantId);
    setCalculating(false);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </CardContent>
      </Card>
    );
  }

  const currentScore = score?.score || 0;
  const breakdown = score?.breakdown || {
    course_completion: 0,
    assessment_average: 0,
    attendance: 0,
    projects_submitted: 0,
    professional_behavior: 0
  };
  const scoreLevel = getScoreLevel(currentScore);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Job Readiness Score
            </CardTitle>
            <CardDescription>
              Your employability score based on learning progress
            </CardDescription>
          </div>
          {showRecalculate && tenantId && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRecalculate}
              disabled={calculating}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${calculating ? 'animate-spin' : ''}`} />
              Recalculate
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Score Display */}
        <div className="flex flex-col items-center p-6 rounded-lg bg-gradient-to-br from-primary/5 to-primary/10">
          <div className="relative w-32 h-32 mb-4">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-muted/20"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${(currentScore / 100) * 352} 352`}
                strokeLinecap="round"
                className={scoreLevel.color.replace('bg-', 'text-')}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold">{currentScore}</span>
              <span className="text-sm text-muted-foreground">/100</span>
            </div>
          </div>
          <Badge className={`${scoreLevel.color} text-white`}>
            {scoreLevel.label}
          </Badge>
          <p className="text-sm text-muted-foreground mt-2 text-center">
            {scoreLevel.description}
          </p>
          {score?.last_calculated_at && (
            <p className="text-xs text-muted-foreground mt-2">
              Last updated: {new Date(score.last_calculated_at).toLocaleDateString()}
            </p>
          )}
        </div>

        {/* Score Breakdown */}
        <div className="space-y-4">
          <h4 className="font-medium flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Score Breakdown
          </h4>
          <div className="space-y-3">
            {scoreCategories.map((category) => {
              const categoryScore = breakdown[category.key] || 0;
              const percentage = (categoryScore / category.maxScore) * 100;
              
              return (
                <div key={category.key} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      {category.icon}
                      <span>{category.label}</span>
                    </div>
                    <span className="font-medium">
                      {categoryScore}/{category.maxScore}
                    </span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                  <p className="text-xs text-muted-foreground">{category.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tips for Improvement */}
        {currentScore < 80 && (
          <div className="p-4 rounded-lg bg-muted/50">
            <h4 className="font-medium mb-2">Tips to Improve Your Score</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              {breakdown.course_completion < 30 && (
                <li>• Complete more courses to boost your score</li>
              )}
              {breakdown.assessment_average < 20 && (
                <li>• Take and pass assessments with higher scores</li>
              )}
              {breakdown.attendance < 7 && (
                <li>• Log in regularly and engage with content</li>
              )}
              {breakdown.projects_submitted < 7 && (
                <li>• Submit projects and practical assignments</li>
              )}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
