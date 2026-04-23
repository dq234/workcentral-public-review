import { useState, useEffect } from 'react';

export function useProjectManagement() {
  const [overview, setOverview] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [timeTracking, setTimeTracking] = useState([]);
  const [activeTimer, setActiveTimer] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Mock data for now
    setOverview({
      totalProjects: 24,
      activeTasks: 156,
      completedTasks: 892,
      timeSpent: 1240
    });
    setProjects([]);
    setTasks([]);
    setTimeTracking([]);
    setActiveTimer(null);
  }, []);

  const useProjects = () => ({
    data: projects,
    isLoading,
    error
  });

  const useProjectTasks = () => ({
    data: tasks,
    isLoading,
    error
  });

  const useProjectMilestones = () => ({
    data: [],
    isLoading,
    error
  });

  const useActiveTimer = () => ({
    data: activeTimer,
    isLoading,
    error
  });

  const useProjectAnalytics = () => ({
    data: overview,
    isLoading,
    error
  });

  const useProjectActivities = () => ({
    data: [],
    isLoading,
    error
  });

  return {
    useProjects,
    useProjectTasks,
    useProjectMilestones,
    useActiveTimer,
    useProjectAnalytics,
    useProjectActivities,
    activeTimer,
    overview,
    projects,
    tasks,
    timeTracking,
    isLoading,
    error,
    refresh: () => {}
  };
}