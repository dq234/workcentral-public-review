import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BookOpen, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Star, 
  Clock,
  Target,
  Award
} from 'lucide-react';

interface CourseStatsData {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalEnrollments: number;
  totalRevenue: number;
  avgCompletionRate: number;
  avgRating: number;
  activeStudents: number;
}

interface CourseStatsProps {
  stats: CourseStatsData;
  loading: boolean;
}

export const CourseStats: React.FC<CourseStatsProps> = ({ stats, loading }) => {
  const statCards = [
    {
      title: 'Total Courses',
      value: stats.totalCourses,
      icon: BookOpen,
      trend: '+12%',
      trendDirection: 'up' as const,
      description: `${stats.publishedCourses} published, ${stats.draftCourses} drafts`
    },
    {
      title: 'Total Enrollments',
      value: stats.totalEnrollments.toLocaleString(),
      icon: Users,
      trend: '+18%',
      trendDirection: 'up' as const,
      description: `${stats.activeStudents} active students`
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      trend: '+25%',
      trendDirection: 'up' as const,
      description: 'This month'
    },
    {
      title: 'Avg Completion Rate',
      value: `${stats.avgCompletionRate}%`,
      icon: Target,
      trend: '+3%',
      trendDirection: 'up' as const,
      description: 'Across all courses'
    },
    {
      title: 'Average Rating',
      value: stats.avgRating.toFixed(1),
      icon: Star,
      trend: '+0.2',
      trendDirection: 'up' as const,
      description: 'Out of 5.0'
    },
    {
      title: 'Course Performance',
      value: '85%',
      icon: TrendingUp,
      trend: '+5%',
      trendDirection: 'up' as const,
      description: 'Above target'
    }
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-muted rounded w-20" />
              <div className="h-4 w-4 bg-muted rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-16 mb-2" />
              <div className="h-3 bg-muted rounded w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {statCards.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="flex items-center gap-2 text-xs">
              <span className={`inline-flex items-center gap-1 font-medium ${
                stat.trendDirection === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
                <TrendingUp className="h-3 w-3" />
                {stat.trend}
              </span>
              <span className="text-muted-foreground">{stat.description}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};