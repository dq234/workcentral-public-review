import { useState } from 'react';
import {
  MessageSquare,
  Smile,
  MoreHorizontal,
  CheckSquare,
  Ticket,
  AlertTriangle,
  Copy,
  Pin,
  Link,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ConvertToArtifactModal } from './ConvertToArtifactModal';
import type { CollabMessage } from '../../types';
import type { LinkTargetType } from '../../hooks/useCollabLinks';

const QUICK_EMOJIS = ['👍', '❤️', '😂', '🎉', '🤔', '👀'];

interface MessageActionsProps {
  message: CollabMessage;
  onOpenThread: () => void;
  onReaction: (emoji: string) => void;
  onCopyText: () => void;
  onConvertToTask: (payload: {
    title: string;
    description?: string;
    priority?: string;
    due_date?: string;
  }) => void;
  onConvertToTicket: (payload: {
    title: string;
    description?: string;
    priority?: string;
    category?: string;
  }) => void;
  onConvertToIncident: (payload: {
    title: string;
    description?: string;
    severity?: string;
  }) => void;
  isConverting?: boolean;
}

export function MessageActions({
  message,
  onOpenThread,
  onReaction,
  onCopyText,
  onConvertToTask,
  onConvertToTicket,
  onConvertToIncident,
  isConverting,
}: MessageActionsProps) {
  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [defaultConvertType, setDefaultConvertType] = useState<LinkTargetType>('task');

  const handleConvertClick = (type: LinkTargetType) => {
    setDefaultConvertType(type);
    setConvertModalOpen(true);
  };

  return (
    <>
      <div className="flex items-center gap-0.5 bg-background border rounded-md shadow-sm">
        {/* Quick Reactions */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <Smile className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-2" align="end">
            <div className="flex gap-1">
              {QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => onReaction(emoji)}
                  className="text-lg hover:scale-110 transition-transform p-1"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Thread Reply */}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onOpenThread}
        >
          <MessageSquare className="h-4 w-4" />
        </Button>

        {/* More Actions */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={onOpenThread}>
              <MessageSquare className="mr-2 h-4 w-4" />
              Reply in thread
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onCopyText}>
              <Copy className="mr-2 h-4 w-4" />
              Copy text
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            {/* Convert to... submenu */}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Link className="mr-2 h-4 w-4" />
                Convert to...
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => handleConvertClick('task')}>
                  <CheckSquare className="mr-2 h-4 w-4 text-primary" />
                  Create Task
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleConvertClick('ticket')}>
                  <Ticket className="mr-2 h-4 w-4 text-blue-500" />
                  Create Ticket
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleConvertClick('incident')}>
                  <AlertTriangle className="mr-2 h-4 w-4 text-orange-500" />
                  Create Incident
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Convert Modal */}
      <ConvertToArtifactModal
        open={convertModalOpen}
        onOpenChange={setConvertModalOpen}
        message={message}
        defaultType={defaultConvertType}
        onCreateTask={(payload) => {
          onConvertToTask(payload);
          setConvertModalOpen(false);
        }}
        onCreateTicket={(payload) => {
          onConvertToTicket(payload);
          setConvertModalOpen(false);
        }}
        onCreateIncident={(payload) => {
          onConvertToIncident(payload);
          setConvertModalOpen(false);
        }}
        isLoading={isConverting}
      />
    </>
  );
}
