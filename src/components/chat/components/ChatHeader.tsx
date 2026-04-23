
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, X, Minimize2 } from 'lucide-react';
import { CardHeader, CardTitle } from '@/components/ui/card';

interface ChatHeaderProps {
  isConnected: boolean;
  onClose?: () => void;
  onMinimize?: () => void;
  isExpanded: boolean;
  onToggleExpanded: () => void;
  onToggleSecurity: () => void;
  isSecurityVisible: boolean;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  isConnected,
  onClose,
  onMinimize,
  isExpanded,
  onToggleExpanded,
  onToggleSecurity,
  isSecurityVisible
}) => {
  return (
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium flex items-center gap-2">
        <MessageSquare className="h-4 w-4 mr-1" />
        Enhanced Chat
        {isConnected ? (
          <Badge variant="secondary" className="ml-2">Connected</Badge>
        ) : (
          <Badge variant="destructive" className="ml-2">Disconnected</Badge>
        )}
      </CardTitle>
      <div className="flex gap-1">
        {onMinimize && (
          <Button variant="ghost" size="sm" onClick={onMinimize}>
            <Minimize2 className="h-4 w-4" />
          </Button>
        )}
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={onToggleExpanded}>
          {isExpanded ? 'Collapse' : 'Expand'}
        </Button>
      </div>
    </CardHeader>
  );
};

export default ChatHeader;
