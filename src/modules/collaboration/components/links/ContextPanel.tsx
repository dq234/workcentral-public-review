import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  ExternalLink, 
  Link2, 
  Calendar, 
  User, 
  Ticket, 
  AlertTriangle, 
  Receipt,
  Clock,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';

interface ContextPanelProps {
  workspaceId: string;
  sourceType: 'message' | 'doc' | 'file' | 'thread';
  sourceId: string;
}

interface LinkedObject {
  id: string;
  source_type: string;
  source_id: string;
  target_type: string;
  target_id: string;
  label?: string;
  severity?: 'low' | 'medium' | 'high';
  hub_id?: string;
  created_at: string;
  created_by: string;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  booking: <Calendar className="h-4 w-4" />,
  member: <User className="h-4 w-4" />,
  ticket: <Ticket className="h-4 w-4" />,
  incident: <AlertTriangle className="h-4 w-4" />,
  invoice: <Receipt className="h-4 w-4" />,
  task: <Ticket className="h-4 w-4" />,
};

const SEVERITY_COLORS: Record<string, string> = {
  low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  high: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

export function ContextPanel({ workspaceId, sourceType, sourceId }: ContextPanelProps) {
  // Fetch linked objects
  const { data: links = [], isLoading } = useQuery({
    queryKey: ['context-links', workspaceId, sourceType, sourceId],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('collaboration_object_links' as any)
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('source_type', sourceType)
        .eq('source_id', sourceId)
        .order('created_at', { ascending: false }) as any);

      if (error) throw error;
      return (data || []) as LinkedObject[];
    },
    enabled: !!workspaceId && !!sourceId,
  });

  // Fetch reverse links (objects linked TO this source)
  const { data: reverseLinks = [] } = useQuery({
    queryKey: ['context-reverse-links', workspaceId, sourceType, sourceId],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('collaboration_object_links' as any)
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('target_type', sourceType)
        .eq('target_id', sourceId)
        .order('created_at', { ascending: false }) as any);

      if (error) throw error;
      return (data || []) as LinkedObject[];
    },
    enabled: !!workspaceId && !!sourceId,
  });

  const allLinks = [...links, ...reverseLinks];

  const getTargetUrl = (link: LinkedObject): string => {
    const isReverse = link.target_type === sourceType && link.target_id === sourceId;
    const type = isReverse ? link.source_type : link.target_type;
    const id = isReverse ? link.source_id : link.target_id;

    switch (type) {
      case 'booking':
        return `/internal/bookings/${id}`;
      case 'member':
        return `/internal/team/${id}`;
      case 'ticket':
        return `/internal/tickets/${id}`;
      case 'incident':
        return `/internal/incidents/${id}`;
      case 'invoice':
        return `/internal/invoices/${id}`;
      case 'task':
        return `/internal/tasks/${id}`;
      case 'message':
        return `/internal/collaboration?message=${id}`;
      case 'doc':
        return `/internal/collaboration?doc=${id}`;
      case 'file':
        return `/internal/collaboration?file=${id}`;
      default:
        return '#';
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 flex items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (allLinks.length === 0) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        <Link2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No linked objects</p>
        <p className="text-xs mt-1">Link this {sourceType} to tasks, tickets, or other Workcentral objects</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Link2 className="h-4 w-4" />
          Linked Objects ({allLinks.length})
        </h3>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-2">
          {allLinks.map((link) => {
            const isReverse = link.target_type === sourceType && link.target_id === sourceId;
            const displayType = isReverse ? link.source_type : link.target_type;
            
            return (
              <div
                key={link.id}
                className="p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <div className="mt-0.5 text-muted-foreground">
                      {ICON_MAP[displayType] || <Link2 className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium capitalize">{displayType}</span>
                        {link.severity && (
                          <Badge className={`text-xs ${SEVERITY_COLORS[link.severity]}`}>
                            {link.severity}
                          </Badge>
                        )}
                      </div>
                      {link.label && (
                        <p className="text-sm text-muted-foreground truncate">{link.label}</p>
                      )}
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(link.created_at), 'MMM d, yyyy')}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={() => window.open(getTargetUrl(link), '_blank')}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
