import { useState } from 'react';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChannelList } from './ChannelList';
import { MessageList } from './MessageList';
import { MessageComposer } from './MessageComposer';
import { ThreadPanel } from './ThreadPanel';
import { ChatEmptyState } from './ChatEmptyState';
import { PendingMessages } from './PendingMessages';
import { LiteModeToggle } from './LiteModeToggle';
import { LinkObjectDrawer } from '../links/LinkObjectDrawer';
import { ContextPanel } from '../links/ContextPanel';
import { useCollabChatRealtime } from '../../hooks/useCollabChatRealtime';
import { useOutboxQueue } from '../../hooks/useOutboxQueue';
import type { CollabMessage } from '../../types';
import { Link2, PanelRightOpen, WifiOff } from 'lucide-react';

interface ChatViewProps {
  workspaceId: string | undefined;
}

export function ChatView({ workspaceId }: ChatViewProps) {
  const [threadMessage, setThreadMessage] = useState<CollabMessage | null>(null);
  const [linkDrawerOpen, setLinkDrawerOpen] = useState(false);
  const [showContextPanel, setShowContextPanel] = useState(false);
  const [selectedMessageForLink, setSelectedMessageForLink] = useState<string | null>(null);
  
  const {
    channels,
    channelsLoading,
    messages,
    messagesLoading,
    selectedChannelId,
    setSelectedChannelId,
    sendMessage,
    addReaction,
    removeReaction,
    createChannel,
    fetchThreadMessages,
    // Pagination
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    // Presence
    onlineUsers,
    typingUsers,
    onlineCount,
    startTyping,
    stopTyping,
    isConnected,
    currentUserId,
  } = useCollabChatRealtime(workspaceId);

  // Outbox queue for offline support
  const {
    queue,
    isOnline,
    pendingCount,
    failedCount,
    queueMessage,
    retryItem,
    removeItem,
  } = useOutboxQueue(workspaceId);

  const selectedChannel = channels.find(c => c.id === selectedChannelId);

  const handleSendMessage = (content: string) => {
    if (!selectedChannelId) return;
    sendMessage.mutate({ content, channelId: selectedChannelId });
  };

  const handleOpenThread = (message: CollabMessage) => {
    setThreadMessage(message);
  };

  const handleCloseThread = () => {
    setThreadMessage(null);
  };

  const handleReaction = (messageId: string, emoji: string, hasReacted: boolean) => {
    if (hasReacted) {
      removeReaction.mutate({ messageId, emoji });
    } else {
      addReaction.mutate({ messageId, emoji });
    }
  };

  // Format typing indicator text
  const typingText = typingUsers.length > 0
    ? typingUsers.length === 1
      ? `${typingUsers[0]} is typing...`
      : typingUsers.length === 2
        ? `${typingUsers[0]} and ${typingUsers[1]} are typing...`
        : `${typingUsers[0]} and ${typingUsers.length - 1} others are typing...`
    : null;

  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        {/* Channel Sidebar */}
        <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
          <ChannelList
            channels={channels}
            loading={channelsLoading}
            selectedChannelId={selectedChannelId}
            onSelectChannel={setSelectedChannelId}
            onCreateChannel={(name, isPrivate) => createChannel.mutate({ name, isPrivate })}
          />
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Main Chat Area */}
        <ResizablePanel defaultSize={threadMessage ? 50 : 80}>
          {selectedChannel ? (
            <div className="flex flex-col h-full">
              {/* Channel Header with Presence */}
              <div className="border-b px-4 py-3 bg-muted/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-foreground">#{selectedChannel.name}</h2>
                    {selectedChannel.description && (
                      <p className="text-sm text-muted-foreground truncate">
                        {selectedChannel.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <LiteModeToggle />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowContextPanel(!showContextPanel)}
                      className="h-8"
                    >
                      <PanelRightOpen className="h-4 w-4 mr-1" />
                      Context
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedMessageForLink(selectedChannelId || null);
                        setLinkDrawerOpen(true);
                      }}
                      className="h-8"
                    >
                      <Link2 className="h-4 w-4 mr-1" />
                      Link
                    </Button>
                    {!isOnline && (
                      <Badge variant="destructive" className="text-xs gap-1">
                        <WifiOff className="h-3 w-3" />
                        Offline
                      </Badge>
                    )}
                    {isConnected && isOnline && (
                      <Badge variant="outline" className="text-xs">
                        <span className="w-2 h-2 rounded-full bg-green-500 mr-1.5 animate-pulse" />
                        {onlineCount} online
                      </Badge>
                    )}
                    {pendingCount > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        {pendingCount} pending
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Messages */}
              <MessageList
                messages={messages}
                loading={messagesLoading}
                onOpenThread={handleOpenThread}
                onReaction={handleReaction}
                currentUserId={currentUserId}
                hasNextPage={hasNextPage}
                isFetchingNextPage={isFetchingNextPage}
                onLoadMore={() => fetchNextPage()}
                workspaceId={workspaceId}
              />

              {/* Typing Indicator */}
              {typingText && (
                <div className="px-4 py-1 text-xs text-muted-foreground animate-pulse">
                  {typingText}
                </div>
              )}

              {/* Pending Messages (Outbox Queue) */}
              <PendingMessages
                queue={queue}
                onRetry={retryItem}
                onRemove={removeItem}
              />

              {/* Composer */}
              <MessageComposer
                channelName={selectedChannel.name}
                onSend={handleSendMessage}
                disabled={sendMessage.isPending}
                onTyping={startTyping}
                onStopTyping={stopTyping}
              />
            </div>
          ) : (
            <ChatEmptyState
              hasChannels={channels.length > 0}
              onCreateChannel={(name) => createChannel.mutate({ name })}
            />
          )}
        </ResizablePanel>

        {/* Thread Panel */}
        {threadMessage && (
          <>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={30} minSize={25} maxSize={40}>
              <ThreadPanel
                parentMessage={threadMessage}
                onClose={handleCloseThread}
                fetchThreadMessages={fetchThreadMessages}
                onSendReply={(content) => {
                  if (!selectedChannelId) return;
                  sendMessage.mutate({
                    content,
                    channelId: selectedChannelId,
                    parentMessageId: threadMessage.id,
                  });
                }}
                onReaction={handleReaction}
              />
            </ResizablePanel>
          </>
        )}

        {/* Context Panel */}
        {showContextPanel && selectedChannelId && (
          <>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={25} minSize={20} maxSize={35}>
              <ContextPanel
                workspaceId={workspaceId!}
                sourceType="message"
                sourceId={selectedChannelId}
              />
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>

      {/* Link Object Drawer */}
      <LinkObjectDrawer
        open={linkDrawerOpen}
        onOpenChange={setLinkDrawerOpen}
        workspaceId={workspaceId!}
        sourceType="message"
        sourceId={selectedMessageForLink || ''}
      />
    </div>
  );
}
