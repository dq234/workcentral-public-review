import { useQuery } from '@tanstack/react-query';
import { useHubContext } from '@/contexts/HubContextProvider';
import { useHubOperations } from '@/hooks/useHubOperations';
import { generateAllInsights, GeneratedInsight } from '@/lib/hub-ops/insightsEngine';
import { format, subDays } from 'date-fns';

/**
 * Hook that runs the rule-based insights engine on hub operations data.
 * Returns computed insights without persisting — UI-first approach.
 */
export const useHubInsights = () => {
  const { selectedHubId, selectedHub, locations } = useHubContext();
  const { getLogsHistory, getAnomalies } = useHubOperations();

  const today = format(new Date(), 'yyyy-MM-dd');
  const twoWeeksAgo = format(subDays(new Date(), 14), 'yyyy-MM-dd');
  const threeWeeksAgo = format(subDays(new Date(), 21), 'yyyy-MM-dd');

  const hubId = selectedHubId && selectedHubId !== 'all' ? selectedHubId : undefined;

  const { data: recentLogs, isLoading: logsLoading } = getLogsHistory(hubId, twoWeeksAgo, today);
  const { data: prevWeekLogs } = getLogsHistory(hubId, threeWeeksAgo, format(subDays(new Date(), 14), 'yyyy-MM-dd'));
  const { data: anomalies, isLoading: anomaliesLoading } = getAnomalies(hubId, false);

  const isLoading = logsLoading || anomaliesLoading;

  const insights = useQuery({
    queryKey: ['hub-ops-insights', selectedHubId, recentLogs?.length, anomalies?.length],
    queryFn: () => {
      const hubName = selectedHub?.name || 'Hub';
      return generateAllInsights(
        recentLogs || [],
        anomalies || [],
        hubName,
        prevWeekLogs || undefined
      );
    },
    enabled: !isLoading && (recentLogs !== undefined || anomalies !== undefined),
  });

  return {
    insights: insights.data || [],
    isLoading: isLoading || insights.isLoading,
    hubName: selectedHub?.name || 'Hub',
  };
};
