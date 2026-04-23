
import { useQuery } from '@tanstack/react-query';
import { widgetService } from '../services/widgetService';

export const useWidgetQueries = () => {
  const {
    data: widgets = [],
    isLoading: isLoadingWidgets,
    error: widgetsError
  } = useQuery({
    queryKey: ['dashboard-widgets'],
    queryFn: widgetService.fetchUserWidgets,
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    widgets,
    isLoadingWidgets,
    widgetsError
  };
};
