
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, Loader2, BarChart3, TrendingUp } from 'lucide-react';
import { useNaturalLanguageQuery } from '@/hooks/useNaturalLanguageQuery';

interface NaturalLanguageQueryProps {
  workspaceId?: string;
}

const NaturalLanguageQuery: React.FC<NaturalLanguageQueryProps> = ({ workspaceId }) => {
  const [query, setQuery] = useState('');
  const { results, isLoading, submitQuery, queryHistory } = useNaturalLanguageQuery(workspaceId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      await submitQuery(query);
      setQuery('');
    }
  };

  const quickQueries = [
    "What's my revenue trend for the last 6 months?",
    "Which services are performing best?",
    "Show me customer satisfaction scores",
    "How many new customers did I get this month?",
    "What's my churn rate?",
    "Compare this quarter vs last quarter"
  ];

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-blue-600" />
          <CardTitle>Natural Language Analytics</CardTitle>
        </div>
        <CardDescription>
          Ask questions about your business data in plain English
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a question about your business data..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button type="submit" disabled={isLoading || !query.trim()}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>

        {/* Quick Query Suggestions */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">Quick queries:</p>
          <div className="flex flex-wrap gap-2">
            {quickQueries.map((quickQuery, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => setQuery(quickQuery)}
                className="text-xs"
                disabled={isLoading}
              >
                {quickQuery}
              </Button>
            ))}
          </div>
        </div>

        {/* Results */}
        {results && (
          <div className="space-y-3">
            <h4 className="font-medium">Results:</h4>
            <Card className="p-4 bg-blue-50 border-blue-200">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  {results.type === 'chart' ? <BarChart3 className="h-4 w-4 text-blue-600" /> : <TrendingUp className="h-4 w-4 text-blue-600" />}
                </div>
                <div className="flex-1">
                  <h5 className="font-medium mb-2">{results.title}</h5>
                  <p className="text-sm text-gray-600 mb-3">{results.description}</p>
                  
                  {results.data && (
                    <div className="space-y-2">
                      {results.data.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                          <span className="text-sm">{item.label}</span>
                          <Badge variant="secondary">{item.value}</Badge>
                        </div>
                      ))}
                    </div>
                  )}

                  {results.insights && results.insights.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-blue-200">
                      <p className="text-xs font-medium text-blue-700 mb-1">Key Insights:</p>
                      <ul className="text-xs text-blue-600 space-y-1">
                        {results.insights.map((insight, i) => (
                          <li key={i} className="flex items-start gap-1">
                            <span className="text-blue-500">•</span>
                            {insight}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Query History */}
        {queryHistory.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Recent queries:</p>
            <div className="space-y-1">
              {queryHistory.slice(0, 5).map((historyItem, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                  <span className="text-gray-600">{historyItem.query}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuery(historyItem.query)}
                    className="text-xs"
                  >
                    Rerun
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NaturalLanguageQuery;
