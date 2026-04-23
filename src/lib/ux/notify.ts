/**
 * Notification wrapper — routes governed copy through sonner toast.
 * Encourages spine key usage over raw strings.
 */
import { toast } from 'sonner';
import { copy } from './copy';

export const notify = {
  /** Show a success toast using a spine key. */
  success(key: string, params?: Record<string, any>) {
    toast.success(copy(key, params));
  },

  /** Show an error toast using a spine key. */
  error(key: string, params?: Record<string, any>) {
    toast.error(copy(key, params));
  },

  /** Show an info toast using a spine key. */
  info(key: string, params?: Record<string, any>) {
    toast.info(copy(key, params));
  },

  /** Show a warning toast using a spine key. */
  warning(key: string, params?: Record<string, any>) {
    toast.warning(copy(key, params));
  },

  /**
   * Guard notification — for plan lock / permission / entitlement scenarios.
   * Shows a contextual upgrade or permission message.
   */
  guard(context: { type: 'plan' | 'permission' | 'entitlement'; features?: string; plan?: string }) {
    switch (context.type) {
      case 'plan':
        toast.info(copy('upgrade.planLimitReached'));
        break;
      case 'permission':
        toast.warning(copy('errors.permissionDenied'));
        break;
      case 'entitlement':
        toast.info(copy('upgrade.unlockMoreCapabilities', { features: context.features || 'advanced features' }));
        break;
    }
  },
};
