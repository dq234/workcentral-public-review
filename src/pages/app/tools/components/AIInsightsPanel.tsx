
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, X, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface AIInsight {
  id: string;
  tool: string;
  insight: string;
  severity: 'info' | 'warning' | 'success';
  date: Date;
}

interface AIInsightsPanelProps {
  insights: AIInsight[];
  onDismiss: (id: string) => void;
  onRefresh: () => void;
  isLoading?: boolean;
  className?: string;
}

const AIInsightsPanel: React.FC<AIInsightsPanelProps> = ({ 
  insights, 
  onDismiss, 
  onRefresh, 
  isLoading = false,
  className = '' 
}) => {
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'info':
        return <Info className="h-5 w-5 text-blue-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'info':
        return 'bg-blue-50 border-blue-200';
      case 'warning':
        return 'bg-amber-50 border-amber-200';
      case 'success':
        return 'bg-green-50 border-green-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className={`border-blue-200 ${className}`}>
      <CardHeader className="bg-blue-50 border-b p-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-blue-700" />
          <CardTitle className="text-base text-blue-800">AI Insights</CardTitle>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={onRefresh}
          disabled={isLoading}
        >
          <span className="sr-only">Refresh insights</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
          >
            <path d="M21 12a9 9 0 0 1-9 9c-4.97 0-9-4.03-9-9s4.03-9 9-9h6" />
            <path d="M17 7 21 3 17 8" />
          </svg>
        </Button>
      </CardHeader>
      <CardContent className="p-0 max-h-[500px] overflow-auto">
        {insights.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            <Bot className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
            <p>No insights available yet.</p>
            <p className="text-sm mt-1">Check back later or generate new insights.</p>
          </div>
        ) : (
          <div className="divide-y">
            {insights.map((insight) => (
              <div key={insight.id} className={`p-4 relative ${getSeverityColor(insight.severity)}`}>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {getSeverityIcon(insight.severity)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-sm">{insight.tool} Insight</h4>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 hover:bg-transparent p-0 absolute top-2 right-2"
                        onClick={() => onDismiss(insight.id)}
                      >
                        <X className="h-3 w-3" />
                        <span className="sr-only">Dismiss</span>
                      </Button>
                    </div>
                    <p className="text-sm mb-2">{insight.insight}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(insight.date)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AIInsightsPanel;
