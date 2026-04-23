import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  Search, 
  MessageSquare, 
  FileText, 
  File, 
  Link2, 
  User, 
  Loader2,
  X
} from 'lucide-react';
import { useCollabSearch, type SearchResult, type SearchFilters } from '../../hooks/useCollabSearch';
import { format } from 'date-fns';

interface CollabSearchDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string | undefined;
  onResultClick?: (result: SearchResult) => void;
}

const FILTER_TABS = [
  { key: 'all', label: 'All', icon: null },
  { key: 'messages', label: 'Messages', icon: <MessageSquare className="h-3.5 w-3.5" /> },
  { key: 'docs', label: 'Docs', icon: <FileText className="h-3.5 w-3.5" /> },
  { key: 'files', label: 'Files', icon: <File className="h-3.5 w-3.5" /> },
  { key: 'links', label: 'Links', icon: <Link2 className="h-3.5 w-3.5" /> },
  { key: 'people', label: 'People', icon: <User className="h-3.5 w-3.5" /> },
];

export function CollabSearchDrawer({ 
  open, 
  onOpenChange, 
  workspaceId,
  onResultClick 
}: CollabSearchDrawerProps) {
  const [activeTab, setActiveTab] = useState('all');
  const { 
    query, 
    setQuery, 
    results, 
    totalCount, 
    isSearching, 
    clearSearch 
  } = useCollabSearch(workspaceId);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  const getFilteredResults = (): SearchResult[] => {
    if (!results) return [];
    
    if (activeTab === 'all') {
      return [
        ...results.messages,
        ...results.docs,
        ...results.files,
        ...results.links,
        ...results.people,
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    
    return results[activeTab as keyof typeof results] || [];
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'message': return <MessageSquare className="h-4 w-4" />;
      case 'doc': return <FileText className="h-4 w-4" />;
      case 'file': return <File className="h-4 w-4" />;
      case 'link': return <Link2 className="h-4 w-4" />;
      case 'person': return <User className="h-4 w-4" />;
      default: return <Search className="h-4 w-4" />;
    }
  };

  const filteredResults = getFilteredResults();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:w-[500px] p-0 flex flex-col">
        <SheetHeader className="px-4 py-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Workspace
          </SheetTitle>
        </SheetHeader>

        {/* Search Input */}
        <div className="px-4 py-3 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search messages, docs, files, people..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 pr-9"
              autoFocus
            />
            {query && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={clearSearch}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          {query.length > 0 && query.length < 2 && (
            <p className="text-xs text-muted-foreground mt-1">Type at least 2 characters to search</p>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="px-4 py-2 border-b overflow-x-auto">
          <div className="flex gap-1">
            {FILTER_TABS.map((tab) => (
              <Button
                key={tab.key}
                variant={activeTab === tab.key ? 'secondary' : 'ghost'}
                size="sm"
                className="shrink-0 h-8"
                onClick={() => handleTabChange(tab.key)}
              >
                {tab.icon}
                <span className={tab.icon ? 'ml-1.5' : ''}>{tab.label}</span>
                {results && tab.key !== 'all' && (
                  <Badge variant="outline" className="ml-1.5 h-5 px-1.5 text-xs">
                    {results[tab.key as keyof typeof results]?.length || 0}
                  </Badge>
                )}
              </Button>
            ))}
          </div>
        </div>

        {/* Results */}
        <ScrollArea className="flex-1">
          {isSearching ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : query.length < 2 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <Search className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">
                Search across all your workspace content
              </p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Messages, documents, files, linked objects, and team members
              </p>
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <Search className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">No results found</p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Try different keywords or filters
              </p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {totalCount > 0 && (
                <p className="text-xs text-muted-foreground px-2 py-1">
                  {totalCount} result{totalCount !== 1 ? 's' : ''} found
                </p>
              )}
              {filteredResults.map((result) => (
                <button
                  key={`${result.type}-${result.id}`}
                  type="button"
                  className="w-full text-left p-3 rounded-lg hover:bg-muted transition-colors"
                  onClick={() => {
                    onResultClick?.(result);
                    onOpenChange(false);
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 text-muted-foreground">
                      {getResultIcon(result.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm truncate">{result.title}</span>
                        <Badge variant="outline" className="text-xs shrink-0 capitalize">
                          {result.type}
                        </Badge>
                      </div>
                      {result.snippet && (
                        <p className="text-sm text-muted-foreground truncate mt-0.5">
                          {result.snippet}
                        </p>
                      )}
                      {result.highlights.length > 0 && (
                        <div 
                          className="text-xs text-muted-foreground mt-1"
                          dangerouslySetInnerHTML={{ 
                            __html: result.highlights[0]
                              .replace(/<mark>/g, '<mark class="bg-yellow-200 dark:bg-yellow-800 px-0.5 rounded">')
                          }}
                        />
                      )}
                      <p className="text-xs text-muted-foreground/70 mt-1">
                        {format(new Date(result.created_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
