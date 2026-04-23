import { RefreshCw, X, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { QueuedItem } from '../../hooks/useOutboxQueue';

interface PendingMessagesProps {
  queue: QueuedItem[];
  onRetry: (itemId: string) => void;
  onRemove: (itemId: string) => void;
}

export function PendingMessages({ queue, onRetry, onRemove }: PendingMessagesProps) {
  const messageQueue = queue.filter(item => item.type === 'message');
  
  if (messageQueue.length === 0) return null;

  return (
    <div className="px-4 pb-2 space-y-2">
      {messageQueue.map((item) => (
        <PendingMessageItem
          key={item.id}
          item={item}
          onRetry={() => onRetry(item.id)}
          onRemove={() => onRemove(item.id)}
        />
      ))}
    </div>
  );
}

function PendingMessageItem({
  item,
  onRetry,
  onRemove,
}: {
  item: QueuedItem;
  onRetry: () => void;
  onRemove: () => void;
}) {
  const content = item.data.content as string;
  const isFailed = item.status === 'failed' && item.retryCount >= item.maxRetries;
  const isSending = item.status === 'sending';
  const isPending = item.status === 'pending';

  return (
    <div
      className={cn(
        'flex items-start gap-2 p-2 rounded-lg border text-sm',
        isFailed 
          ? 'bg-destructive/10 border-destructive/30' 
          : 'bg-muted/50 border-border'
      )}
    >
      {/* Status Icon */}
      <div className="mt-0.5">
        {isSending && (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        )}
        {isPending && (
          <Clock className="h-4 w-4 text-muted-foreground" />
        )}
        {isFailed && (
          <AlertCircle className="h-4 w-4 text-destructive" />
        )}
        {item.status === 'failed' && item.retryCount < item.maxRetries && (
          <RefreshCw className="h-4 w-4 text-warning" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-foreground/80 truncate">{content}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {isSending && 'Sending...'}
          {isPending && 'Waiting to send...'}
          {item.status === 'failed' && item.retryCount < item.maxRetries && (
            `Retry ${item.retryCount}/${item.maxRetries}...`
          )}
          {isFailed && 'Failed to send'}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        {isFailed && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onRetry}
            title="Retry"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-destructive"
          onClick={onRemove}
          title="Remove"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
