/**
 * Engagement Debug Panel
 * Shows tracker status in development mode only
 */

import React from 'react';
import { ENGAGEMENT_CONFIG } from '@/config/engagement';

interface DebugPanelProps {
  lastEvent?: {
    type: string;
    timestamp: Date;
  };
}

const EngagementDebugPanel: React.FC<DebugPanelProps> = ({ lastEvent }) => {
  // Only show in development
  if (!import.meta.env.DEV) {
    return null;
  }
  
  return (
    <div className="fixed bottom-20 left-4 bg-card border border-border rounded-lg shadow-lg p-3 text-xs max-w-xs z-50 opacity-75 hover:opacity-100 transition-opacity">
      <h4 className="font-bold text-xs mb-2 text-muted-foreground">
        🔧 Engagement Debug
      </h4>
      
      <div className="space-y-1">
        <div className="flex justify-between">
          <span>Master Enabled:</span>
          <span className={ENGAGEMENT_CONFIG.enabled ? 'text-green-500' : 'text-red-500'}>
            {ENGAGEMENT_CONFIG.enabled ? '✓' : '✗'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span>WhatsApp:</span>
          <span className={ENGAGEMENT_CONFIG.whatsapp.enabled ? 'text-green-500' : 'text-red-500'}>
            {ENGAGEMENT_CONFIG.whatsapp.enabled ? '✓' : '✗'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span>SalesIQ:</span>
          <span className={ENGAGEMENT_CONFIG.salesiq.enabled ? 'text-green-500' : 'text-red-500'}>
            {ENGAGEMENT_CONFIG.salesiq.enabled ? '✓' : '✗'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span>PageSense:</span>
          <span className={ENGAGEMENT_CONFIG.pagesense.enabled ? 'text-green-500' : 'text-red-500'}>
            {ENGAGEMENT_CONFIG.pagesense.enabled ? '✓' : '✗'}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span>Lead Capture:</span>
          <span className={ENGAGEMENT_CONFIG.leadCapture.enabled ? 'text-green-500' : 'text-red-500'}>
            {ENGAGEMENT_CONFIG.leadCapture.enabled ? '✓' : '✗'}
          </span>
        </div>
        
        {lastEvent && (
          <div className="pt-1 border-t border-border mt-1">
            <div className="text-muted-foreground">Last Event:</div>
            <div className="font-mono">{lastEvent.type}</div>
            <div className="text-muted-foreground">
              {lastEvent.timestamp.toLocaleTimeString()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EngagementDebugPanel;
