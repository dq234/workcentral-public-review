
import { useState, useCallback } from 'react';
import openAIClient from '@/utils/ai/openAiClient';

export interface QueryResult {
  title: string;
  description: string;
  type: 'chart' | 'metric' | 'table' | 'insight';
  data?: Array<{ label: string; value: string | number }>;
  insights?: string[];
  chartData?: any;
}

export interface QueryHistoryItem {
  query: string;
  timestamp: string;
  result?: QueryResult;
}

const emptyResult: QueryResult = {
  title: 'No Data Available',
  description: 'No data is currently available for this query. Please ensure your workspace has data to analyze.',
  type: 'insight',
  data: [],
  insights: []
};

export const useNaturalLanguageQuery = (workspaceId?: string) => {
  const [results, setResults] = useState<QueryResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [queryHistory, setQueryHistory] = useState<QueryHistoryItem[]>([]);

  const processQueryWithAI = useCallback(async (query: string): Promise<QueryResult> => {
    try {
      const prompt = `Analyze this business query and provide insights based on typical business metrics:
      
      Query: "${query}"
      
      Provide a response in the following JSON format:
      {
        "title": "Brief title for the analysis",
        "description": "Summary of findings",
        "type": "chart|metric|table|insight",
        "data": [{"label": "Metric name", "value": "Value with units"}],
        "insights": ["Key insight 1", "Key insight 2", "Key insight 3"]
      }
      
      Use realistic business metrics and provide actionable insights.`;

      const response = await openAIClient.generateCompletion({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a business analytics AI that interprets natural language queries and provides data-driven insights.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        maxTokens: 1000
      });

      return JSON.parse(response);
    } catch (error) {
      console.error('Error processing query with AI:', error);
      return emptyResult;
    }
  }, []);

  const submitQuery = useCallback(async (query: string) => {
    setIsLoading(true);
    try {
      const historyItem: QueryHistoryItem = {
        query,
        timestamp: new Date().toISOString()
      };

      const result = await processQueryWithAI(query);
      
      setResults(result);
      
      historyItem.result = result;
      setQueryHistory(prev => [historyItem, ...prev]);
    } catch (error) {
      console.error('Error processing query:', error);
      setResults(emptyResult);
    } finally {
      setIsLoading(false);
    }
  }, [processQueryWithAI]);

  return {
    results,
    isLoading,
    queryHistory,
    submitQuery
  };
};
