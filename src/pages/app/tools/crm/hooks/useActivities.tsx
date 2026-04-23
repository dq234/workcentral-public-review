
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { fetchContactActivities, addActivity, updateActivity, deleteActivity, completeActivity } from '../api/activitiesApi';
import { ContactActivity } from '../types';

export const useActivities = (contactId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Fetch activities
  const { 
    data: activities = [], 
    isLoading, 
    error 
  } = useQuery({
    queryKey: ['contactActivities', contactId],
    queryFn: async () => {
      if (!user) return [];
      return fetchContactActivities(user.id, contactId);
    },
    enabled: !!user
  });
  
  // Add activity mutation
  const addActivityMutation = useMutation({
    mutationFn: (newActivity: Omit<ContactActivity, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
      if (!user) throw new Error('User not authenticated');
      return addActivity(user.id, newActivity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contactActivities'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] }); // Update last_contacted
    }
  });
  
  // Update activity mutation
  const updateActivityMutation = useMutation({
    mutationFn: ({ id, ...activity }: Partial<ContactActivity> & { id: string }) => {
      return updateActivity(id, activity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contactActivities'] });
    }
  });
  
  // Complete activity mutation
  const completeActivityMutation = useMutation({
    mutationFn: (activityId: string) => {
      return completeActivity(activityId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contactActivities'] });
    }
  });
  
  // Delete activity mutation
  const deleteActivityMutation = useMutation({
    mutationFn: (activityId: string) => {
      return deleteActivity(activityId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contactActivities'] });
    }
  });
  
  return {
    activities,
    isLoading,
    error,
    addActivityMutation,
    updateActivityMutation,
    completeActivityMutation,
    deleteActivityMutation
  };
};
