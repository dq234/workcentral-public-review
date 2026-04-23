import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, XCircle, Clock } from 'lucide-react';

interface ImpersonationBannerProps {
  targetEmail: string | null;
  targetRole: string | null;
  startedAt: string | null;
  onEnd: () => void;
}

export const ImpersonationBanner: React.FC<ImpersonationBannerProps> = ({
  targetEmail,
  targetRole,
  startedAt,
  onEnd,
}) => {
  const elapsed = startedAt
    ? Math.floor((Date.now() - new Date(startedAt).getTime()) / 60000)
    : 0;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-destructive text-destructive-foreground px-4 py-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Eye className="h-4 w-4 animate-pulse" />
          <span className="font-semibold text-sm">IMPERSONATION ACTIVE</span>
          <Badge variant="outline" className="border-destructive-foreground/50 text-destructive-foreground text-xs">
            {targetEmail || 'Unknown User'}
          </Badge>
          {targetRole && (
            <Badge variant="outline" className="border-destructive-foreground/50 text-destructive-foreground text-xs">
              {targetRole}
            </Badge>
          )}
          <div className="flex items-center gap-1 text-xs opacity-80">
            <Clock className="h-3 w-3" />
            {elapsed}m elapsed
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onEnd}
          className="border-destructive-foreground/50 text-destructive-foreground hover:bg-destructive-foreground/10"
        >
          <XCircle className="h-4 w-4 mr-1" />
          End Session
        </Button>
      </div>
    </div>
  );
};
