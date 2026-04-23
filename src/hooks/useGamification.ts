import { useState, useEffect } from 'react';
import { useOptimizedMemo } from './useOptimizedPerformance';

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  criteria: {
    type: 'completion' | 'streak' | 'score' | 'participation';
    threshold: number;
  };
  unlockedAt?: Date;
}

interface Achievement {
  id: string;
  userId: string;
  badgeId: string;
  earnedAt: Date;
  progress: number;
  isUnlocked: boolean;
}

interface LeaderboardEntry {
  userId: string;
  username: string;
  avatar?: string;
  points: number;
  rank: number;
  badges: Badge[];
  streak: number;
}

interface UserStats {
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  completedCourses: number;
  totalLearningTime: number;
  averageScore: number;
  rank: number;
}

export const useGamification = (userId?: string) => {
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [availableBadges, setAvailableBadges] = useState<Badge[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const badges = useOptimizedMemo(
    () => [
      {
        id: 'first-course',
        name: 'First Steps',
        description: 'Complete your first course',
        icon: '🎯',
        rarity: 'common' as const,
        criteria: { type: 'completion' as const, threshold: 1 }
      },
      {
        id: 'streak-master',
        name: 'Streak Master',
        description: 'Maintain a 7-day learning streak',
        icon: '🔥',
        rarity: 'rare' as const,
        criteria: { type: 'streak' as const, threshold: 7 }
      },
      {
        id: 'perfectionist',
        name: 'Perfectionist',
        description: 'Score 100% on 5 assessments',
        icon: '⭐',
        rarity: 'epic' as const,
        criteria: { type: 'score' as const, threshold: 100 }
      },
      {
        id: 'knowledge-seeker',
        name: 'Knowledge Seeker',
        description: 'Complete 10 courses',
        icon: '🏆',
        rarity: 'legendary' as const,
        criteria: { type: 'completion' as const, threshold: 10 }
      }
    ],
    [],
    'gamification-badges'
  );

  const awardPoints = async (action: 'lesson_complete' | 'quiz_pass' | 'course_complete', points: number) => {
    if (!userId) return;
    
    setUserStats(prev => prev ? {
      ...prev,
      totalPoints: prev.totalPoints + points
    } : null);

    checkAchievements();
  };

  const updateStreak = async (hasActivity: boolean) => {
    if (!userId) return;

    setUserStats(prev => {
      if (!prev) return null;
      
      if (hasActivity) {
        const newStreak = prev.currentStreak + 1;
        return {
          ...prev,
          currentStreak: newStreak,
          longestStreak: Math.max(prev.longestStreak, newStreak)
        };
      } else {
        return {
          ...prev,
          currentStreak: 0
        };
      }
    });
  };

  const checkAchievements = async () => {
    if (!userStats) return;

    badges.forEach(badge => {
      const hasAchievement = achievements.some(a => a.badgeId === badge.id && a.isUnlocked);
      if (hasAchievement) return;

      let qualifies = false;
      switch (badge.criteria.type) {
        case 'completion':
          qualifies = userStats.completedCourses >= badge.criteria.threshold;
          break;
        case 'streak':
          qualifies = userStats.currentStreak >= badge.criteria.threshold;
          break;
        case 'score':
          qualifies = userStats.averageScore >= badge.criteria.threshold;
          break;
      }

      if (qualifies) {
        unlockAchievement(badge.id);
      }
    });
  };

  const unlockAchievement = async (badgeId: string) => {
    const newAchievement: Achievement = {
      id: `achievement-${crypto.randomUUID()}`,
      userId: userId!,
      badgeId,
      earnedAt: new Date(),
      progress: 100,
      isUnlocked: true
    };

    setAchievements(prev => [...prev, newAchievement]);
    
    const badge = badges.find(b => b.id === badgeId);
    if (badge) {
      console.log(`🎉 Achievement unlocked: ${badge.name}!`);
    }
  };

  const fetchLeaderboard = async (timeframe: 'week' | 'month' | 'all' = 'week') => {
    setIsLoading(true);
    try {
      // No gamification tables yet — return empty leaderboard
      setLeaderboard([]);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getProgressToNextBadge = (badgeId: string) => {
    const badge = badges.find(b => b.id === badgeId);
    if (!badge || !userStats) return 0;

    switch (badge.criteria.type) {
      case 'completion':
        return Math.min((userStats.completedCourses / badge.criteria.threshold) * 100, 100);
      case 'streak':
        return Math.min((userStats.currentStreak / badge.criteria.threshold) * 100, 100);
      case 'score':
        return Math.min((userStats.averageScore / badge.criteria.threshold) * 100, 100);
      default:
        return 0;
    }
  };

  useEffect(() => {
    if (userId) {
      // Initialize with zeroed stats — will be populated from DB when tables exist
      setUserStats({
        totalPoints: 0,
        currentStreak: 0,
        longestStreak: 0,
        completedCourses: 0,
        totalLearningTime: 0,
        averageScore: 0,
        rank: 0
      });
      
      setAvailableBadges(badges);
      fetchLeaderboard();
    }
  }, [userId, badges]);

  return {
    userStats,
    achievements,
    availableBadges,
    leaderboard,
    isLoading,
    awardPoints,
    updateStreak,
    unlockAchievement,
    fetchLeaderboard,
    getProgressToNextBadge
  };
};
