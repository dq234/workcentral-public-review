import React from 'react';
import { resolveRolePrompt } from '@/lib/ux/rolePromptResolver';
import { getUxRole } from '@/lib/ux/getUxRole';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';
import { useStaffEntitlements } from '@/hooks/useStaffEntitlements';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Shield, Activity, Eye } from 'lucide-react';

interface SystemStatusBannerProps {
  className?: string;
  /** Override module context (default: 'system') */
  module?: string;
  /** Override state (default: auto-detect) */
  state?: string;
  /** Whether current session is impersonating */
  isImpersonating?: boolean;
}

const toneStyles: Record<string, string> = {
  warning: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-200',
  governance: 'bg-blue-50 border-blue-200 text-blue-900 dark:bg-blue-950/30 dark:border-blue-800 dark:text-blue-200',
  upsell: 'bg-purple-50 border-purple-200 text-purple-900 dark:bg-purple-950/30 dark:border-purple-800 dark:text-purple-200',
  trust: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-200',
  neutral: 'bg-muted border-border text-muted-foreground',
};

const toneIcons: Record<string, React.ElementType> = {
  warning: AlertTriangle,
  governance: Shield,
  trust: Activity,
  upsell: Activity,
  neutral: Activity,
};

export const SystemStatusBanner: React.FC<SystemStatusBannerProps> = ({
  className = '',
  module = 'system',
  state,
  isImpersonating = false,
}) => {
  const { user } = useOptimizedAuth();
  const { appRole, internalTeamRole } = useStaffEntitlements();

  const uxRole = getUxRole({
    appRole,
    internalTeamRole,
    isAuthenticated: !!user,
  });

  const resolvedState = state || (isImpersonating ? 'impersonation' : 'live');

  const prompt = resolveRolePrompt({
    uxRole,
    module,
    state: resolvedState,
    context: { isImpersonating },
  });

  // Don't render for simple live/trust states unless impersonating or warning
  if (
    resolvedState === 'live' &&
    prompt.tone !== 'warning' &&
    prompt.tone !== 'governance' &&
    !isImpersonating
  ) {
    return null;
  }

  const tone = prompt.tone || 'neutral';
  const Icon = isImpersonating ? Eye : (toneIcons[tone] || Activity);

  return (
    <div className={`flex items-center gap-3 px-4 py-2 text-sm border rounded-lg ${toneStyles[tone]} ${className}`}>
      <Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1">{prompt.body}</span>
      {prompt.badges?.map((badge) => (
        <Badge key={badge} variant="outline" className="text-xs shrink-0">
          {badge}
        </Badge>
      ))}
    </div>
  );
};
