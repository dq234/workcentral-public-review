
import { useState, useCallback } from 'react';
import { toast } from 'sonner';

interface AIInsight {
  id: string;
  tool: string;
  insight: string;
  severity: 'info' | 'warning' | 'success';
  timestamp: string;
}

interface AIState {
  isAIPanelOpen: boolean;
  isAIProcessing: boolean;
  aiInsights: AIInsight[];
}

const useToolsAI = () => {
  const [aiState, setAIState] = useState<AIState>({
    isAIPanelOpen: false,
    isAIProcessing: false,
    aiInsights: []
  });

  const toggleAIPanel = useCallback(() => {
    setAIState(prev => ({
      ...prev,
      isAIPanelOpen: !prev.isAIPanelOpen
    }));
  }, []);

  const dismissInsight = useCallback((insightId: string) => {
    setAIState(prev => ({
      ...prev,
      aiInsights: prev.aiInsights.filter(insight => insight.id !== insightId)
    }));
  }, []);

  const generateAIInsight = useCallback((toolContext?: string) => {
    // Start processing
    setAIState(prev => ({ ...prev, isAIProcessing: true }));
    
    // Simulate AI processing
    setTimeout(() => {
      const possibleInsights = [
        {
          tool: toolContext || 'Analytics',
          insight: 'Usage patterns show peak activity on Tuesdays and Wednesdays. Consider scheduling major updates outside these timeframes.',
          severity: 'info' as const,
        },
        {
          tool: toolContext || 'CRM',
          insight: 'Customer engagement has increased by 23% since integrating with the email marketing tool.',
          severity: 'success' as const,
        },
        {
          tool: toolContext || 'Project Management',
          insight: 'Three tasks are approaching their deadlines with no progress updates. Consider following up with assigned team members.',
          severity: 'warning' as const,
        },
        {
          tool: toolContext || 'Digital Tools',
          insight: 'You haven\'t utilized the reporting feature. Enabling weekly reports could provide valuable business insights.',
          severity: 'info' as const,
        }
      ];
      
      // Select a random insight
      const randomInsight = possibleInsights[Math.floor(Math.random() * possibleInsights.length)];
      
      // Add the insight to the state
      setAIState(prev => ({
        ...prev,
        isAIProcessing: false,
        aiInsights: [
          {
            id: `insight-${Date.now()}`,
            ...randomInsight,
            timestamp: new Date().toISOString()
          },
          ...prev.aiInsights
        ]
      }));
      
      // Show a toast notification
      toast.success('New AI insight generated', {
        description: `${randomInsight.tool}: ${randomInsight.insight.substring(0, 50)}...`,
      });
    }, 1500);
  }, []);

  return {
    aiState,
    toggleAIPanel,
    dismissInsight,
    generateAIInsight
  };
};

export default useToolsAI;
