import { useState } from 'react';
import { Hash, Lock, Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { CollabChannel } from '../../types';

interface ChannelListProps {
  channels: CollabChannel[];
  loading: boolean;
  selectedChannelId: string | null;
  onSelectChannel: (channelId: string) => void;
  onCreateChannel: (name: string, isPrivate: boolean) => void;
}

export function ChannelList({
  channels,
  loading,
  selectedChannelId,
  onSelectChannel,
  onCreateChannel,
}: ChannelListProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);

  const handleCreate = () => {
    if (!newChannelName.trim()) return;
    onCreateChannel(newChannelName.trim().toLowerCase().replace(/\s+/g, '-'), isPrivate);
    setNewChannelName('');
    setIsPrivate(false);
    setIsCreateOpen(false);
  };

  const publicChannels = channels.filter(c => !c.is_private);
  const privateChannels = channels.filter(c => c.is_private);

  return (
    <div className="h-full flex flex-col border-r bg-muted/20">
      <div className="p-3 border-b flex items-center justify-between">
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
          Channels
        </h3>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <Plus className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Channel</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="channel-name">Channel name</Label>
                <Input
                  id="channel-name"
                  placeholder="e.g. hub-operations"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="private-toggle">Private channel</Label>
                <Switch
                  id="private-toggle"
                  checked={isPrivate}
                  onCheckedChange={setIsPrivate}
                />
              </div>
              <Button onClick={handleCreate} className="w-full">
                Create Channel
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <ScrollArea className="flex-1">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="p-2 space-y-4">
            {/* Public Channels */}
            {publicChannels.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider px-2 mb-1">
                  Public
                </p>
                <div className="space-y-0.5">
                  {publicChannels.map((channel) => (
                    <ChannelItem
                      key={channel.id}
                      channel={channel}
                      isSelected={channel.id === selectedChannelId}
                      onClick={() => onSelectChannel(channel.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Private Channels */}
            {privateChannels.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider px-2 mb-1">
                  Private
                </p>
                <div className="space-y-0.5">
                  {privateChannels.map((channel) => (
                    <ChannelItem
                      key={channel.id}
                      channel={channel}
                      isSelected={channel.id === selectedChannelId}
                      onClick={() => onSelectChannel(channel.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {channels.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No channels yet
              </p>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

function ChannelItem({
  channel,
  isSelected,
  onClick,
}: {
  channel: CollabChannel;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors min-h-11 md:min-h-0',
        isSelected
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      {channel.is_private ? (
        <Lock className="h-4 w-4 shrink-0" />
      ) : (
        <Hash className="h-4 w-4 shrink-0" />
      )}
      <span className="truncate">{channel.name}</span>
    </button>
  );
}
