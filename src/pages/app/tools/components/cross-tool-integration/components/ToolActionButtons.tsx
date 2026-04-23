
import React from 'react';
import { Button } from "@/components/ui/button";
import { Link, Link2Off, RefreshCw } from 'lucide-react';

interface ToolActionButtonsProps {
  connectionStatus: 'active' | 'pending' | 'disconnected';
  toolId: string;
  isSyncing: string | null;
  onSync: (toolId: string) => void;
  onConnectionToggle: (toolId: string) => void;
}

const ToolActionButtons: React.FC<ToolActionButtonsProps> = ({
  connectionStatus,
  toolId,
  isSyncing,
  onSync,
  onConnectionToggle
}) => {
  return (
    <div className="flex gap-2">
      {connectionStatus === 'active' && (
        <Button 
          size="sm" 
          variant="outline"
          className="h-8"
          disabled={isSyncing === toolId}
          onClick={() => onSync(toolId)}
        >
          {isSyncing === toolId ? (
            <RefreshCw className="h-3.5 w-3.5 mr-1 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
          )}
          Sync
        </Button>
      )}
      <Button 
        size="sm"
        variant={connectionStatus === 'disconnected' ? 'default' : 'outline'}
        className={`h-8 ${connectionStatus === 'disconnected' ? 'bg-primary text-primary-foreground' : 'bg-background text-foreground'}`}
        onClick={() => onConnectionToggle(toolId)}
      >
        {connectionStatus === 'disconnected' ? (
          <>
            <Link className="h-3.5 w-3.5 mr-1" />
            Connect
          </>
        ) : (
          <>
            <Link2Off className="h-3.5 w-3.5 mr-1" />
            Disconnect
          </>
        )}
      </Button>
    </div>
  );
};

export default ToolActionButtons;
