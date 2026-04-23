import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface UsageMetrics {
  workspaces_accessed: number;
  hours_logged: number;
  tasks_completed: number;
  goals_achieved: number;
  productivity_score: number;
  current_period_usage: {
    start_date: string;
    end_date: string;
    percentage_used: number;
  };
  recommendations: string[];
}

export const useUsageInsights = () => {
  const { user } = useAuth();

  const fetchUsageMetrics = async (): Promise<UsageMetrics> => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      // Get current period (this month)
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      
      const endOfMonth = new Date();
      endOfMonth.setMonth(endOfMonth.getMonth() + 1);
      endOfMonth.setDate(0);
      endOfMonth.setHours(23, 59, 59, 999);

      // Fetch workspace access count
      const { data: workspaceData } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', user.id);

      const workspaces_accessed = workspaceData?.length || 0;

      // Fetch time entries for hours logged
      const { data: timeData } = await supabase
        .from('time_entries')
        .select('duration_minutes')
        .eq('user_id', user.id)
        .gte('created_at', startOfMonth.toISOString())
        .lte('created_at', endOfMonth.toISOString());

      const hours_logged = timeData?.reduce((total, entry) => total + (entry.duration_minutes || 0), 0) / 60 || 0;

      // Fetch completed goals
      const { data: goalsData } = await supabase
        .from('personal_goals')
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .gte('updated_at', startOfMonth.toISOString())
        .lte('updated_at', endOfMonth.toISOString());

      const goals_achieved = goalsData?.length || 0;

      // Calculate productivity score (0-100)
      const productivity_score = Math.min(100, Math.round(
        (workspaces_accessed * 10) + 
        (hours_logged * 2) + 
        (goals_achieved * 20)
      ));

      // Generate recommendations
      const recommendations: string[] = [];
      if (workspaces_accessed === 0) {
        recommendations.push('Join a workspace to start collaborating with your team');
      }
      if (hours_logged < 20) {
        recommendations.push('Consider tracking more time to improve productivity insights');
      }
      if (goals_achieved === 0) {
        recommendations.push('Set and complete personal goals to boost your productivity');
      }
      if (productivity_score < 50) {
        recommendations.push('Increase your activity to improve your productivity score');
      }

      return {
        workspaces_accessed,
        hours_logged: Math.round(hours_logged * 100) / 100,
        tasks_completed: 0, // Would need project_tasks table integration
        goals_achieved,
        productivity_score,
        current_period_usage: {
          start_date: startOfMonth.toISOString(),
          end_date: endOfMonth.toISOString(),
          percentage_used: Math.min(100, productivity_score)
        },
        recommendations
      };
    } catch (error) {
      console.error('Error fetching usage metrics:', error);
      throw error;
    }
  };

  return { fetchUsageMetrics };
};