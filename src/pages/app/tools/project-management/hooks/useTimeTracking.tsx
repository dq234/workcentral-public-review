import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { 
  startTimer, 
  stopActiveTimer, 
  getActiveTimer, 
  fetchTaskTimeEntries,
  fetchProjectTimeEntries,
  updateTimeEntry,
  deleteTimeEntry,
  getProjectTimeSummary,
  getTaskLoggedHours
} from "../api/timeTrackingApi";
import { TimeEntry, TimeTrackingSummary } from "../types";
import { useToast } from "@/hooks/use-toast";

export const useTimeTracking = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Get active timer
  const {
    data: activeTimer,
    isLoading: isLoadingActiveTimer,
    error: activeTimerError
  } = useQuery({
    queryKey: ['active-timer'],
    queryFn: getActiveTimer,
    refetchInterval: 1000, // Refresh every second to show live timer
  });

  // Start timer mutation
  const startTimerMutation = useMutation({
    mutationFn: ({ taskId, projectId, description }: { taskId: string; projectId: string; description?: string }) =>
      startTimer(taskId, projectId, description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['active-timer'] });
      queryClient.invalidateQueries({ queryKey: ['time-entries'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({
        title: "Timer Started",
        description: "Time tracking has begun for this task.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error Starting Timer",
        description: "Failed to start the timer. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Stop timer mutation
  const stopTimerMutation = useMutation({
    mutationFn: stopActiveTimer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['active-timer'] });
      queryClient.invalidateQueries({ queryKey: ['time-entries'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({
        title: "Timer Stopped",
        description: "Time entry has been recorded.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error Stopping Timer",
        description: "Failed to stop the timer. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update time entry mutation
  const updateTimeEntryMutation = useMutation({
    mutationFn: ({ entryId, updates }: { entryId: string; updates: Partial<TimeEntry> }) =>
      updateTimeEntry(entryId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['time-entries'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({
        title: "Time Entry Updated",
        description: "The time entry has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error Updating Entry",
        description: "Failed to update the time entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete time entry mutation
  const deleteTimeEntryMutation = useMutation({
    mutationFn: deleteTimeEntry,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['time-entries'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({
        title: "Time Entry Deleted",
        description: "The time entry has been removed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error Deleting Entry",
        description: "Failed to delete the time entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  return {
    activeTimer,
    isLoadingActiveTimer,
    activeTimerError,
    startTimer: startTimerMutation.mutate,
    stopTimer: stopTimerMutation.mutate,
    updateTimeEntry: updateTimeEntryMutation.mutate,
    deleteTimeEntry: deleteTimeEntryMutation.mutate,
    isStarting: startTimerMutation.isPending,
    isStopping: stopTimerMutation.isPending,
    isUpdating: updateTimeEntryMutation.isPending,
    isDeleting: deleteTimeEntryMutation.isPending,
  };
};

export const useTaskTimeEntries = (taskId: string) => {
  return useQuery({
    queryKey: ['time-entries', taskId],
    queryFn: () => fetchTaskTimeEntries(taskId),
    enabled: !!taskId,
  });
};

export const useProjectTimeEntries = (projectId: string, startDate?: string, endDate?: string) => {
  return useQuery({
    queryKey: ['project-time-entries', projectId, startDate, endDate],
    queryFn: () => fetchProjectTimeEntries(projectId, startDate, endDate),
    enabled: !!projectId,
  });
};

export const useProjectTimeSummary = (projectId: string, startDate?: string, endDate?: string) => {
  return useQuery({
    queryKey: ['project-time-summary', projectId, startDate, endDate],
    queryFn: () => getProjectTimeSummary(projectId, startDate, endDate),
    enabled: !!projectId,
  });
};

export const useTaskLoggedHours = (taskId: string) => {
  return useQuery({
    queryKey: ['task-logged-hours', taskId],
    queryFn: () => getTaskLoggedHours(taskId),
    enabled: !!taskId,
    refetchInterval: 30000, // Refresh every 30 seconds
  });
};