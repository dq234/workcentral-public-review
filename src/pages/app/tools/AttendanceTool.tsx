
import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import AIToolsAssistant from './components/AIToolsAssistant';
import AIInsightsPanel from './components/AIInsightsPanel';
import useToolsAI from './hooks/useToolsAI';
import { Button } from '@/components/ui/button';
import { Bot } from 'lucide-react';
import AttendanceDashboard from './attendance/components/AttendanceDashboard';

const AttendanceTool: React.FC = () => {
  const [showAIChat, setShowAIChat] = React.useState(false);
  const { aiState, generateAIInsight, dismissInsight } = useToolsAI();
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Attendance Management</h1>
          <p className="text-muted-foreground">Track employee attendance and working hours</p>
        </div>
        <Button 
          variant="outline" 
          className="gap-2"
          onClick={() => setShowAIChat(!showAIChat)}
        >
          <Bot className="h-4 w-4" />
          {showAIChat ? 'Hide AI Assistant' : 'AI Assistant'}
        </Button>
      </div>
      
      <div className="flex gap-6">
        <div className={`${showAIChat ? 'w-2/3' : 'w-full'}`}>
          <AttendanceDashboard />
          
          <div className="mt-8">
            <h3 className="text-lg font-medium mb-4">AI-Powered Insights</h3>
            <AIInsightsPanel 
              insights={aiState.aiInsights.filter(insight => insight.tool === 'Attendance')}
              onDismiss={dismissInsight}
              onRefresh={() => generateAIInsight('Attendance')}
              isLoading={aiState.isAIProcessing}
            />
          </div>
        </div>
        
        {showAIChat && (
          <div className="w-1/3">
            <AIToolsAssistant toolContext="Attendance" />
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceTool;
