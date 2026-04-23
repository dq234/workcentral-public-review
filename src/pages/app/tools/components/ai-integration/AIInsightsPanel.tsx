
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from "@/components/ui/button";
import AIInsight from './AIInsight';

interface AIInsight {
  id: string;
  tool: string;
  insight: string;
  severity: 'info' | 'warning' | 'success';
}

interface AIInsightsPanelProps {
  insights: AIInsight[];
  onDismiss: (id: string) => void;
  onViewAll: () => void;
}

const AIInsightsPanel: React.FC<AIInsightsPanelProps> = ({ 
  insights, 
  onDismiss,
  onViewAll 
}) => {
  if (insights.length === 0) return null;
  
  return (
    <div className="mt-2">
      <h4 className="text-sm font-medium text-blue-800 mb-2">Recent AI Insights:</h4>
      <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
        {insights.slice(0, 3).map(insight => (
          <AIInsight 
            key={insight.id}
            id={insight.id}
            tool={insight.tool}
            insight={insight.insight}
            severity={insight.severity}
            onDismiss={onDismiss}
          />
        ))}
        
        {insights.length > 3 && (
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs w-full mt-1"
            onClick={onViewAll}
          >
            View all insights
            <ArrowRight className="h-3 w-3 ml-1" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default AIInsightsPanel;
