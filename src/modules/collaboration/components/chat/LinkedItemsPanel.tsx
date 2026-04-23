import { ExternalLink, CheckSquare, Ticket, AlertTriangle, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { CollabObjectLink, LinkTargetType } from '../../hooks/useCollabLinks';

interface LinkedItemsPanelProps {
  links: CollabObjectLink[];
  loading?: boolean;
  className?: string;
}

const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'open':
    case 'new':
    case 'investigating':
      return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
    case 'in_progress':
    case 'in-progress':
    case 'identified':
      return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
    case 'completed':
    case 'resolved':
    case 'closed':
      return 'bg-green-500/10 text-green-600 border-green-500/20';
    case 'blocked':
    case 'critical':
      return 'bg-red-500/10 text-red-600 border-red-500/20';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority?.toLowerCase()) {
    case 'urgent':
    case 'critical':
      return 'bg-red-500/10 text-red-600';
    case 'high':
      return 'bg-orange-500/10 text-orange-600';
    case 'medium':
      return 'bg-yellow-500/10 text-yellow-600';
    case 'low':
      return 'bg-green-500/10 text-green-600';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const getTypeIcon = (type: LinkTargetType) => {
  switch (type) {
    case 'task':
      return <CheckSquare className="h-4 w-4 text-primary" />;
    case 'ticket':
      return <Ticket className="h-4 w-4 text-blue-500" />;
    case 'incident':
      return <AlertTriangle className="h-4 w-4 text-orange-500" />;
  }
};

const getTypeBadge = (type: LinkTargetType) => {
  switch (type) {
    case 'task':
      return (
        <Badge variant="outline" className="text-xs bg-primary/5 text-primary border-primary/20">
          Task
        </Badge>
      );
    case 'ticket':
      return (
        <Badge variant="outline" className="text-xs bg-blue-500/5 text-blue-600 border-blue-500/20">
          Ticket
        </Badge>
      );
    case 'incident':
      return (
        <Badge variant="outline" className="text-xs bg-orange-500/5 text-orange-600 border-orange-500/20">
          Incident
        </Badge>
      );
  }
};

export function LinkedItemsPanel({ links, loading, className }: LinkedItemsPanelProps) {
  if (loading) {
    return (
      <div className={cn('flex items-center justify-center py-8', className)}>
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (links.length === 0) {
    return (
      <div className={cn('text-center py-6', className)}>
        <div className="flex justify-center gap-2 mb-2 text-muted-foreground/50">
          <CheckSquare className="h-5 w-5" />
          <Ticket className="h-5 w-5" />
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm text-muted-foreground">No linked items</p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          Convert messages to tasks, tickets, or incidents
        </p>
      </div>
    );
  }

  return (
    <div className={cn('', className)}>
      <div className="px-4 py-2 border-b">
        <h4 className="text-sm font-medium text-foreground">Linked Items</h4>
        <p className="text-xs text-muted-foreground">{links.length} item(s)</p>
      </div>

      <ScrollArea className="max-h-[300px]">
        <div className="p-2 space-y-2">
          {links.map((link) => (
            <div
              key={link.id}
              className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{getTypeIcon(link.target_type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {getTypeBadge(link.target_type)}
                    <Badge
                      variant="outline"
                      className={cn('text-xs', getStatusColor(link.target_status || ''))}
                    >
                      {link.target_status || 'unknown'}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-foreground truncate">
                    {link.target_title || 'Untitled'}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant="secondary"
                      className={cn('text-xs', getPriorityColor(link.target_priority || ''))}
                    >
                      {link.target_priority || 'medium'}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(link.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
