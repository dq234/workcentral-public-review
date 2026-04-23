import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Command, Clock, TrendingUp, Star, Zap, Brain, Sparkles } from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/components/ui/command';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { useNavigationAnalytics } from '@/hooks/useNavigationAnalytics';
import { useConsolidatedNavigationSearch } from '@/hooks/useConsolidatedNavigationSearch';
import { useAIEnhancedSearch } from '@/hooks/useAIEnhancedSearch';
import { cn } from '@/lib/utils';

interface SearchableItem {
  id: string;
  title: string;
  description?: string;
  href: string;
  icon: React.ComponentType<any>;
  roles: string[];
  category: string;
  keywords?: string[];
}

interface GlobalSearchProps {
  items: SearchableItem[];
  placeholder?: string;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ 
  items, 
  placeholder = "Search navigation..." 
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [searchIntent, setSearchIntent] = useState<any>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUserRole } = useUnifiedRoleAccess();
  const { analytics, trackVisit, getRoleRecommendations, getContextualActions } = useNavigationAnalytics();
  const { 
    isLoading: aiLoading, 
    performSemanticSearch, 
    detectIntent, 
    generateContextualSuggestions,
    preprocessQuery,
    isReady: aiReady 
  } = useAIEnhancedSearch();
  const listRef = useRef<HTMLDivElement>(null);

  // Enhanced keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(true);
        return;
      }
      if (e.key === '/' && !open && e.target === document.body) {
        e.preventDefault();
        setOpen(true);
        return;
      }
      
      // Enhanced keyboard navigation when dialog is open
      if (open) {
        switch (e.key) {
          case 'Escape':
            e.preventDefault();
            setOpen(false);
            setQuery('');
            setSelectedIndex(0);
            break;
          case 'ArrowDown':
            e.preventDefault();
            setSelectedIndex(prev => Math.min(prev + 1, allResults.length - 1));
            break;
          case 'ArrowUp':
            e.preventDefault();
            setSelectedIndex(prev => Math.max(prev - 1, 0));
            break;
          case 'Enter':
            e.preventDefault();
            if (allResults[selectedIndex]) {
              handleSelect(allResults[selectedIndex].href, allResults[selectedIndex]);
            }
            break;
          case 'Tab':
            // Handle category switching with Tab
            e.preventDefault();
            const categoryKeys = Object.keys(groupedResults);
            if (categoryKeys.length > 1) {
              // Logic for category switching could be added here
            }
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, selectedIndex]);

  // Enhanced filtering with smart suggestions
  const accessibleItems = useMemo(() => {
    if (!currentUserRole) return [];
    
    return items.filter(item => {
      // Super admins can see everything
      if (currentUserRole === 'super_admin') return true;
      // For other roles, check if they're in the allowed roles list
      return item.roles.includes(currentUserRole);
    });
  }, [items, currentUserRole]);

  // Get smart suggestions
  const smartSuggestions = useMemo(() => {
    const roleRecommendations = getRoleRecommendations(accessibleItems);
    const contextualActions = getContextualActions(location.pathname, accessibleItems);
    const recentItems = analytics.recentItems
      .map(recent => accessibleItems.find(item => item.id === recent.id))
      .filter(Boolean);
    const popularItems = analytics.popularItems
      .map(popular => accessibleItems.find(item => item.id === popular.id))
      .filter(Boolean);

    return {
      recent: recentItems.slice(0, 5),
      popular: popularItems.slice(0, 4),
      recommended: roleRecommendations.slice(0, 4),
      contextual: contextualActions.slice(0, 3)
    };
  }, [accessibleItems, analytics, getRoleRecommendations, getContextualActions, location.pathname]);

  // AI-enhanced search with semantic understanding
  const searchResults = useMemo(() => {
    if (!query.trim()) {
      // Return smart suggestions when no search query
      const contextualSuggestions = generateContextualSuggestions(
        location.pathname,
        currentUserRole || '',
        []
      );
      
      return {
        recent: smartSuggestions.recent,
        popular: smartSuggestions.popular,
        recommended: smartSuggestions.recommended,
        contextual: smartSuggestions.contextual,
        ai_suggestions: contextualSuggestions.map((suggestion, index) => ({
          id: `ai-suggestion-${index}`,
          title: suggestion,
          description: 'AI-powered suggestion based on your context',
          href: '#',
          icon: Brain,
          category: 'AI Suggestions'
        }))
      };
    }

    const processedQuery = preprocessQuery(query);
    const intent = detectIntent(processedQuery);
    setSearchIntent(intent);

    const queryLower = processedQuery.toLowerCase().trim();
    
    const scored = accessibleItems
      .map(item => {
        let score = 0;
        const titleLower = item.title.toLowerCase();
        const descriptionLower = item.description?.toLowerCase() || '';
        const keywordsLower = item.keywords?.join(' ').toLowerCase() || '';
        const searchText = `${titleLower} ${descriptionLower} ${keywordsLower}`;

        // Enhanced scoring algorithm with AI intent awareness
        if (titleLower === queryLower) score += 100;
        else if (titleLower.startsWith(queryLower)) score += 80;
        else if (titleLower.includes(queryLower)) score += 60;
        else if (descriptionLower.includes(queryLower)) score += 40;
        else if (keywordsLower.includes(queryLower)) score += 30;
        else if (searchText.includes(queryLower)) score += 20;

        // AI intent-based boosting
        if (intent.type === 'action' && item.href.includes('create')) score += 25;
        if (intent.type === 'navigation' && item.category === 'Operations Hubs') score += 20;
        if (intent.type === 'data' && item.href.includes('analytics')) score += 15;

        // Boost recent and popular items
        const isRecent = analytics.recentItems.some(recent => recent.id === item.id);
        const isPopular = analytics.popularItems.some(popular => popular.id === item.id);
        if (isRecent) score += 15;
        if (isPopular) score += 10;

        // Category match boost
        if (item.category.toLowerCase().includes(queryLower)) score += 25;

        return { ...item, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);

    return { search: scored };
  }, [accessibleItems, query, smartSuggestions, analytics, detectIntent, preprocessQuery, generateContextualSuggestions, location.pathname, currentUserRole]);

  // Group results for display
  const groupedResults = useMemo(() => {
    if (!query.trim()) {
      // Smart suggestions layout
      return {
        ...(searchResults.recent && searchResults.recent.length > 0 && {
          'Recent': searchResults.recent
        }),
        ...(searchResults.contextual && searchResults.contextual.length > 0 && {
          'Quick Actions': searchResults.contextual
        }),
        ...(searchResults.recommended && searchResults.recommended.length > 0 && {
          'Recommended': searchResults.recommended
        }),
        ...(searchResults.popular && searchResults.popular.length > 0 && {
          'Popular': searchResults.popular
        }),
        ...(searchResults.ai_suggestions && searchResults.ai_suggestions.length > 0 && {
          'AI Suggestions': searchResults.ai_suggestions
        })
      };
    }

    // Regular search results grouped by category
    const groups: Record<string, typeof searchResults.search> = {};
    if (searchResults.search) {
      searchResults.search.forEach(item => {
        if (!groups[item.category]) {
          groups[item.category] = [];
        }
        groups[item.category].push(item);
      });
    }
    return groups;
  }, [searchResults, query]);

  // Flatten results for keyboard navigation
  const allResults = useMemo(() => {
    return Object.values(groupedResults).flat();
  }, [groupedResults]);

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [allResults]);

  const handleSelect = useCallback((href: string, item?: any) => {
    setOpen(false);
    setQuery('');
    setSelectedIndex(0);
    
    // Track the visit for analytics
    if (item) {
      trackVisit(item.id, item.title, href);
    }
    
    navigate(href);
  }, [navigate, trackVisit]);

  return (
    <>
      <Button
        variant="outline"
        className={cn(
          "relative w-full justify-start text-sm text-muted-foreground",
          "sm:pr-12 md:w-40 lg:w-64"
        )}
        onClick={() => setOpen(true)}
      >
        <Search className="mr-2 h-4 w-4" />
        <span className="hidden lg:inline-flex">{placeholder}</span>
        <span className="inline-flex lg:hidden">Search...</span>
        <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <div className="relative">
          <CommandInput
            placeholder={placeholder}
            value={query}
            onValueChange={setQuery}
          />
          {aiLoading && (
            <div className="absolute right-3 top-3">
              <Sparkles className="h-4 w-4 animate-pulse text-primary" />
            </div>
          )}
        </div>

        {/* Search Intent Display */}
        {searchIntent && query.trim() && (
          <div className="px-3 py-2 border-b bg-muted/30">
            <div className="flex items-center gap-2 text-sm">
              <Brain className="h-3 w-3 text-primary" />
              <span className="text-muted-foreground">
                Detected: {searchIntent.type} intent
              </span>
              <Badge variant="outline" className="text-xs">
                {Math.round(searchIntent.confidence * 100)}% confidence
              </Badge>
            </div>
            {searchIntent.suggestions && searchIntent.suggestions.length > 0 && (
              <div className="mt-1 text-xs text-muted-foreground">
                Suggestions: {searchIntent.suggestions.slice(0, 2).join(', ')}
              </div>
            )}
          </div>
        )}
        <CommandList ref={listRef}>
          <CommandEmpty>
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <Search className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No results found.</p>
              <p className="text-xs text-muted-foreground mt-1">
                Try different keywords or browse categories
              </p>
            </div>
          </CommandEmpty>
          
          {Object.entries(groupedResults).map(([category, categoryItems]) => (
            <CommandGroup key={category} heading={
              <div className="flex items-center gap-2">
                {category === 'Recent' && <Clock className="h-3 w-3" />}
                {category === 'Popular' && <TrendingUp className="h-3 w-3" />}
                {category === 'Recommended' && <Star className="h-3 w-3" />}
                {category === 'Quick Actions' && <Zap className="h-3 w-3" />}
                {category === 'AI Suggestions' && <Brain className="h-3 w-3" />}
                <span>{category}</span>
              </div>
            }>
              {categoryItems.map((item, index) => {
                const Icon = item.icon;
                const globalIndex = Object.values(groupedResults)
                  .flat()
                  .findIndex(resultItem => resultItem.id === item.id);
                const isSelected = globalIndex === selectedIndex;
                
                return (
                  <CommandItem
                    key={item.id}
                    value={`${item.title}-${item.id}`}
                    onSelect={() => handleSelect(item.href, item)}
                    className={cn(
                      "flex items-center gap-3 p-3 cursor-pointer",
                      isSelected && "bg-accent"
                    )}
                  >
                    <Icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="font-medium truncate">{item.title}</span>
                      {item.description && (
                        <span className="text-xs text-muted-foreground truncate">
                          {item.description}
                        </span>
                      )}
                    </div>
                    <CommandShortcut>
                      <Command className="h-3 w-3" />
                    </CommandShortcut>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
};