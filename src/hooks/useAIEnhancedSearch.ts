import { useState, useEffect, useMemo, useCallback } from 'react';
import { pipeline } from '@huggingface/transformers';

interface SearchIntent {
  type: 'navigation' | 'action' | 'data' | 'workflow';
  confidence: number;
  suggestions: string[];
  context?: string;
}

interface SemanticSearchResult {
  id: string;
  title: string;
  description?: string;
  href: string;
  relevanceScore: number;
  intent?: SearchIntent;
}

export const useAIEnhancedSearch = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [semanticPipeline, setSemanticPipeline] = useState<any>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // Initialize semantic search pipeline
  useEffect(() => {
    const initializePipeline = async () => {
      try {
        setIsLoading(true);
        const pipe = await pipeline(
          'feature-extraction',
          'mixedbread-ai/mxbai-embed-xsmall-v1',
          { device: 'webgpu' }
        );
        setSemanticPipeline(pipe);
      } catch (error) {
        console.warn('WebGPU not available, falling back to CPU');
        try {
          const pipe = await pipeline(
            'feature-extraction',
            'mixedbread-ai/mxbai-embed-xsmall-v1'
          );
          setSemanticPipeline(pipe);
        } catch (fallbackError) {
          console.error('Failed to initialize semantic search:', fallbackError);
        }
      } finally {
        setIsLoading(false);
      }
    };

    initializePipeline();
  }, []);

  // Intent detection patterns
  const intentPatterns = useMemo(() => ({
    navigation: [
      /(?:go to|navigate to|open|show me|take me to|find)/i,
      /(?:where is|how do i get to|access)/i
    ],
    action: [
      /(?:create|add|new|make|generate|start)/i,
      /(?:update|edit|change|modify)/i,
      /(?:delete|remove|cancel)/i
    ],
    data: [
      /(?:show|display|list|view|see)/i,
      /(?:how many|count|total|statistics)/i,
      /(?:report|analytics|dashboard)/i
    ],
    workflow: [
      /(?:process|workflow|procedure|steps)/i,
      /(?:from .+ to|then|next|after)/i
    ]
  }), []);

  // Detect search intent
  const detectIntent = useCallback((query: string): SearchIntent => {
    const queryLower = query.toLowerCase();
    
    for (const [intentType, patterns] of Object.entries(intentPatterns)) {
      for (const pattern of patterns) {
        if (pattern.test(queryLower)) {
          const confidence = query.length > 10 ? 0.8 : 0.6;
          
          let suggestions: string[] = [];
          switch (intentType) {
            case 'navigation':
              suggestions = [
                'Try: "open sales dashboard"',
                'Try: "go to finance reports"',
                'Try: "show me customer support"'
              ];
              break;
            case 'action':
              suggestions = [
                'Try: "create new project"',
                'Try: "add customer contact"',
                'Try: "generate invoice"'
              ];
              break;
            case 'data':
              suggestions = [
                'Try: "show sales statistics"',
                'Try: "list open tickets"',
                'Try: "view financial reports"'
              ];
              break;
            case 'workflow':
              suggestions = [
                'Try: "lead to customer process"',
                'Try: "invoice approval workflow"',
                'Try: "project completion steps"'
              ];
              break;
          }

          return {
            type: intentType as SearchIntent['type'],
            confidence,
            suggestions,
            context: `Detected ${intentType} intent`
          };
        }
      }
    }

    return {
      type: 'navigation',
      confidence: 0.3,
      suggestions: [
        'Try being more specific',
        'Use action words like "create", "show", "open"',
        'Reference departments like "sales", "finance", "support"'
      ]
    };
  }, [intentPatterns]);

  // Semantic search with embeddings
  const performSemanticSearch = useCallback(async (
    query: string,
    items: any[]
  ): Promise<SemanticSearchResult[]> => {
    if (!semanticPipeline || !query || !query.trim()) {
      return [];
    }

    try {
      setIsLoading(true);
      
      // Validate query before processing
      const sanitizedQuery = query.trim();
      if (!sanitizedQuery) return [];
      
      // Get query embedding
      const queryEmbedding = await semanticPipeline(sanitizedQuery, { 
        pooling: 'mean', 
        normalize: true 
      });
      
      // Get embeddings for all items
      const itemTexts = items.map(item => 
        `${item.title || ''} ${item.description || ''} ${item.keywords?.join(' ') || ''}`
      ).filter(text => text.trim().length > 0);
      
      if (itemTexts.length === 0) return [];
      
      const itemEmbeddings = await semanticPipeline(itemTexts, { 
        pooling: 'mean', 
        normalize: true 
      });

      // Calculate cosine similarities
      const results: SemanticSearchResult[] = items.map((item, index) => {
        const similarity = cosineSimilarity(
          queryEmbedding.data,
          itemEmbeddings.data.slice(index * 384, (index + 1) * 384)
        );

        return {
          id: item.id,
          title: item.title,
          description: item.description,
          href: item.href,
          relevanceScore: similarity,
          intent: detectIntent(query)
        };
      }).filter(result => result.relevanceScore > 0.3)
        .sort((a, b) => b.relevanceScore - a.relevanceScore);

      // Add search to history
      setSearchHistory(prev => [query, ...prev.slice(0, 9)]);
      
      return results;
    } catch (error) {
      console.error('Semantic search error:', error);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [semanticPipeline, detectIntent]);

  // Generate AI suggestions based on context
  const generateContextualSuggestions = useCallback((
    currentPath: string,
    userRole: string,
    recentActivity: any[]
  ): string[] => {
    const suggestions: string[] = [];
    
    // Path-based suggestions
    if (currentPath.includes('/sales')) {
      suggestions.push('Create new lead', 'View pipeline', 'Generate proposal');
    } else if (currentPath.includes('/finance')) {
      suggestions.push('Create invoice', 'View expenses', 'Bank reconciliation');
    } else if (currentPath.includes('/support')) {
      suggestions.push('New ticket', 'View queue', 'Knowledge base');
    } else if (currentPath.includes('/hr')) {
      suggestions.push('Employee directory', 'Leave requests', 'Performance reviews');
    }

    // Role-based suggestions
    if (userRole === 'admin' || userRole === 'super_admin') {
      suggestions.push('User management', 'System monitoring', 'Analytics dashboard');
    } else if (userRole === 'manager') {
      suggestions.push('Team overview', 'Reports', 'Approval workflows');
    }

    // Activity-based suggestions
    if (recentActivity.length > 0) {
      const lastActivity = recentActivity[0];
      if (lastActivity?.type === 'lead_created') {
        suggestions.push('Follow up on lead', 'Schedule meeting', 'Send proposal');
      } else if (lastActivity?.type === 'ticket_created') {
        suggestions.push('Assign ticket', 'Update status', 'Add response');
      }
    }

    return suggestions.slice(0, 6);
  }, []);

  // Natural language query preprocessing
  const preprocessQuery = useCallback((query: string): string => {
    const synonyms: Record<string, string[]> = {
      'customer': ['client', 'customer', 'lead', 'prospect'],
      'finance': ['financial', 'money', 'payment', 'invoice', 'billing'],
      'support': ['help', 'ticket', 'issue', 'problem', 'assistance'],
      'team': ['staff', 'employee', 'person', 'user'],
      'project': ['task', 'work', 'assignment', 'job']
    };

    let processedQuery = query.toLowerCase();
    
    // Replace synonyms
    Object.entries(synonyms).forEach(([canonical, syns]) => {
      syns.forEach(syn => {
        const regex = new RegExp(`\\b${syn}\\b`, 'gi');
        processedQuery = processedQuery.replace(regex, canonical);
      });
    });

    return processedQuery;
  }, []);

  return {
    isLoading,
    performSemanticSearch,
    detectIntent,
    generateContextualSuggestions,
    preprocessQuery,
    searchHistory,
    isReady: !!semanticPipeline
  };
};

// Helper function for cosine similarity
function cosineSimilarity(a: number[], b: number[]): number {
  const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  
  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}