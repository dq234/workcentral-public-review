import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Shield, Activity } from 'lucide-react';
import { copy } from '@/lib/ux/copy';

/**
 * Subtle production-mode banner — sourced from prompt spine.
 * Shows enterprise-grade trust signals across portal layouts.
 */
export const ProductionBadge: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Badge variant="outline" className="text-xs gap-1 font-normal border-primary/20 text-primary">
        <Activity className="h-3 w-3" />
        {copy('productionSignals.liveMode')}
      </Badge>
      <Badge variant="outline" className="text-xs gap-1 font-normal hidden sm:flex">
        <Shield className="h-3 w-3" />
        {copy('productionSignals.enterpriseControls')}
      </Badge>
    </div>
  );
};
