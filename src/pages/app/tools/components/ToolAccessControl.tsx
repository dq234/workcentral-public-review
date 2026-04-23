/**
 * ToolAccessControl — Guard wrapper that renders children only when
 * the user has an active entitlement for the given tool.
 *
 * Consumes the unified ToolPermission model from useToolPermissions().
 */

import React from 'react';
import { useToolPermissions, type ToolPermissionStatus } from '../hooks/useToolPermissions';
import { Button } from '@/components/ui/button';
import { ShieldAlert, LockKeyhole, Clock, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ToolAccessControlProps {
  toolId: string;
  children: React.ReactNode;
}

const ToolAccessControl: React.FC<ToolAccessControlProps> = ({ toolId, children }) => {
  const permission = useToolPermissions(toolId);
  const navigate = useNavigate();

  // ── Loading / pending while data loads ──
  if (permission.status === 'pending' && permission.reason === 'Loading entitlement data') {
    return (
      <div className="flex justify-center items-center p-12">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // ── Active — render tool ──
  if (permission.allowed) {
    return <>{children}</>;
  }

  // ── Non-active states ──
  return <AccessBlockedState status={permission.status} reason={permission.reason} />;
};

/** Renders the appropriate blocked-state UI based on normalized status. */
function AccessBlockedState({
  status,
  reason,
}: {
  status: ToolPermissionStatus;
  reason?: string;
}) {
  const navigate = useNavigate();

  const config: Record<
    Exclude<ToolPermissionStatus, 'active'>,
    { icon: React.ReactNode; title: string; description: string; action: string }
  > = {
    pending: {
      icon: <Clock className="h-12 w-12 text-amber-500 mb-4" />,
      title: 'Activation In Progress',
      description: reason || 'Your access is being set up. This usually takes a few moments.',
      action: 'Check Status',
    },
    locked: {
      icon: <LockKeyhole className="h-12 w-12 text-amber-500 mb-4" />,
      title: 'Subscription Required',
      description: reason || 'Your entitlement for this tool has expired or been suspended.',
      action: 'View Subscription Options',
    },
    inactive: {
      icon: <XCircle className="h-12 w-12 text-muted-foreground mb-4" />,
      title: 'Tool Unavailable',
      description: reason || 'You need an active subscription to access this tool.',
      action: 'View Subscription Options',
    },
  };

  const c = config[status as keyof typeof config] ?? config.inactive;

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {c.icon}
      <h3 className="text-xl font-medium mb-2">{c.title}</h3>
      <p className="text-muted-foreground mb-4">{c.description}</p>
      <Button onClick={() => navigate('/app/digital-tools')}>{c.action}</Button>
    </div>
  );
}

export default ToolAccessControl;
