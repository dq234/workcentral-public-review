
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot } from 'lucide-react';
import useToolsAI from '../hooks/useToolsAI';
import AIActionButtons from './ai-integration/AIActionButtons';
import AIProcessingIndicator from './ai-integration/AIProcessingIndicator';
import AIInsightsPanel from './ai-integration/AIInsightsPanel';
import AIAlertNotification from './ai-integration/AIAlertNotification';

interface AIToolsIntegrationProps {
  toolContext?: string;
  showExtendedPanel?: boolean;
}

const AIToolsIntegration: React.FC<AIToolsIntegrationProps> = ({ 
  toolContext,
  showExtendedPanel = false
}) => {
  const { aiState, toggleAIPanel, generateAIInsight, dismissInsight } = useToolsAI();
  
  return (
    <div className="space-y-4">
      {showExtendedPanel && (
        <Card className="bg-gradient-to-r from-blue-50/80 to-indigo-50/80 border-blue-100">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Bot className="h-5 w-5 text-blue-500" />
              AI Tools Assistant
            </CardTitle>
            <CardDescription>
              Get personalized AI-powered insights for optimizing your business tools
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              <AIActionButtons 
                onGenerateInsight={() => generateAIInsight(toolContext)}
                onTogglePanel={toggleAIPanel}
                isPanelOpen={aiState.isAIPanelOpen}
              />
              
              <AIProcessingIndicator isProcessing={aiState.isAIProcessing} />
              
              <AIInsightsPanel 
                insights={aiState.aiInsights}
                onDismiss={dismissInsight}
                onViewAll={toggleAIPanel}
              />
            </div>
          </CardContent>
        </Card>
      )}
      
      {!showExtendedPanel && (
        <AIAlertNotification 
          insightCount={aiState.aiInsights.length}
          onViewInsights={toggleAIPanel}
        />
      )}
    </div>
  );
};

export default AIToolsIntegration;
