/**
 * Student Achievements Page
 * Displays earned certificates, milestones, and learning achievements
 * Uses REAL data only from learn_* tables
 */

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, Trophy, Star, Flame, BookOpen, Download, ExternalLink } from 'lucide-react';
import { useStudentAchievements, StudentAchievement } from '@/hooks/learn/useStudentAchievements';
import { useDownloadCertificate } from '@/hooks/learn/useCertificates';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

const iconMap = {
  award: Award,
  trophy: Trophy,
  star: Star,
  flame: Flame,
  book: BookOpen
};

const AchievementCard: React.FC<{ achievement: StudentAchievement }> = ({ achievement }) => {
  const Icon = iconMap[achievement.icon] || Award;
  const downloadCertificate = useDownloadCertificate();
  
  const handleDownload = () => {
    if (achievement.type === 'certificate' && achievement.metadata?.courseId) {
      // Note: We'd need the certificate ID here - this is a simplified version
      // In real implementation, pass certificate ID through metadata
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <span className="text-sm text-muted-foreground">
            {format(new Date(achievement.earnedAt), 'MMM d, yyyy')}
          </span>
        </div>
        <CardTitle className="mt-3">{achievement.title}</CardTitle>
        <CardDescription>{achievement.description}</CardDescription>
      </CardHeader>
      {achievement.type === 'certificate' && achievement.metadata?.certificateNumber && (
        <CardContent className="pt-0">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <span>Certificate #{achievement.metadata.certificateNumber}</span>
          </div>
          <Button variant="outline" size="sm" className="w-full gap-2">
            <ExternalLink className="h-4 w-4" />
            View Certificate
          </Button>
        </CardContent>
      )}
    </Card>
  );
};

const StudentAchievementsPage: React.FC = () => {
  const { data, isLoading, error } = useStudentAchievements();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">Failed to load achievements. Please try again.</p>
      </div>
    );
  }

  const { achievements, stats } = data || { achievements: [], stats: { totalCertificates: 0, coursesCompleted: 0, lessonsCompleted: 0, currentStreak: 0 } };

  return (
    <>
      <Helmet>
        <title>My Achievements | Recraft LMS</title>
      </Helmet>

      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Achievements</h1>
          <p className="text-muted-foreground">
            Track your learning milestones and earned certificates
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Certificates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCertificates}</div>
              <Award className="h-4 w-4 text-primary mt-1" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Courses Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.coursesCompleted}</div>
              <Trophy className="h-4 w-4 text-yellow-500 mt-1" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Lessons Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.lessonsCompleted}</div>
              <BookOpen className="h-4 w-4 text-muted-foreground mt-1" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Learning Streak</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.currentStreak} days</div>
              <Flame className="h-4 w-4 text-orange-500 mt-1" />
            </CardContent>
          </Card>
        </div>

        {/* Achievements Grid */}
        {achievements.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {achievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} />
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <CardContent className="pt-4 flex flex-col items-center">
              <Trophy className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No achievements yet</h3>
              <p className="text-muted-foreground mb-4">
                Complete courses and earn certificates to unlock achievements
              </p>
              <Button asChild>
                <Link to="/courses">Browse Courses</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
};

export default StudentAchievementsPage;
