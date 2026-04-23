
import React from 'react';
import { formatTimeAgo } from './utils';
import { ConnectedTool } from './types';
import ConnectionStatusBadge from './components/ConnectionStatusBadge';
import ToolActionButtons from './components/ToolActionButtons';

interface ToolCardProps {
  tool: ConnectedTool;
  isSyncing: string | null;
  onSync: (toolId: string) => void;
  onConnectionToggle: (toolId: string) => void;
}

const ToolCard: React.FC<ToolCardProps> = ({ 
  tool, 
  isSyncing, 
  onSync, 
  onConnectionToggle 
}) => {
  return (
    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
      <div>
        <div className="font-medium flex items-center">
          {tool.name}
          <ConnectionStatusBadge status={tool.connectionStatus} />
        </div>
        <div className="text-xs text-muted-foreground">{tool.type}</div>
        {tool.lastSynced && (
          <div className="text-xs mt-1">Last synced: {formatTimeAgo(tool.lastSynced)}</div>
        )}
      </div>
      
      <ToolActionButtons
        connectionStatus={tool.connectionStatus}
        toolId={tool.id}
        isSyncing={isSyncing}
        onSync={onSync}
        onConnectionToggle={onConnectionToggle}
      />
    </div>
  );
};

export default ToolCard;
