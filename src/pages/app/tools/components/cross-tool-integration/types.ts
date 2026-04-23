
export interface ConnectedTool {
  id: string;
  name: string;
  type: string;
  connectionStatus: 'active' | 'pending' | 'disconnected';
  lastSynced?: string;
}

export interface CrossToolIntegrationProps {
  currentToolId: string;
  currentToolName: string;
}
