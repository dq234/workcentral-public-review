/**
 * Hub Operations Error Mapper
 * Maps raw errors into actionable operator guidance.
 */

export interface HubOpsErrorResult {
  title: string;
  message: string;
  actionHint?: string;
  severity: 'info' | 'warning' | 'error';
}

const OVERLAP_PATTERNS = [
  'already active', 'already open', 'session is already', 'overlap',
  'duplicate', 'existing open session',
];

const PERMISSION_PATTERNS = [
  'permission denied', 'rls', 'row-level security', 'not authorized',
  'policy', 'insufficient privilege', '42501', '403',
];

const INACTIVE_PATTERNS = [
  'inactive', 'disabled', 'not active', 'deactivated',
];

const NETWORK_PATTERNS = [
  'fetch', 'network', 'failed to fetch', 'load failed',
  'err_network', 'timeout', 'aborted', 'offline',
  'net::err', 'econnrefused',
];

function matchesAny(msg: string, patterns: string[]): boolean {
  const lower = msg.toLowerCase();
  return patterns.some(p => lower.includes(p));
}

export function mapHubOpsError(err: unknown): HubOpsErrorResult {
  const raw = err instanceof Error ? err.message : String(err ?? 'Unknown error');

  if (matchesAny(raw, OVERLAP_PATTERNS)) {
    return {
      title: 'Session Already Active',
      message: 'A session of this type is already open for this hub.',
      actionHint: 'End the existing session before starting a new one.',
      severity: 'warning',
    };
  }

  if (matchesAny(raw, PERMISSION_PATTERNS)) {
    return {
      title: 'Permission Denied',
      message: 'You don\'t have permission to perform this action.',
      actionHint: 'Switch to the correct hub or contact your admin for access.',
      severity: 'error',
    };
  }

  if (matchesAny(raw, INACTIVE_PATTERNS)) {
    return {
      title: 'Provider / Source Inactive',
      message: 'The selected provider or source has been deactivated.',
      actionHint: 'Select an active provider, or ask an admin to re-enable it.',
      severity: 'warning',
    };
  }

  if (matchesAny(raw, NETWORK_PATTERNS) || !navigator.onLine) {
    return {
      title: 'Network Error',
      message: 'Unable to reach the server. Check your internet connection.',
      actionHint: 'Retry when you are back online.',
      severity: 'error',
    };
  }

  // Duplicate submission (idempotency)
  if (raw === 'Duplicate submission detected') {
    return {
      title: 'Already Submitted',
      message: 'This action was already submitted. Wait a moment before retrying.',
      severity: 'info',
    };
  }

  // Fallback
  return {
    title: 'Operation Failed',
    message: raw.length > 120 ? raw.slice(0, 120) + '…' : raw,
    actionHint: 'If this persists, refresh the page or contact support.',
    severity: 'error',
  };
}
