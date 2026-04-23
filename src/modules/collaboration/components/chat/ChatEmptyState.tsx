import { useState } from 'react';
import { Hash, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface ChatEmptyStateProps {
  hasChannels: boolean;
  onCreateChannel: (name: string) => void;
}

export function ChatEmptyState({ hasChannels, onCreateChannel }: ChatEmptyStateProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [channelName, setChannelName] = useState('');

  const handleCreate = () => {
    if (!channelName.trim()) return;
    onCreateChannel(channelName.trim().toLowerCase().replace(/\s+/g, '-'));
    setChannelName('');
    setIsOpen(false);
  };

  return (
    <div className="h-full flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
          <Hash className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">
          {hasChannels ? 'Select a channel' : 'No channels yet'}
        </h2>
        <p className="text-muted-foreground mb-6">
          {hasChannels
            ? 'Choose a channel from the sidebar to start chatting with your team.'
            : 'Create your first channel to start collaborating with your team.'}
        </p>

        {!hasChannels && (
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="min-h-11">
                <Plus className="h-4 w-4 mr-2" />
                Create First Channel
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create your first channel</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Input
                  placeholder="e.g. general"
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                />
                <Button onClick={handleCreate} className="w-full">
                  Create Channel
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
