import React from 'react';
import { Badge } from '@/components/ui/badge';

interface WorkspaceBannerProps {
  workspaceId?: string;
}

export function WorkspaceBanner({ workspaceId }: WorkspaceBannerProps) {
  if (!workspaceId) return null;
  
  return (
    <div className="fixed top-2 right-2 z-50 rounded-full border px-3 py-1 text-xs bg-white/80 backdrop-blur-sm shadow-lg">
      <Badge variant="secondary" className="text-xs">
        Workspace: <span className="font-mono ml-1">{workspaceId.slice(0, 8)}...</span>
      </Badge>
    </div>
  );
}