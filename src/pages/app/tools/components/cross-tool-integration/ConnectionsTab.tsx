
import React from 'react';
import { Link2Off } from 'lucide-react';
import ToolCard from './ToolCard';
import { ConnectedTool } from './types';

interface ConnectionsTabProps {
  connectedTools: ConnectedTool[];
  isSyncing: string | null;
  onSync: (toolId: string) => void;
  onConnectionToggle: (toolId: string) => void;
}

const ConnectionsTab: React.FC<ConnectionsTabProps> = ({
  connectedTools,
  isSyncing,
  onSync,
  onConnectionToggle
}) => {
  return (
    <div className="space-y-4">
      {connectedTools.length === 0 ? (
        <div className="text-center py-6 text-muted-foreground">
          <Link2Off className="h-10 w-10 mx-auto mb-3 opacity-50" />
          <p>No other tools available for integration</p>
        </div>
      ) : (
        <div className="space-y-3">
          {connectedTools.map(tool => (
            <ToolCard 
              key={tool.id}
              tool={tool} 
              isSyncing={isSyncing}
              onSync={onSync}
              onConnectionToggle={onConnectionToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ConnectionsTab;
