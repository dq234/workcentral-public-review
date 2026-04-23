import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface PersonalGoal {
  id: string;
  title: string;
  description?: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'paused';
  progress: number;
  target_value?: number;
  current_value?: number;
  due_date: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  created_at: string;
  updated_at: string;
}

export const usePersonalGoals = () => {
  const { user } = useAuth();
  const [goals, setGoals] = useState<PersonalGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch real goals from database

  const fetchGoals = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      
      const { data, error } = await supabase
        .from('personal_goals')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Map database fields to interface
      const mappedGoals: PersonalGoal[] = (data || []).map(item => ({
        id: item.id,
        title: item.title,
        description: item.description,
        status: item.status as 'not_started' | 'in_progress' | 'completed' | 'paused',
        progress: item.current_value || 0,
        target_value: item.target_value,
        current_value: item.current_value,
        due_date: item.deadline,
        category: item.category,
        priority: item.priority as 'low' | 'medium' | 'high',
        created_at: item.created_at,
        updated_at: item.updated_at
      }));
      
      setGoals(mappedGoals);
    } catch (err) {
      console.error('Error fetching personal goals:', err);
      setError('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  const addGoal = async (goalData: Partial<PersonalGoal>) => {
    if (!user) return { success: false, error: 'User not authenticated' };

    try {
      const { data, error } = await supabase
        .from('personal_goals')
        .insert({
          user_id: user.id,
          title: goalData.title || '',
          description: goalData.description,
          status: 'not_started',
          target_value: goalData.target_value,
          current_value: 0,
          deadline: goalData.due_date || new Date().toISOString(),
          category: goalData.category || 'general',
          priority: goalData.priority || 'medium'
        })
        .select()
        .single();

      if (error) throw error;
      
      // Map database response to interface
      const mappedGoal: PersonalGoal = {
        id: data.id,
        title: data.title,
        description: data.description,
        status: data.status as 'not_started' | 'in_progress' | 'completed' | 'paused',
        progress: data.current_value || 0,
        target_value: data.target_value,
        current_value: data.current_value,
        due_date: data.deadline,
        category: data.category,
        priority: data.priority as 'low' | 'medium' | 'high',
        created_at: data.created_at,
        updated_at: data.updated_at
      };
      
      setGoals(prev => [mappedGoal, ...prev]);
      return { success: true };
    } catch (err) {
      console.error('Error adding goal:', err);
      return { success: false, error: 'Failed to add goal' };
    }
  };

  const updateGoal = async (goalId: string, updates: Partial<PersonalGoal>) => {
    if (!user) return { success: false, error: 'User not authenticated' };

    try {
      const { data, error } = await supabase
        .from('personal_goals')
        .update(updates)
        .eq('id', goalId)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;

      // Map database response to interface
      const mappedGoal: PersonalGoal = {
        id: data.id,
        title: data.title,
        description: data.description,
        status: data.status as 'not_started' | 'in_progress' | 'completed' | 'paused',
        progress: data.current_value || 0,
        target_value: data.target_value,
        current_value: data.current_value,
        due_date: data.deadline,
        category: data.category,
        priority: data.priority as 'low' | 'medium' | 'high',
        created_at: data.created_at,
        updated_at: data.updated_at
      };

      setGoals(prev => 
        prev.map(goal => 
          goal.id === goalId ? mappedGoal : goal
        )
      );
      return { success: true };
    } catch (err) {
      console.error('Error updating goal:', err);
      return { success: false, error: 'Failed to update goal' };
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [user]);

  return {
    goals,
    loading,
    error,
    addGoal,
    updateGoal,
    refetch: fetchGoals
  };
};