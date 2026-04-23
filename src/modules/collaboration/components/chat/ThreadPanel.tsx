import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MessageComposer } from './MessageComposer';
import type { CollabMessage } from '../../types';

interface ThreadPanelProps {
  parentMessage: CollabMessage;
  onClose: () => void;
  fetchThreadMessages: (parentId: string) => Promise<CollabMessage[]>;
  onSendReply: (content: string) => void;
  onReaction: (messageId: string, emoji: string, hasReacted: boolean) => void;
}

export function ThreadPanel({
  parentMessage,
  onClose,
  fetchThreadMessages,
  onSendReply,
}: ThreadPanelProps) {
  const [replies, setReplies] = useState<CollabMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchThreadMessages(parentMessage.id)
      .then((data) => {
        if (mounted) setReplies(data);
      })
      .catch(console.error)
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [parentMessage.id, fetchThreadMessages]);

  const parentInitials = parentMessage.sender_id.slice(0, 2).toUpperCase();

  return (
    <div className="h-full flex flex-col border-l bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h3 className="font-semibold text-sm">Thread</h3>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="py-4 space-y-4">
          {/* Parent Message */}
          <div className="pb-3 border-b">
            <div className="flex items-start gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs bg-primary/10 text-primary">
                  {parentInitials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-medium text-sm">
                    {parentMessage.sender?.full_name ||
                      `User ${parentMessage.sender_id.slice(0, 6)}`}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(parentMessage.created_at), 'MMM d, h:mm a')}
                  </span>
                </div>
                <p className="text-sm text-foreground/90 whitespace-pre-wrap">
                  {parentMessage.content}
                </p>
              </div>
            </div>
          </div>

          {/* Replies */}
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : replies.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No replies yet
            </p>
          ) : (
            replies.map((reply) => {
              const initials = reply.sender_id.slice(0, 2).toUpperCase();
              return (
                <div key={reply.id} className="flex items-start gap-3">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="text-xs bg-muted">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-medium text-sm">
                        {reply.sender?.full_name ||
                          `User ${reply.sender_id.slice(0, 6)}`}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(reply.created_at), 'h:mm a')}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/90 whitespace-pre-wrap">
                      {reply.content}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>

      {/* Reply Composer */}
      <MessageComposer
        channelName="thread"
        onSend={onSendReply}
        placeholder="Reply..."
      />
    </div>
  );
}
