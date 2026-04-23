
import { useState, useCallback } from 'react';
import { toast } from 'sonner';

interface AIToolsState {
  isAIEnabled: boolean;
  isAIPanelOpen: boolean;
  isAIProcessing: boolean;
  aiSuggestions: string[];
  aiInsights: AIInsight[];
}

interface AIInsight {
  id: string;
  tool: string;
  insight: string;
  severity: 'info' | 'warning' | 'success';
  date: Date;
}

export const useToolsAI = () => {
  const [aiState, setAIState] = useState<AIToolsState>({
    isAIEnabled: true,
    isAIPanelOpen: false,
    isAIProcessing: false,
    aiSuggestions: [
      "Try integrating CRM with Email for automated follow-ups",
      "Set up recurring tasks in Project Management",
      "Configure analytics alerts for unusual activity",
      "Optimize your workflow by connecting Sales and Accounting"
    ],
    aiInsights: [
      {
        id: '1',
        tool: 'CRM',
        insight: 'Your team is missing follow-up opportunities. Consider enabling the automated reminders feature.',
        severity: 'warning',
        date: new Date()
      },
      {
        id: '2',
        tool: 'Analytics',
        insight: 'User activity has increased by 23% this month. Your team is engaging well with the tools.',
        severity: 'success',
        date: new Date()
      },
      {
        id: '3',
        tool: 'Email',
        insight: 'Emails sent to the info@ address aren\'t being consistently answered within 24 hours.',
        severity: 'warning',
        date: new Date()
      }
    ]
  });

  const toggleAIPanel = useCallback(() => {
    setAIState(prev => ({
      ...prev,
      isAIPanelOpen: !prev.isAIPanelOpen
    }));
    
    if (!aiState.isAIPanelOpen) {
      toast.info("AI Assistant activated", {
        description: "Ask questions about your tools or get recommendations"
      });
    }
  }, [aiState.isAIPanelOpen]);

  const generateAIInsight = useCallback(async (toolContext?: string) => {
    setAIState(prev => ({
      ...prev,
      isAIProcessing: true
    }));
    
    // Simulate AI processing
    setTimeout(() => {
      const newInsight: AIInsight = {
        id: Date.now().toString(),
        tool: toolContext || ['CRM', 'Analytics', 'Project Management', 'Email'][Math.floor(Math.random() * 4)],
        insight: [
          "Based on usage patterns, consider scheduling team training for this tool on Mondays.",
          "Your team could save 5 hours weekly by using the automation features more extensively.",
          "This tool\'s ROI is 32% higher than industry average. Great work!",
          "Consider integrating this tool with your CRM for better workflow optimization."
        ][Math.floor(Math.random() * 4)],
        severity: ['info', 'warning', 'success'][Math.floor(Math.random() * 3)] as 'info' | 'warning' | 'success',
        date: new Date()
      };
      
      setAIState(prev => ({
        ...prev,
        isAIProcessing: false,
        aiInsights: [newInsight, ...prev.aiInsights]
      }));
      
      toast.success("New AI insight available", {
        description: "The AI has analyzed your usage patterns and generated a recommendation."
      });
    }, 2000);
  }, []);

  const dismissInsight = useCallback((insightId: string) => {
    setAIState(prev => ({
      ...prev,
      aiInsights: prev.aiInsights.filter(insight => insight.id !== insightId)
    }));
  }, []);

  return {
    aiState,
    toggleAIPanel,
    generateAIInsight,
    dismissInsight
  };
};

export default useToolsAI;
