import React from 'react';
import { Award } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AwardBadgeProps {
  variant?: 'inline' | 'banner' | 'compact';
  className?: string;
}

const AwardBadge: React.FC<AwardBadgeProps> = ({ variant = 'inline', className }) => {
  if (variant === 'compact') {
    return (
      <div className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold",
        "bg-warning/15 text-warning-foreground border border-warning/30",
        className
      )}>
        <Award className="h-3.5 w-3.5 text-warning" />
        <span>Award-Winning 2026</span>
      </div>
    );
  }

  if (variant === 'banner') {
    return (
      <div className={cn(
        "flex items-center justify-center gap-2 py-2 px-4 rounded-lg",
        "bg-gradient-to-r from-warning/10 via-warning/20 to-warning/10 border border-warning/25",
        className
      )}>
        <Award className="h-5 w-5 text-warning" />
        <span className="text-sm font-semibold text-foreground">
          Workspace Solutions Company of the Year 2026 — West Africa
        </span>
      </div>
    );
  }

  return (
    <div className={cn(
      "inline-flex items-center gap-2 px-4 py-2 rounded-full",
      "bg-warning/10 border border-warning/25",
      className
    )}>
      <Award className="h-4 w-4 text-warning" />
      <span className="text-sm font-semibold text-foreground">
        🏆 Workspace Solutions Company of the Year 2026
      </span>
    </div>
  );
};

export default AwardBadge;
