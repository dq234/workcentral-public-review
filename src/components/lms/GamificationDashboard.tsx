import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Trophy, 
  Target, 
  Flame, 
  Star, 
  Award, 
  TrendingUp,
  Medal,
  Crown,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGamification } from '@/hooks/useGamification';

interface GamificationDashboardProps {
  userId: string;
  courseId?: string;
}

export const GamificationDashboard: React.FC<GamificationDashboardProps> = ({
  userId,
  courseId
}) => {
  const {
    userStats,
    achievements,
    availableBadges,
    leaderboard,
    isLoading,
    getProgressToNextBadge
  } = useGamification(userId);

  if (isLoading || !userStats) {
    return <div>Loading gamification data...</div>;
  }

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'rare': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'epic': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'legendary': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'common': return <Star className="h-4 w-4" />;
      case 'rare': return <Award className="h-4 w-4" />;
      case 'epic': return <Medal className="h-4 w-4" />;
      case 'legendary': return <Crown className="h-4 w-4" />;
      default: return <Star className="h-4 w-4" />;
    }
  };

  const unlockedBadges = availableBadges.filter(badge => 
    achievements.some(achievement => achievement.badgeId === badge.id && achievement.isUnlocked)
  );

  const nextBadges = availableBadges.filter(badge => 
    !achievements.some(achievement => achievement.badgeId === badge.id && achievement.isUnlocked)
  ).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Points</p>
                <p className="text-2xl font-bold text-primary">{userStats.totalPoints.toLocaleString()}</p>
              </div>
              <Trophy className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Streak</p>
                <p className="text-2xl font-bold text-orange-500">{userStats.currentStreak}</p>
              </div>
              <Flame className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Leaderboard Rank</p>
                <p className="text-2xl font-bold text-green-500">#{userStats.rank}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Badges Earned</p>
                <p className="text-2xl font-bold text-purple-500">{unlockedBadges.length}</p>
              </div>
              <Award className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="achievements" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
        </TabsList>

        <TabsContent value="achievements" className="space-y-4">
          {/* Unlocked Badges */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Earned Badges ({unlockedBadges.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {unlockedBadges.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No badges earned yet. Keep learning to unlock your first badge!
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {unlockedBadges.map(badge => (
                    <div
                      key={badge.id}
                      className={cn(
                        "p-4 rounded-lg border-2",
                        getRarityColor(badge.rarity)
                      )}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className="text-2xl">{badge.icon}</div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{badge.name}</h3>
                          <Badge className={getRarityColor(badge.rarity)}>
                            {getRarityIcon(badge.rarity)}
                            <span className="ml-1">{badge.rarity}</span>
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm">{badge.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Next Badges to Unlock */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Next Goals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {nextBadges.map(badge => {
                  const progress = getProgressToNextBadge(badge.id);
                  return (
                    <div key={badge.id} className="p-4 border rounded-lg opacity-75">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="text-2xl grayscale">{badge.icon}</div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{badge.name}</h3>
                          <p className="text-sm text-muted-foreground">{badge.description}</p>
                          <Badge variant="outline" className="mt-1">
                            {getRarityIcon(badge.rarity)}
                            <span className="ml-1">{badge.rarity}</span>
                          </Badge>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Leaderboard</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leaderboard.map((entry, index) => (
                  <div
                    key={entry.userId}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-lg",
                      index < 3 && "border-2",
                      index === 0 && "border-yellow-300 bg-yellow-50",
                      index === 1 && "border-gray-300 bg-gray-50",
                      index === 2 && "border-orange-300 bg-orange-50",
                      index >= 3 && "border border-muted"
                    )}
                  >
                    <div className="flex items-center justify-center w-8 h-8">
                      {index === 0 && <Crown className="h-6 w-6 text-yellow-600" />}
                      {index === 1 && <Medal className="h-6 w-6 text-gray-600" />}
                      {index === 2 && <Medal className="h-6 w-6 text-orange-600" />}
                      {index >= 3 && (
                        <span className="font-bold text-muted-foreground">#{entry.rank}</span>
                      )}
                    </div>

                    <Avatar>
                      <AvatarImage src={entry.avatar} />
                      <AvatarFallback>
                        {entry.username.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1">
                      <h3 className="font-semibold">{entry.username}</h3>
                      <p className="text-sm text-muted-foreground">
                        {entry.points.toLocaleString()} points
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-orange-500">
                        <Flame className="h-4 w-4" />
                        <span className="text-sm font-medium">{entry.streak}</span>
                      </div>
                      <div className="flex -space-x-1">
                        {entry.badges.slice(0, 3).map(badge => (
                          <div
                            key={badge.id}
                            className="w-6 h-6 rounded-full border-2 border-background bg-muted flex items-center justify-center text-xs"
                            title={badge.name}
                          >
                            {badge.icon}
                          </div>
                        ))}
                        {entry.badges.length > 3 && (
                          <div className="w-6 h-6 rounded-full border-2 border-background bg-muted flex items-center justify-center text-xs">
                            +{entry.badges.length - 3}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Learning Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Courses Completed</span>
                  <span className="font-semibold">{userStats.completedCourses}</span>
                </div>
                <div className="flex justify-between">
                  <span>Average Score</span>
                  <span className="font-semibold">{userStats.averageScore}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Learning Time</span>
                  <span className="font-semibold">
                    {Math.round(userStats.totalLearningTime / 3600)}h
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Longest Streak</span>
                  <span className="font-semibold">{userStats.longestStreak} days</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Goals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span>Complete 3 Lessons</span>
                    <span>2/3</span>
                  </div>
                  <Progress value={67} />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span>Study 5 Hours</span>
                    <span>3.5/5</span>
                  </div>
                  <Progress value={70} />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span>Maintain Streak</span>
                    <span>5/7 days</span>
                  </div>
                  <Progress value={71} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};