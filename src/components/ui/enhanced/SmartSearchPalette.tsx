import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Search, 
  Clock, 
  Star, 
  Users, 
  FileText, 
  Settings, 
  Calculator,
  Calendar,
  BarChart3,
  MessageSquare,
  ArrowRight,
  Command,
  Hash,
  AtSign
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchResult {
  id: string;
  title: string;
  description?: string;
  category: string;
  icon: React.ComponentType<any>;
  action: () => void;
  metadata?: {
    lastUsed?: Date;
    frequency?: number;
    starred?: boolean;
  };
  keywords?: string[];
}

interface SmartSearchPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  placeholder?: string;
  categories?: string[];
  recentActions?: SearchResult[];
  favoriteActions?: SearchResult[];
  onSearch?: (query: string) => SearchResult[];
}

const defaultSearchResults: SearchResult[] = [];

const categoryIcons = {
  'Finance': Calculator,
  'People': Users,
  'Calendar': Calendar,
  'Analytics': BarChart3,
  'Tools': Settings,
  'System': Settings,
  'Content': FileText,
  'Communication': MessageSquare
};

const SmartSearchPalette: React.FC<SmartSearchPaletteProps> = ({
  isOpen,
  onClose,
  placeholder = 'Type a command or search...',
  categories = [],
  recentActions = [],
  favoriteActions = [],
  onSearch
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searchMode, setSearchMode] = useState<'command' | 'search' | 'calculate'>('command');
  const inputRef = useRef<HTMLInputElement>(null);

  // Detect search mode based on query
  useEffect(() => {
    if (query.startsWith('/')) {
      setSearchMode('command');
    } else if (query.startsWith('@')) {
      setSearchMode('search');
    } else if (/^\d+[\+\-\*\/]/.test(query)) {
      setSearchMode('calculate');
    } else {
      setSearchMode('search');
    }
  }, [query]); // Remove searchMode from dependencies to prevent loops

  // Filter and search results
  useEffect(() => {
    if (!query.trim()) {
      // Show recent and favorites when no query
      const combined = [
        ...favoriteActions.slice(0, 3),
        ...recentActions.slice(0, 3),
        ...defaultSearchResults.slice(0, 4)
      ];
      setSearchResults(combined);
      setSelectedIndex(0);
      return;
    }

    let results: SearchResult[] = [];
    
    if (searchMode === 'calculate') {
      // Math calculation
      try {
        const cleanQuery = query.replace(/[^0-9+\-*/().]/g, '');
        if (cleanQuery) {
          const result = Function(`"use strict"; return (${cleanQuery})`)();
          results = [{
            id: 'calc',
            title: `${query} = ${result}`,
            description: 'Press Enter to copy result',
            category: 'Calculator',
            icon: Calculator,
            action: () => navigator.clipboard.writeText(result.toString())
          }];
        }
      } catch (e) {
        results = [{
          id: 'calc-error',
          title: 'Invalid calculation',
          description: 'Check your math expression',
          category: 'Calculator',
          icon: Calculator,
          action: () => {}
        }];
      }
    } else {
      // Regular search
      const searchTerm = query.toLowerCase().replace(/^[@\/]/, '');
      
      if (onSearch) {
        results = onSearch(searchTerm);
      } else {
        results = defaultSearchResults.filter(item =>
          item.title.toLowerCase().includes(searchTerm) ||
          item.description?.toLowerCase().includes(searchTerm) ||
          item.keywords?.some(keyword => keyword.toLowerCase().includes(searchTerm))
        );
      }
    }

    setSearchResults(results);
    setSelectedIndex(0);
  }, [query, searchMode]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, searchResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (searchResults[selectedIndex]) {
        searchResults[selectedIndex].action();
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  // Group results by category
  const groupedResults = searchResults.reduce((groups, result) => {
    const category = result.category;
    if (!groups[category]) groups[category] = [];
    groups[category].push(result);
    return groups;
  }, {} as Record<string, SearchResult[]>);

  const getSearchModeInfo = () => {
    switch (searchMode) {
      case 'command':
        return { icon: Command, label: 'Command Mode', color: 'text-blue-500' };
      case 'calculate':
        return { icon: Calculator, label: 'Calculator', color: 'text-green-500' };
      default:
        return { icon: Search, label: 'Search', color: 'text-muted-foreground' };
    }
  };

  const modeInfo = getSearchModeInfo();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-2xl p-0 gap-0 overflow-hidden"
        aria-describedby="search-palette-description"
      >
        <div className="flex items-center gap-3 p-4 border-b">
          <modeInfo.icon className={cn('h-4 w-4', modeInfo.color)} />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="border-0 bg-transparent p-0 text-lg focus-visible:ring-0"
            autoComplete="off"
          />
          {query && (
            <Badge variant="secondary" className="text-xs">
              {modeInfo.label}
            </Badge>
          )}
        </div>

        <div className="max-h-96 overflow-y-auto">
          {!query.trim() && (
            <div className="p-4">
              <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>Recent & Favorites</span>
              </div>
              <div className="text-xs text-muted-foreground mb-4">
                Try: <code className="bg-muted px-1 rounded">@search</code>, <code className="bg-muted px-1 rounded">/command</code>, or <code className="bg-muted px-1 rounded">2+2</code>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {Object.entries(groupedResults).map(([category, results]) => (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.15 }}
              >
                {Object.keys(groupedResults).length > 1 && (
                  <>
                    <div className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-muted-foreground bg-muted/30">
                      {React.createElement(categoryIcons[category as keyof typeof categoryIcons] || Hash, { className: 'h-3 w-3' })}
                      {category}
                    </div>
                    <Separator />
                  </>
                )}
                
                {results.map((result, index) => {
                  const globalIndex = Object.entries(groupedResults)
                    .slice(0, Object.keys(groupedResults).indexOf(category))
                    .reduce((acc, [, items]) => acc + items.length, 0) + index;
                  
                  const isSelected = globalIndex === selectedIndex;
                  
                  return (
                    <motion.div
                      key={result.id}
                      className={cn(
                        'flex items-center gap-3 p-3 hover:bg-accent cursor-pointer transition-colors',
                        isSelected && 'bg-accent'
                      )}
                      onClick={() => {
                        result.action();
                        onClose();
                      }}
                      whileHover={{ x: 4 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    >
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <result.icon className="h-4 w-4 text-primary" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium truncate">{result.title}</p>
                          {result.metadata?.starred && (
                            <Star className="h-3 w-3 text-yellow-500 fill-current" />
                          )}
                        </div>
                        {result.description && (
                          <p className="text-sm text-muted-foreground truncate">
                            {result.description}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {result.metadata?.lastUsed && (
                          <span className="text-xs text-muted-foreground">
                            {new Date(result.metadata.lastUsed).toLocaleDateString()}
                          </span>
                        )}
                        <ArrowRight className="h-3 w-3 text-muted-foreground" />
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ))}
          </AnimatePresence>

          {searchResults.length === 0 && query.trim() && (
            <div className="p-8 text-center text-muted-foreground">
              <Search className="h-8 w-8 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No results found for "{query}"</p>
              <p className="text-xs mt-1">Try different keywords or use commands</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between p-3 border-t bg-muted/30 text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Close</span>
          </div>
          <div className="flex items-center gap-1">
            <span>Powered by</span>
            <Badge variant="outline" className="text-xs">
              Smart Search
            </Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SmartSearchPalette;