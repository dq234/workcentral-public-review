import { useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { MessageSquare, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { MessageActions } from './MessageActions';
import { useCollabLinks } from '../../hooks/useCollabLinks';
import type { CollabMessage } from '../../types';

interface MessageListProps {
  messages: CollabMessage[];
  loading: boolean;
  onOpenThread: (message: CollabMessage) => void;
  onReaction: (messageId: string, emoji: string, hasReacted: boolean) => void;
  currentUserId?: string;
  workspaceId?: string;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onLoadMore?: () => void;
}

export function MessageList({
  messages,
  loading,
  onOpenThread,
  onReaction,
  currentUserId,
  workspaceId,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: MessageListProps) {
  const { createTaskAndLink, createTicketAndLink, createIncidentAndLink } = useCollabLinks(workspaceId);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">No messages yet</p>
          <p className="text-sm text-muted-foreground/70">Be the first to say something!</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1 px-4" ref={scrollRef}>
      <div className="py-4 space-y-4">
        {messages.map((message, index) => {
          const prevMessage = messages[index - 1];
          const showHeader =
            !prevMessage ||
            prevMessage.sender_id !== message.sender_id ||
            new Date(message.created_at).getTime() -
              new Date(prevMessage.created_at).getTime() >
              5 * 60 * 1000;

          return (
            <MessageItem
              key={message.id}
              message={message}
              showHeader={showHeader}
              onOpenThread={() => onOpenThread(message)}
              onReaction={onReaction}
              currentUserId={currentUserId}
              createTaskAndLink={createTaskAndLink}
              createTicketAndLink={createTicketAndLink}
              createIncidentAndLink={createIncidentAndLink}
            />
          );
        })}
      </div>
    </ScrollArea>
  );
}

function MessageItem({
  message,
  showHeader,
  onOpenThread,
  onReaction,
  currentUserId,
  createTaskAndLink,
  createTicketAndLink,
  createIncidentAndLink,
}: {
  message: CollabMessage;
  showHeader: boolean;
  onOpenThread: () => void;
  onReaction: (messageId: string, emoji: string, hasReacted: boolean) => void;
  currentUserId?: string;
  createTaskAndLink: any;
  createTicketAndLink: any;
  createIncidentAndLink: any;
}) {
  const initials = message.sender_id.slice(0, 2).toUpperCase();

  // Group reactions by emoji
  const reactionGroups = (message.reactions || []).reduce(
    (acc, r) => {
      acc[r.emoji] = acc[r.emoji] || { count: 0, userIds: [] };
      acc[r.emoji].count++;
      acc[r.emoji].userIds.push(r.user_id);
      return acc;
    },
    {} as Record<string, { count: number; userIds: string[] }>
  );

  return (
    <div className={cn('group relative', !showHeader && 'pl-10')}>
      {showHeader && (
        <div className="flex items-start gap-3">
          <Avatar className="h-8 w-8 mt-0.5">
            <AvatarFallback className="text-xs bg-primary/10 text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-medium text-sm text-foreground">
                {message.sender?.full_name || `User ${message.sender_id.slice(0, 6)}`}
              </span>
              <span className="text-xs text-muted-foreground">
                {format(new Date(message.created_at), 'h:mm a')}
              </span>
            </div>
            <p className="text-sm text-foreground/90 whitespace-pre-wrap break-words">
              {message.content}
            </p>
          </div>
        </div>
      )}

      {!showHeader && (
        <div className="flex items-start gap-3">
          <span className="text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity w-10 text-right shrink-0">
            {format(new Date(message.created_at), 'h:mm')}
          </span>
          <p className="text-sm text-foreground/90 whitespace-pre-wrap break-words flex-1">
            {message.content}
          </p>
        </div>
      )}

      {/* Attachments */}
      {message.attachments && message.attachments.length > 0 && (
        <div className="mt-2 pl-10 flex flex-wrap gap-2">
          {message.attachments.map((att) => (
            <div
              key={att.id}
              className="text-xs bg-muted px-2 py-1 rounded flex items-center gap-1"
            >
              📎 {att.file_name}
            </div>
          ))}
        </div>
      )}

      {/* Reactions */}
      {Object.keys(reactionGroups).length > 0 && (
        <div className="mt-1 pl-10 flex flex-wrap gap-1">
          {Object.entries(reactionGroups).map(([emoji, data]) => {
            const hasReacted = currentUserId
              ? data.userIds.includes(currentUserId)
              : false;
            return (
              <button
                key={emoji}
                onClick={() => onReaction(message.id, emoji, hasReacted)}
                className={cn(
                  'text-xs px-2 py-0.5 rounded-full border transition-colors min-h-7',
                  hasReacted
                    ? 'bg-primary/10 border-primary/30 text-primary'
                    : 'bg-muted border-border hover:bg-muted/80'
                )}
              >
                {emoji} {data.count}
              </button>
            );
          })}
        </div>
      )}

      {/* Actions (hover) */}
      <div className="absolute -top-2 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <MessageActions
          message={message}
          onOpenThread={onOpenThread}
          onReaction={(emoji) => onReaction(message.id, emoji, false)}
          onCopyText={() => navigator.clipboard.writeText(message.content)}
          onConvertToTask={(payload) => createTaskAndLink.mutate({ messageId: message.id, payload })}
          onConvertToTicket={(payload) => createTicketAndLink.mutate({ messageId: message.id, payload })}
          onConvertToIncident={(payload) => createIncidentAndLink.mutate({ messageId: message.id, payload })}
          isConverting={createTaskAndLink.isPending || createTicketAndLink.isPending || createIncidentAndLink.isPending}
        />
      </div>
    </div>
  );
}
