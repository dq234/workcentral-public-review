import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Brain,
  Search,
  Zap,
  Clock,
  CheckCircle,
  AlertCircle,
  Lightbulb
} from 'lucide-react';

interface QuerySuggestion {
  id: string;
  text: string;
  category: 'time' | 'user' | 'behavior' | 'performance' | 'conversion';
  description: string;
}

interface QueryResult {
  id: string;
  query: string;
  filters: any[];
  resultCount: number;
  executionTime: number;
  status: 'success' | 'error' | 'processing';
  timestamp: string;
}

interface NaturalLanguageQueryProps {
  onQueryExecute?: (query: string, filters: any[]) => void;
}

const QUERY_SUGGESTIONS: QuerySuggestion[] = [
  {
    id: '1',
    text: 'Show me mobile users with high engagement this week',
    category: 'user',
    description: 'Filters for mobile device users with above-average session duration'
  },
  {
    id: '2',
    text: 'Find conversion events with value greater than $100',
    category: 'conversion',
    description: 'Displays high-value conversion events'
  },
  {
    id: '3',
    text: 'Users who visited the pricing page but didn\'t convert',
    category: 'behavior',
    description: 'Identifies potential conversion opportunities'
  },
  {
    id: '4',
    text: 'Page views from organic search traffic last month',
    category: 'time',
    description: 'Shows organic traffic patterns over the last 30 days'
  },
  {
    id: '5',
    text: 'Sessions with page load time over 3 seconds',
    category: 'performance',
    description: 'Identifies performance bottlenecks affecting user experience'
  },
  {
    id: '6',
    text: 'Top 10 countries by user engagement',
    category: 'user',
    description: 'Geographic analysis of user interaction patterns'
  }
];

export const NaturalLanguageQuery: React.FC<NaturalLanguageQueryProps> = ({
  onQueryExecute
}) => {
  const [query, setQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [queryHistory, setQueryHistory] = useState<QueryResult[]>([
    {
      id: '1',
      query: 'mobile users with high engagement',
      filters: [
        { field: 'device_type', operator: 'equals', value: 'mobile' },
        { field: 'session_duration', operator: 'greater_than', value: 300 }
      ],
      resultCount: 1247,
      executionTime: 1.2,
      status: 'success',
      timestamp: new Date(Date.now() - 300000).toISOString(),
    },
    {
      id: '2',
      query: 'conversion events last week',
      filters: [
        { field: 'event_type', operator: 'equals', value: 'conversion' },
        { field: 'created_at', operator: 'greater_than', value: '2024-01-01' }
      ],
      resultCount: 89,
      executionTime: 0.8,
      status: 'success',
      timestamp: new Date(Date.now() - 600000).toISOString(),
    }
  ]);

  const { toast } = useToast();

  const parseNaturalLanguageQuery = useCallback((query: string) => {
    // Simple NLP parsing simulation
    const filters: any[] = [];
    const lowerQuery = query.toLowerCase();

    // Device type detection
    if (lowerQuery.includes('mobile')) {
      filters.push({ field: 'device_type', operator: 'equals', value: 'mobile' });
    } else if (lowerQuery.includes('desktop')) {
      filters.push({ field: 'device_type', operator: 'equals', value: 'desktop' });
    }

    // Event type detection
    if (lowerQuery.includes('conversion') || lowerQuery.includes('convert')) {
      filters.push({ field: 'event_type', operator: 'equals', value: 'conversion' });
    } else if (lowerQuery.includes('page view') || lowerQuery.includes('pageview')) {
      filters.push({ field: 'event_type', operator: 'equals', value: 'page_view' });
    } else if (lowerQuery.includes('click')) {
      filters.push({ field: 'event_type', operator: 'equals', value: 'cta_click' });
    }

    // Time range detection
    if (lowerQuery.includes('today')) {
      const today = new Date().toISOString().split('T')[0];
      filters.push({ field: 'created_at', operator: 'greater_than', value: today });
    } else if (lowerQuery.includes('this week') || lowerQuery.includes('last week')) {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      filters.push({ field: 'created_at', operator: 'greater_than', value: weekAgo });
    } else if (lowerQuery.includes('this month') || lowerQuery.includes('last month')) {
      const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      filters.push({ field: 'created_at', operator: 'greater_than', value: monthAgo });
    }

    // Engagement level detection
    if (lowerQuery.includes('high engagement')) {
      filters.push({ field: 'session_duration', operator: 'greater_than', value: 300 });
    } else if (lowerQuery.includes('low engagement')) {
      filters.push({ field: 'session_duration', operator: 'less_than', value: 60 });
    }

    // Value detection
    const valueMatch = lowerQuery.match(/(\$\d+|\d+\s*dollars?)/);
    if (valueMatch) {
      const value = parseInt(valueMatch[0].replace(/\$|dollars?/g, ''));
      if (lowerQuery.includes('greater than') || lowerQuery.includes('more than') || lowerQuery.includes('above')) {
        filters.push({ field: 'conversion_value', operator: 'greater_than', value });
      } else if (lowerQuery.includes('less than') || lowerQuery.includes('below')) {
        filters.push({ field: 'conversion_value', operator: 'less_than', value });
      }
    }

    return filters;
  }, []);

  const executeQuery = useCallback(async (queryText: string) => {
    if (!queryText.trim()) {
      toast({
        title: "Query Required",
        description: "Please enter a search query.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Parse natural language to filters
      const filters = parseNaturalLanguageQuery(queryText);
      
      // Simulate query execution
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const result: QueryResult = {
        id: `query_${Date.now()}`,
        query: queryText,
        filters,
        resultCount: 0,
        executionTime: 0,
        status: 'success',
        timestamp: new Date().toISOString(),
      };

      setQueryHistory(prev => [result, ...prev.slice(0, 9)]); // Keep last 10 queries

      if (result.status === 'success') {
        onQueryExecute?.(queryText, result.filters);
        
        toast({
          title: "Query Executed",
          description: `Found ${result.resultCount} results in ${result.executionTime.toFixed(2)}s`,
        });
      } else {
        toast({
          title: "Query Failed",
          description: "Unable to process the query. Please try rephrasing.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Query Error",
        description: "An error occurred while processing your query.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  }, [parseNaturalLanguageQuery, onQueryExecute, toast]);

  const handleSuggestionClick = useCallback((suggestion: QuerySuggestion) => {
    setQuery(suggestion.text);
    executeQuery(suggestion.text);
  }, [executeQuery]);

  const getCategoryIcon = (category: QuerySuggestion['category']) => {
    switch (category) {
      case 'time': return <Clock className="h-3 w-3" />;
      case 'user': return <Brain className="h-3 w-3" />;
      case 'behavior': return <Zap className="h-3 w-3" />;
      case 'performance': return <AlertCircle className="h-3 w-3" />;
      case 'conversion': return <CheckCircle className="h-3 w-3" />;
    }
  };

  const getCategoryColor = (category: QuerySuggestion['category']) => {
    switch (category) {
      case 'time': return 'bg-blue-100 text-blue-700';
      case 'user': return 'bg-green-100 text-green-700';
      case 'behavior': return 'bg-purple-100 text-purple-700';
      case 'performance': return 'bg-orange-100 text-orange-700';
      case 'conversion': return 'bg-pink-100 text-pink-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Query Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Natural Language Query
          </CardTitle>
          <CardDescription>
            Ask questions about your analytics data in plain English
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Ask anything: 'Show me mobile users who converted last week' or 'High-value customers from organic traffic'"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && executeQuery(query)}
              className="flex-1"
              disabled={isProcessing}
            />
            <Button 
              onClick={() => executeQuery(query)}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              {isProcessing ? 'Processing...' : 'Search'}
            </Button>
          </div>

          {/* Query Suggestions */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              <span className="text-sm font-medium">Suggested Queries</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {QUERY_SUGGESTIONS.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="p-3 border rounded-lg cursor-pointer hover:bg-muted transition-colors"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <div className="flex items-start gap-2">
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${getCategoryColor(suggestion.category)}`}
                    >
                      {getCategoryIcon(suggestion.category)}
                      {suggestion.category}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium mt-1">{suggestion.text}</p>
                  <p className="text-xs text-muted-foreground mt-1">{suggestion.description}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Query History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Queries
          </CardTitle>
          <CardDescription>
            Your query history with results and performance metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {queryHistory.map((result) => (
              <div
                key={result.id}
                className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted"
                onClick={() => setQuery(result.query)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {result.status === 'success' ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className="font-medium">{result.query}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                    <span>{result.resultCount} results</span>
                    <span>{result.executionTime.toFixed(2)}s</span>
                    <span>{new Date(result.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
                <Badge variant={result.status === 'success' ? 'default' : 'destructive'}>
                  {result.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};