import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface NotificationConfig {
  id: string;
  workspace_id: string;
  event_type: string;
  recipient_type: string;
  channel_email: boolean;
  channel_sms: boolean;
  channel_push: boolean;
  is_active: boolean;
  template_override: Record<string, unknown> | null;
}

const EVENT_TYPES = [
  'invoice_created', 'invoice_paid', 'invoice_overdue',
  'payment_received', 'booking_confirmed', 'booking_cancelled',
  'quote_sent', 'quote_accepted', 'quote_rejected',
  'credit_note_issued', 'subscription_renewed', 'subscription_cancelled',
] as const;

const RECIPIENT_TYPES = ['customer', 'staff', 'admin'] as const;

export { EVENT_TYPES, RECIPIENT_TYPES };

export function useNotificationConfig(workspaceId: string | null) {
  const queryClient = useQueryClient();
  const queryKey = ['workspace_notification_config', workspaceId];

  const configQuery = useQuery({
    queryKey,
    enabled: !!workspaceId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('workspace_notification_config')
        .select('*')
        .eq('workspace_id', workspaceId!)
        .order('event_type');
      if (error) throw error;
      return data as NotificationConfig[];
    },
  });

  const upsertConfig = useMutation({
    mutationFn: async (config: { id?: string; workspace_id: string; event_type: string; recipient_type: string; channel_email: boolean; channel_sms: boolean; channel_push: boolean; is_active: boolean }) => {
      const { data, error } = await supabase
        .from('workspace_notification_config')
        .upsert(config as any, { onConflict: 'workspace_id,event_type,recipient_type' })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
    onError: (e: Error) => toast.error(`Failed: ${e.message}`),
  });

  // Helper to get config for a specific event+recipient combo
  const getConfig = (eventType: string, recipientType: string) =>
    configQuery.data?.find((c) => c.event_type === eventType && c.recipient_type === recipientType);

  return {
    configs: configQuery.data ?? [],
    isLoading: configQuery.isLoading,
    upsertConfig,
    getConfig,
  };
}
