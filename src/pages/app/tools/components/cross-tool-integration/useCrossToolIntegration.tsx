
import { useState } from 'react';
import { ConnectedTool } from './types';

export const useCrossToolIntegration = (currentToolId: string) => {
  // Mock data - in a real implementation this would come from a backend service
  const [connectedTools, setConnectedTools] = useState<ConnectedTool[]>([
    { 
      id: 'crm', 
      name: 'CRM', 
      type: 'Customer Management',
      connectionStatus: 'active' as const,
      lastSynced: new Date(Date.now() - 25 * 60 * 1000).toISOString() // 25 minutes ago
    },
    { 
      id: 'email', 
      name: 'Email Marketing', 
      type: 'Communication',
      connectionStatus: 'active' as const,
      lastSynced: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
    },
    { 
      id: 'analytics', 
      name: 'Analytics', 
      type: 'Reporting',
      connectionStatus: 'pending' as const
    },
    { 
      id: 'project-management', 
      name: 'Project Management', 
      type: 'Collaboration',
      connectionStatus: 'disconnected' as const
    }
  ].filter(tool => tool.id !== currentToolId));
  
  const [activeTab, setActiveTab] = useState<string>('connections');
  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  
  const handleSync = (toolId: string) => {
    setIsSyncing(toolId);
    // Simulate sync process
    setTimeout(() => {
      setConnectedTools(prev => prev.map(tool => {
        if (tool.id === toolId) {
          return {
            ...tool,
            lastSynced: new Date().toISOString()
          };
        }
        return tool;
      }));
      setIsSyncing(null);
    }, 1500);
  };
  
  const handleConnectionToggle = (toolId: string) => {
    setConnectedTools(prev => prev.map(tool => {
      if (tool.id === toolId) {
        return {
          ...tool,
          connectionStatus: tool.connectionStatus === 'disconnected' ? 'active' : 'disconnected',
          lastSynced: tool.connectionStatus === 'disconnected' ? new Date().toISOString() : undefined
        };
      }
      return tool;
    }));
  };

  return {
    connectedTools,
    activeTab,
    isSyncing,
    setActiveTab,
    handleSync,
    handleConnectionToggle
  };
};
